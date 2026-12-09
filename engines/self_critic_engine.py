class SelfCriticEngine:

    def review(self, hypotheses, verification, experiments, investigation):

        reviews = []

        verification_items = verification.get(
            "verification_results", []
        )

        experiment_items = experiments.get(
            "results",
            experiments.get("experiment_results", [])
        )

        for hypothesis in hypotheses:

            hid = hypothesis.get("id")

            verified = next(
                (v for v in verification_items
                 if v.get("hypothesis_id") == hid),
                None
            )

            runs = [
                e for e in experiment_items
                if e.get("hypothesis_id") == hid
            ]

            issues = []
            strengths = []

            if runs:
                strengths.append(
                    f"Experiment results found: {len(runs)}"
                )
            else:
                issues.append("No experiment results found.")

            status = (
                verified.get("verification_status", "UNVERIFIED")
                if verified else "UNVERIFIED"
            )

            if verified:
                strengths.append(verified.get("reason", "Verification completed."))
            else:
                issues.append("Verification result is missing.")

            if status == "SUPPORTED":
                conclusion = (
                    "The predicted pattern appeared in both synthetic "
                    "runs. Independent real-world validation is still required."
                )
            elif status == "NOT SUPPORTED":
                conclusion = (
                    "The predicted pattern did not meet the predefined "
                    "threshold in either synthetic run."
                )
            else:
                conclusion = (
                    "There is insufficient evidence to judge this hypothesis."
                )

            if not runs or status in ("UNVERIFIED", "INCONCLUSIVE"):
                issues.append("Evidence is incomplete or inconclusive.")

            reviews.append({
                "hypothesis_id": hid,
                "hypothesis": hypothesis.get("hypothesis", "Unknown hypothesis"),
                "verification_status": status,
                "strengths": strengths,
                "issues": issues,
                "limitations": [
                    "Experiments use synthetic data.",
                    "Changes were artificially injected.",
                    "Predefined thresholds may influence the results.",
                    "Simulation results do not prove real-world behaviour."
                ],
                "critical_conclusion": conclusion,
                "discovery_confirmed": False
            })

        return {
            "critic_status": "REVIEW_COMPLETED",
            "reviews": reviews,
            "overall_conclusion": (
                "No real-world scientific discovery is confirmed. "
                "Results are limited to synthetic computational experiments."
            ),
            "discovery_confirmed": False
        }
