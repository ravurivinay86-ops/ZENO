import json
import urllib.request
import urllib.error


class ModelManager:
    def __init__(self, base_url="http://localhost:1234/v1"):
        self.base_url = base_url.rstrip("/")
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

    def list_models(self):
        result = self._request("/models", timeout=10)
        return result.get("data", [])

    def check_connection(self):
        models = self.list_models()
        return {
            "connected": True,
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
            f"No {role} model is available. "
            f"Models reported by LM Studio: {ids}"
        )

    def chat(self, messages, role="reasoning",
             temperature=0.4, max_tokens=1500):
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
            raise RuntimeError("Invalid chat response from LM Studio.") from error

    def embed(self, texts):
        model = self.resolve_model("embedding")
        if isinstance(texts, str):
            texts = [texts]
        if not texts or not all(isinstance(item, str) for item in texts):
            raise ValueError("Embedding input must contain text.")

        result = self._request("/embeddings", {
            "model": model,
            "input": texts
        })

        try:
            return [
                item["embedding"]
                for item in sorted(result["data"], key=lambda x: x["index"])
            ]
        except (KeyError, TypeError) as error:
            raise RuntimeError("Invalid embedding response from LM Studio.") from error
