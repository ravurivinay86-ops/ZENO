from dotenv import load_dotenv

load_dotenv()
import json
import os
import urllib.request
import urllib.error
import urllib.parse
import time


class ModelManager:
    def __init__(self, base_url="http://localhost:1234/v1"):
        self.base_url = base_url.rstrip("/")
        self.gemini_api_key = os.getenv("GEMINI_API_KEY", "").strip()
        self.gemini_model = os.getenv(
            "GEMINI_MODEL", "gemini-3.8-flash"
        )
        self.gemini_image_model = os.getenv(
            "GEMINI_IMAGE_MODEL", "gemini-3.1-flash-image"
        )
        self.provider = "gemini" if self.gemini_api_key else "lm_studio"

        self.roles = {
            "reasoning": ["qwen/qwen3-vl-4b", "qwen3"],
            "coding": ["qwen2.5-coder-1.5b-instruct", "coder"],
            "embedding": ["text-embedding-nomic-embed-text-v1.5", "embed"]
        }

    def _request(self, endpoint, payload=None, timeout=180):
        url = self.base_url + endpoint
        data = None if payload is None else json.dumps(payload).encode("utf-8")
        request = urllib.request.Request(
            url,
            data=data,
            headers={"Content-Type": "application/json"},
            method="GET" if payload is None else "POST"
        )

        try:
            with urllib.request.urlopen(request, timeout=timeout) as response:
                return json.loads(response.read().decode("utf-8"))
        except urllib.error.HTTPError as error:
            details = error.read().decode("utf-8", errors="replace")
            raise RuntimeError(
                f"LM Studio HTTP {error.code}: {details}"
            ) from error
        except urllib.error.URLError as error:
            raise RuntimeError(
                f"Cannot connect to LM Studio: {error}"
            ) from error

    def _gemini_chat(self, messages, temperature, max_tokens):
        system_parts = []
        contents = []

        for item in messages:
            role = item.get("role")
            content = item.get("content")

            if not isinstance(content, str) or not content.strip():
                continue

            if role == "system":
                system_parts.append(content)
            elif role == "assistant":
                contents.append({
                    "role": "model",
                    "parts": [{"text": content}]
                })
            elif role == "user":
                contents.append({
                    "role": "user",
                    "parts": [{"text": content}]
                })

        if not contents:
            raise ValueError("No user message was provided.")

        url = (
            "https://generativelanguage.googleapis.com/v1beta/models/"
            + urllib.parse.quote(self.gemini_model, safe="-_.")
            + ":generateContent"
        )

        payload = {
            "contents": contents,
            "generationConfig": {
                "temperature": temperature,
                "maxOutputTokens": max_tokens
            }
        }

        if system_parts:
            payload["systemInstruction"] = {
                "parts": [{"text": "\n\n".join(system_parts)}]
            }

        request = urllib.request.Request(
            url,
            data=json.dumps(payload).encode("utf-8"),
            headers={
                    "Content-Type": "application/json",
                    "x-goog-api-key": self.gemini_api_key
                },
            method="POST"
        )

        try:
            with urllib.request.urlopen(request, timeout=120) as response:
                result = json.loads(response.read().decode("utf-8"))

        except urllib.error.HTTPError as error:
            details = error.read().decode("utf-8", errors="replace")
            raise RuntimeError(
                f"Gemini API HTTP {error.code}: {details[:1500]}"
            ) from error

        except urllib.error.URLError as error:
            raise RuntimeError(
                f"Cannot connect to Gemini API: {error}"
            ) from error

        try:
            parts = result["candidates"][0]["content"]["parts"]
            answer = "\n".join(
                part["text"] for part in parts
                if isinstance(part, dict) and isinstance(part.get("text"), str)
            ).strip()

            if not answer:
                raise ValueError("Empty Gemini response.")

            return answer

        except (KeyError, IndexError, TypeError) as error:
            raise RuntimeError(
                f"Invalid Gemini response: {str(result)[:1000]}"
            ) from error

    def list_models(self):
        result = self._request("/models", timeout=10)
        return result.get("data", [])

    def check_connection(self):
        if self.provider == "gemini":
            self._gemini_chat(
                [{"role": "user", "content": "Reply with OK."}],
                temperature=0,
                max_tokens=10
            )
            return {
                "connected": True,
                "provider": "Gemini",
                "model": self.gemini_model
            }

        models = self.list_models()
        return {
            "connected": True,
            "provider": "LM Studio",
            "models": [item.get("id") for item in models]
        }

    def resolve_model(self, role):
        if role not in self.roles:
            raise ValueError(f"Unknown model role: {role}")

        available = self.list_models()
        ids = [item.get("id", "") for item in available]

        for candidate in self.roles[role]:
            for model_id in ids:
                if candidate.lower() in model_id.lower():
                    return model_id

        raise RuntimeError(
            f"No {role} model is available. Models reported: {ids}"
        )

    def chat(self, messages, role="reasoning",
             temperature=0.4, max_tokens=1500):

        if self.provider == "gemini":
            for attempt in range(3):
                try:
                    return self._gemini_chat(
                        messages, temperature, max_tokens
                    )
                except RuntimeError as error:
                    message = str(error)
                    retryable = (
                        any(f"HTTP {code}:" in message
                            for code in (429, 500, 502, 503, 504))
                        or "Cannot connect to Gemini API" in message
                    )
                    if not retryable:
                        raise
                    if attempt < 2:
                        print(f"Gemini unavailable. Retry {attempt + 1}/2...")
                        time.sleep(2 ** attempt)
                    else:
                        if os.getenv("RENDER") or os.getenv("RENDER_SERVICE_ID"):
                            raise RuntimeError(
                                f"Gemini is unavailable on Render: {message}"
                            ) from error

                        print("Gemini unavailable. Falling back to local LM Studio.")
                        self.provider = "lm_studio"
                        break

        model = self.resolve_model(role)
        result = self._request("/chat/completions", {
            "model": model,
            "messages": messages,
            "temperature": temperature,
            "max_tokens": max_tokens
        })

        try:
            return result["choices"][0]["message"]["content"].strip()
        except (KeyError, IndexError, TypeError, AttributeError) as error:
            raise RuntimeError(
                "Invalid chat response from LM Studio."
            ) from error

    def embed(self, texts):
        model = self.resolve_model("embedding")
        if isinstance(texts, str):
            texts = [texts]
        if not texts or not all(isinstance(item, str) for item in texts):
            raise ValueError("Embedding input must contain text.")
        result = self._request(
            "/embeddings",
            {"model": model, "input": texts}
        )
        try:
            return [
                item["embedding"]
                for item in sorted(result["data"], key=lambda x: x["index"])
            ]
        except (KeyError, TypeError) as error:
            raise RuntimeError("Invalid embedding response from LM Studio.") from error

    def _gemini_image_chat(
        self, message, image_base64, mime_type,
        temperature=0.4, max_tokens=1500
    ):
        url = (
            "https://generativelanguage.googleapis.com/v1beta/models/"
            + urllib.parse.quote(self.gemini_model, safe="-_.")
            + ":generateContent"
        )
        payload = {
            "contents": [{
                "role": "user",
                "parts": [
                    {"text": message},
                    {
                        "inline_data": {
                            "mime_type": mime_type,
                            "data": image_base64
                        }
                    }
                ]
            }],
            "generationConfig": {
                "temperature": temperature,
                "maxOutputTokens": max_tokens
            }
        }
        request = urllib.request.Request(
            url,
            data=json.dumps(payload).encode("utf-8"),
            headers={
                "Content-Type": "application/json",
                "x-goog-api-key": self.gemini_api_key
            },
            method="POST"
        )
        try:
            with urllib.request.urlopen(request, timeout=120) as response:
                result = json.loads(response.read().decode("utf-8"))
        except urllib.error.HTTPError as error:
            details = error.read().decode("utf-8", errors="replace")
            raise RuntimeError(
                f"Gemini API HTTP {error.code}: {details[:1500]}"
            ) from error
        except urllib.error.URLError as error:
            raise RuntimeError(f"Cannot connect to Gemini API: {error}") from error

        try:
            parts = result["candidates"][0]["content"]["parts"]
            answer = "\n".join(
                part["text"] for part in parts
                if isinstance(part, dict) and isinstance(part.get("text"), str)
            ).strip()
            if not answer:
                raise ValueError("Empty Gemini image response.")
            return answer
        except (KeyError, IndexError, TypeError) as error:
            raise RuntimeError(
                f"Invalid Gemini image response: {str(result)[:1000]}"
            ) from error

    def chat_with_image(
        self, message, image_base64, mime_type,
        temperature=0.4, max_tokens=1500
    ):
        if self.provider == "gemini":
            for attempt in range(3):
                try:
                    return self._gemini_image_chat(
                        message, image_base64, mime_type,
                        temperature, max_tokens
                    )
                except RuntimeError as error:
                    message_text = str(error)
                    retryable = (
                        any(f"HTTP {code}:" in message_text
                            for code in (429, 500, 502, 503, 504))
                        or "Cannot connect to Gemini API" in message_text
                    )
                    if not retryable:
                        raise
                    if attempt < 2:
                        print(f"Gemini image service unavailable. Retry {attempt + 1}/2...")
                        time.sleep(2 ** attempt)
                    else:
                        print("Gemini image service unavailable. Falling back to LM Studio.")
                        self.provider = "lm_studio"
                        break

        model = self.resolve_model("reasoning")
        payload = {
            "model": model,
            "messages": [{
                "role": "user",
                "content": [
                    {"type": "text", "text": message},
                    {
                        "type": "image_url",
                        "image_url": {
                            "url": f"data:{mime_type};base64,{image_base64}"
                        }
                    }
                ]
            }],
            "temperature": temperature,
            "max_tokens": max_tokens
        }
        result = self._request("/chat/completions", payload, timeout=180)
        try:
            return result["choices"][0]["message"]["content"].strip()
        except (KeyError, IndexError, TypeError, AttributeError) as error:
            raise RuntimeError(
                "Invalid image response from LM Studio."
            ) from error
