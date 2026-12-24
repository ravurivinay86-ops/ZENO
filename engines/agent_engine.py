from engines.ai_intelligence import ZENOAI
from engines.zeno_self_improvement import zeno_self_improvement
from memory.memory_recall import MemoryRecall
from memory.scientific_memory import ScientificMemory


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

        recalled = []
        try:
            recalled = MemoryRecall().recall(message, limit=3) or []
        except Exception as exc:
            print(f"Dynamic memory recall unavailable: {exc}")

        if recalled:
            memory_text = "\n".join(
                item.get("memory_context", "")
                for item in recalled
                if item.get("memory_context")
            )
            if memory_text:
                system_prompt += (
                    "\n\nRELEVANT LONG-TERM MEMORY:\n"
                    "Use this as previous context, not as guaranteed truth. "
                    "Distinguish verified findings from hypotheses and "
                    "synthetic experiment results. If memory conflicts with "
                    "current evidence, explain the conflict.\n"
                    + memory_text[:9000]
                )

        verified_lessons = []
        try:
            verified_lessons = zeno_self_improvement.retrieve_lessons(limit=5)
        except Exception as exc:
            print(f"Self-improvement memory unavailable: {exc}")

        if verified_lessons:
            lesson_text = "\n".join(
                "- " + item["lesson"]
                for item in verified_lessons
                if item.get("lesson")
            )
            if lesson_text:
                system_prompt += (
                    "\n\nAPPROVED SELF-IMPROVEMENT LESSONS:\n"
                    "Apply these previously approved lessons when relevant. "
                    "Do not treat them as universal facts.\n"
                    + lesson_text[:4000]
                )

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

        self_improvement_report = None
        try:
            self_improvement_report = zeno_self_improvement.analyze(
                message, answer
            )
        except Exception as exc:
            print(f"Self-improvement evaluation unavailable: {exc}")

        memory_saved = False
        try:
            ScientificMemory().save_conversation(message, answer, mode)
            memory_saved = True
        except Exception as exc:
            print(f"Dynamic memory save unavailable: {exc}")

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
            "conversation_context": len(messages) - 2,
            "dynamic_memory": {
                "recalled": len(recalled),
                "saved": memory_saved
            },
            "self_improvement": self_improvement_report
        }
