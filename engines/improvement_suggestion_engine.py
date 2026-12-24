class ImprovementSuggestionEngine:
    def generate(self, weakness_report: dict) -> dict:
        weaknesses = weakness_report.get("weaknesses", [])
        suggestions = []

        for item in weaknesses:
            dimension = item.get("dimension", "unknown")
            severity = item.get("severity", "low")
            recommendation = item.get("recommendation", "Review this response.")

            suggestions.append({
                "dimension": dimension,
                "priority": severity,
                "suggestion": recommendation,
                "action": "Review and improve the response"
            })

        suggestions.sort(
            key=lambda item: {"high": 0, "medium": 1, "low": 2}.get(
                item["priority"], 3
            )
        )

        return {
            "engine": "ZENO Improvement Suggestion Engine",
            "total_suggestions": len(suggestions),
            "status": "improvements_available" if suggestions else "no_improvements_needed",
            "suggestions": suggestions
        }


improvement_suggestion_engine = ImprovementSuggestionEngine()
