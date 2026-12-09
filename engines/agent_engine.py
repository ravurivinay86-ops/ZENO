from engines.ai_intelligence import ZENOAI


class ZENOAgent:
    def __init__(self, base_url="http://localhost:1234/v1"):
        self.ai = ZENOAI(base_url)

    def respond(self, message, history=None, mode="chat"):
        if not isinstance(message, str) or not message.strip():
            raise ValueError("Message cannot be empty.")

        if mode not in ("chat", "task"):
            raise ValueError("Mode must be chat or task.")

        if mode == "task":
            system_prompt = """
You are ZENO, an intelligent task-planning AI.
Understand the user's objective.
Identify missing information and ask questions when necessary.
Break complex tasks into achievable steps.
Do not claim to execute actions unless a tool confirms it.
Do not reveal private chain-of-thought.
"""
        else:
            system_prompt = """
You are ZENO, an intelligent AI assistant.
Answer clearly and accurately.
Understand conversation context.
Challenge incorrect assumptions politely.
Do not invent facts, sources or actions.
Do not reveal private chain-of-thought.
"""

        messages = [{"role": "system", "content": system_prompt}]

        for item in (history or [])[-12:]:
            if not isinstance(item, dict):
                continue

            role = item.get("role")
            content = item.get("content")

            if role in ("user", "assistant") and isinstance(content, str):
                messages.append({
                    "role": role,
                    "content": content[:6000]
                })

        messages.append({"role": "user", "content": message})

        answer = self.ai.chat(
            messages,
            role="reasoning",
            temperature=0.4,
            max_tokens=1500
        )

        if not answer:
            raise RuntimeError("The AI returned an empty response.")

        manager = self.ai.manager
        model_name = (
            f"Gemini / {manager.gemini_model}"
            if manager.provider == "gemini"
            else "LM Studio / Qwen3"
        )

        return {
            "response": answer,
            "mode": mode,
            "model": model_name,
            "conversation_context": len(messages) - 2
        }
