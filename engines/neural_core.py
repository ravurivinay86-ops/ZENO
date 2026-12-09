import json
from engines.ai_intelligence import ZENOAI
from memory.memory_recall import MemoryRecall


class NeuralIntelligenceCore:
    def __init__(self):
        self.ai = ZENOAI()
        self.memory = MemoryRecall()

    def classify(self, objective):
        q = objective.lower()

        if any(word in q for word in ["research", "investigate", "experiment", "hypothesis", "discover"]):
            return "research", ["reasoning", "discovery", "verification", "memory"]

        if any(word in q for word in ["remember", "previous", "history", "memory"]):
            return "memory", ["reasoning", "memory"]

        if any(word in q for word in ["simulate", "simulation", "scenario", "model"]):
            return "simulation", ["reasoning", "simulation"]

        if any(word in q for word in ["predict", "forecast", "future"]):
            return "future_scenario", ["reasoning", "future_scenarios"]

        return "general", ["reasoning"]

    def process(self, objective, context=None):
        if not isinstance(objective, str) or not objective.strip():
            raise ValueError("Objective cannot be empty.")

        objective = objective.strip()
        task_type, selected_modules = self.classify(objective)

        # Retrieve relevant previous investigations.
        memory_hits = []
        memory_status = "AVAILABLE"

        try:
            recalled = self.memory.recall(objective, limit=3) or []

            for item in recalled:
                if not isinstance(item, dict):
                    continue

                memory_hits.append({
                    "task_id": item.get("task_id"),
                    "question": item.get("question", ""),
                    "semantic_similarity": item.get("semantic_similarity"),
                    "similarity_method": item.get("similarity_method"),
                    "verification": item.get("verification")
                })

        except Exception as exc:
            memory_status = "UNAVAILABLE"
            memory_error = str(exc)

        memory_context = json.dumps(memory_hits, ensure_ascii=False, default=str)

        prompt = f"""
You are ZENO 3099 Neural Intelligence Core.

Analyze the user's objective and produce a useful response.

OBJECTIVE:
{objective}

TASK TYPE:
{task_type}

SELECTED MODULES:
{", ".join(selected_modules)}

USER CONTEXT:
{context or "No additional context supplied."}

RELEVANT PREVIOUS INVESTIGATIONS:
{memory_context}

MEMORY RULES:
- Use previous investigations only as background context.
- Similarity does not prove that two questions or conclusions are equivalent.
- Previous results are not automatically evidence for the current objective.
- Identify when previous research may be relevant or unrelated.
- Never claim that an experiment was executed unless it actually was.

REQUIREMENTS:
- Understand the actual objective.
- Identify assumptions and missing information.
- Distinguish known facts from possibilities.
- Do not invent experiments, evidence, or tool execution.
- Suggest the next practical action.
- Do not reveal private chain-of-thought.

Return a JSON object with these keys:
summary, reasoning_summary, assumptions, missing_information,
uncertainties, recommended_next_action.

Use arrays for assumptions, missing_information and uncertainties.
Return only valid JSON.
"""

        raw = self.ai.think(prompt)

        try:
            result = json.loads(raw)
        except (ValueError, TypeError):
            result = {
                "summary": raw,
                "reasoning_summary": "The model returned a non-JSON response.",
                "assumptions": [],
                "missing_information": [],
                "uncertainties": [
                    "Structured response parsing was unsuccessful."
                ],
                "recommended_next_action": "Review the response and refine the objective."
            }

        response = {
            "system": "ZENO 3099 Neural Intelligence Core",
            "objective": objective,
            "task_type": task_type,
            "selected_modules": selected_modules,
            "module_execution": "ROUTING_ONLY",
            "analysis": result,
            "memory_recall": {
                "status": memory_status,
                "count": len(memory_hits),
                "matches": memory_hits
            },
            "evidence_status": "NOT_VERIFIED",
            "model": "Qwen3 via LM Studio"
        }

        if memory_status == "UNAVAILABLE":
            response["memory_recall"]["error"] = memory_error

        return response
