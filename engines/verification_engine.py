class VerificationEngine:
    def verify(self, suggestion: dict, weakness_report: dict,
               evidence: str = "") -> dict:

        issues = []
        dimension = suggestion.get("dimension")
        recommendation = suggestion.get("suggestion", "").strip()

        detected = [
            item.get("dimension")
            for item in weakness_report.get("weaknesses", [])
        ]

        if not dimension:
            issues.append("Missing improvement dimension")

        if not recommendation:
            issues.append("Empty improvement recommendation")

        if dimension not in detected:
            issues.append("No matching detected weakness")

        if not evidence.strip():
            issues.append("Supporting evidence is missing")

        eligible = not issues

        return {
            "engine": "ZENO Verification Engine",
            "eligible_for_review": eligible,
            "verified": False,
            "status": "pending_review" if eligible else "rejected",
            "issues": issues,
            "memory_eligible": False
        }


verification_engine = VerificationEngine()
