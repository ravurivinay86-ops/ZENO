import json
from engines.ai_intelligence import ZENOAI
from memory.memory_recall import MemoryRecall


class NeuralIntelligenceCore:
    def __init__(self):
        self.ai = ZENOAI()
        self.memory = MemoryRecall()

    def classify(self, objective):
        q = objective.lower()
        if any(w in q for w in ["research", "investigate", "experiment", "hypothesis", "discover"]):
            return "research", ["reasoning", "discovery", "verification", "memory"]
        if any(w in q for w in ["remember", "previous", "history", "memory"]):
            return "memory", ["reasoning", "memory"]
        if any(w in q for w in ["simulate", "simulation", "scenario", "model"]):
            return "simulation", ["reasoning", "simulation"]
        if any(w in q for w in ["predict", "forecast", "future"]):
            return "future_scenario", ["reasoning", "future_scenarios"]
        return "general", ["reasoning"]

    def _ask_json(self, prompt):
        raw = self.ai.think(prompt)
        if isinstance(raw, dict):
            return raw
        try:
            return json.loads(raw)
        except (ValueError, TypeError):
            return {
                "summary": str(raw),
                "assumptions": [],
                "missing_information": [],
                "uncertainties": ["Model response was not valid JSON."]
            }

    def process(self, objective, context=None):
        if not isinstance(objective, str) or not objective.strip():
            raise ValueError("Objective cannot be empty.")

        objective = objective.strip()
        task_type, selected_modules = self.classify(objective)

        memory_hits = []
        memory_status = "AVAILABLE"
        memory_error = None

        try:
            recalled = self.memory.recall(objective, limit=3) or []
            for item in recalled:
                if isinstance(item, dict):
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

        prompt = f"""
You are ZENO 3099 Neural Intelligence Core.
Analyze the objective using concise, structured reasoning.
Do not reveal private chain-of-thought.
Do not invent sources, experiments, execution or verification.
Separate established facts, assumptions and uncertainties.

OBJECTIVE: {objective}
TASK TYPE: {task_type}
CONTEXT: {context or "None"}
PREVIOUS MEMORY: {json.dumps(memory_hits, default=str)}

Return JSON with:
summary, reasoning_summary, assumptions, missing_information,
uncertainties, recommended_next_action.
"""

        analysis = self._ask_json(prompt)
        stages = [{
            "module": "reasoning",
            "status": "EXECUTED",
            "result": "Structured model analysis generated."
        }]

        # Modules not backed by an implemented engine must not be
        # falsely reported as executed.
        for module in selected_modules:
            if module != "reasoning":
                stages.append({
                    "module": module,
                    "status": "NOT_IMPLEMENTED",
                    "result": "No dedicated execution adapter is connected."
                })

        execution_complete = all(
            item["status"] == "EXECUTED" for item in stages
        )

        return {
            "system": "ZENO 3099 Neural Intelligence Core",
            "objective": objective,
            "task_type": task_type,
            "selected_modules": selected_modules,
            "module_execution": "EXECUTED" if execution_complete else "PARTIAL",
            "execution_details": stages,
            "analysis": analysis,
            "memory_recall": {
                "status": memory_status,
                "count": len(memory_hits),
                "matches": memory_hits,
                **({"error": memory_error} if memory_error else {})
            },
            "evidence_status": "NOT_VERIFIED",
            "verification_note": "No independent evidence verifier is connected.",
            "model": "Qwen3 via LM Studio"
        }
