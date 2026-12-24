class WeaknessDetectionEngine:
    def detect(self, evaluation: dict) -> dict:
        dimensions = evaluation.get("dimensions", {})
        weaknesses = []

        thresholds = {
            "relevance": 70,
            "completeness": 75,
            "clarity": 75,
            "logical_consistency": 80
        }

        recommendations = {
            "relevance": "Improve alignment with the user's question.",
            "completeness": "Add missing explanations and important details.",
            "clarity": "Use clearer sentences and better structure.",
            "logical_consistency": "Review reasoning for contradictions."
        }

        for dimension, threshold in thresholds.items():
            score = dimensions.get(dimension)

            if isinstance(score, (int, float)) and score < threshold:
                severity = (
                    "high" if score < 40
                    else "medium" if score < 65
                    else "low"
                )

                weaknesses.append({
                    "dimension": dimension,
                    "score": score,
                    "severity": severity,
                    "recommendation": recommendations[dimension]
                })

        return {
            "engine": "ZENO Weakness Detection Engine",
            "total_weaknesses": len(weaknesses),
            "status": "needs_improvement" if weaknesses else "no_weaknesses_detected",
            "weaknesses": weaknesses
        }


weakness_detection_engine = WeaknessDetectionEngine()
