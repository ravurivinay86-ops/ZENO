import json
import re
from engines.ai_intelligence import ZENOAI


class AIHypothesisEngine:
    ALLOWED_METRICS = {"volume", "connections", "interval"}

    def __init__(self):
        self.ai = ZENOAI()

    def generate(self, question, count=3):
        if not isinstance(question, str) or not question.strip():
            raise ValueError("Research question cannot be empty.")

        prompt = f"""
Generate exactly {count} distinct, testable scientific hypotheses
for this research question: {question}

Each hypothesis must use one metric:
volume, connections, or interval.

Return only JSON:
{{
  "hypotheses": [
    {{
      "hypothesis": "Testable statement",
      "prediction": "Observable prediction",
      "metric": "volume",
      "variables": ["baseline volume", "changed volume"],
      "test": "Compare measured means",
      "falsification_criteria": "What result contradicts it"
    }}
  ]
}}

Do not invent evidence or claim anything is proven.
Use only the three allowed metrics.
"""

        response = self.ai.think(prompt)
        match = re.search(r"\{[\s\S]*\}", response)

        if not match:
            raise ValueError("AI did not return valid JSON.")

        data = json.loads(match.group())
        items = data.get("hypotheses")

        if not isinstance(items, list) or len(items) != count:
            raise ValueError("AI returned an incorrect number of hypotheses.")

        validated = []

        for index, item in enumerate(items, 1):
            if not isinstance(item, dict):
                raise ValueError("Invalid hypothesis object.")

            required = [
                "hypothesis", "prediction", "test",
                "falsification_criteria"
            ]

            if not all(
                isinstance(item.get(k), str) and item[k].strip()
                for k in required
            ):
                raise ValueError("A hypothesis is missing required fields.")

            metric = str(item.get("metric", "")).lower()
            variables = item.get("variables")

            if metric not in self.ALLOWED_METRICS:
                raise ValueError(f"Unsupported metric: {metric}")

            if not isinstance(variables, list) or not variables:
                raise ValueError("Invalid hypothesis variables.")

            validated.append({
                "id": f"AI-H{index}",
                "hypothesis": item["hypothesis"],
                "prediction": item["prediction"],
                "metric": metric,
                "variables": variables,
                "test": item["test"],
                "falsification_criteria": item["falsification_criteria"],
                "status": "AI_GENERATED_NOT_TESTED",
                "evidence": []
            })

        return validated
