class InvestigationEngine:

    def identify_domain(self, question):
        q = question.lower()

        domains = {
            "cybersecurity": ["network", "traffic", "cyber", "security", "attack"],
            "artificial intelligence": ["ai", "artificial intelligence", "machine learning"],
            "science": ["experiment", "chemical", "physics", "biology"],
            "general research": []
        }

        for domain, keywords in domains.items():
            if any(word in q for word in keywords):
                return domain

        return "general research"

    def investigate(self, question):

        if not isinstance(question, str) or not question.strip():
            raise ValueError("Research question cannot be empty.")

        domain = self.identify_domain(question)

        plan = {
            "question": question,
            "domain": domain,
            "objective": "Investigate the research question using testable evidence.",
            "investigation_steps": [
                "Understand and define the research problem.",
                "Identify relevant existing knowledge.",
                "Identify assumptions and unknown information.",
                "Determine the data required.",
                "Define measurable variables.",
                "Design a safe computational experiment.",
                "Define criteria for evaluating results.",
                "Record limitations and possible conclusions."
            ],
            "required_data": [
                "Relevant observations",
                "Measurable variables",
                "Reference or baseline data"
            ],
            "verification_criteria": [
                "Results must be reproducible.",
                "Evidence must support the conclusion.",
                "Assumptions must be clearly identified.",
                "Limitations must be documented."
            ],
            "status": "investigation_plan_created",
            "discovery_confirmed": False
        }

        return plan

    def save_plan(self, plan):

        from pathlib import Path
        import json

        folder = Path("data/investigations")
        folder.mkdir(parents=True, exist_ok=True)

        filename = folder / "latest_investigation.json"

        filename.write_text(
            json.dumps(plan, indent=4),
            encoding="utf-8"
        )

        return filename
