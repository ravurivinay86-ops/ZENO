import json
from pathlib import Path


class ResearchComparator:

    def __init__(self, storage="data/scientific_memory"):
        self.storage = Path(storage)

    def compare(self, current_hypotheses, question):
        comparisons = []

        current_text = question.lower()

        for path in self.storage.glob("*.json"):
            try:
                old = json.loads(path.read_text(encoding="utf-8"))
            except (OSError, json.JSONDecodeError):
                continue

            if old.get("question", "").lower() == current_text:
                continue

            old_hypotheses = old.get("hypotheses", [])

            for current in current_hypotheses:
                for previous in old_hypotheses:

                    current_statement = current.get(
                        "hypothesis", ""
                    ).lower()

                    previous_statement = previous.get(
                        "hypothesis", ""
                    ).lower()

                    if current_statement and current_statement == previous_statement:
                        comparisons.append({
                            "previous_task": old.get("task_id"),
                            "previous_question": old.get("question"),
                            "matching_hypothesis": current.get("hypothesis"),
                            "comparison": "REPEATED HYPOTHESIS"
                        })

        return {
            "comparison_count": len(comparisons),
            "comparisons": comparisons,
            "research_note": (
                "Matching text indicates a repeated hypothesis, "
                "not independent scientific confirmation."
            )
        }
