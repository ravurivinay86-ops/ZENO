class VerificationEngine:

    REQUIRED_FIELDS = [
        "hypothesis_id",
        "metric",
        "baseline_mean",
        "changed_mean",
        "difference",
        "threshold",
        "sample_sizes",
        "seed"
    ]

    def verify(self, first_run, second_run):

        results = []

        first_results = {
            item["hypothesis_id"]: item
            for item in first_run.get("results", [])
        }

        second_results = {
            item["hypothesis_id"]: item
            for item in second_run.get("results", [])
        }

        for hypothesis_id in sorted(
            set(first_results) | set(second_results)
        ):

            a = first_results.get(hypothesis_id)
            b = second_results.get(hypothesis_id)

            if a is None or b is None:
                status = "INCONCLUSIVE"
                reason = "Missing result from one experiment run."

            elif (
                any(field not in a or field not in b
                    for field in self.REQUIRED_FIELDS)
            ):
                status = "UNVERIFIED"
                reason = "Required experiment data is missing."

            elif a["seed"] == b["seed"]:
                status = "UNVERIFIED"
                reason = "Independent random seeds are required."

            elif (
                a["sample_sizes"]["baseline"] < 2
                or a["sample_sizes"]["changed"] < 2
                or b["sample_sizes"]["baseline"] < 2
                or b["sample_sizes"]["changed"] < 2
            ):
                status = "INCONCLUSIVE"
                reason = "Insufficient sample size."

            else:
                direction_a = (
                    1 if a["difference"] > 0 else
                    -1 if a["difference"] < 0 else 0
                )

                direction_b = (
                    1 if b["difference"] > 0 else
                    -1 if b["difference"] < 0 else 0
                )

                passed_a = abs(a["difference"]) >= a["threshold"]
                passed_b = abs(b["difference"]) >= b["threshold"]

                if passed_a and passed_b and direction_a == direction_b:
                    status = "SUPPORTED"
                    reason = "Pattern met the threshold in both independent runs."

                elif not passed_a and not passed_b:
                    status = "NOT SUPPORTED"
                    reason = "Pattern did not meet the threshold in either run."

                else:
                    status = "INCONCLUSIVE"
                    reason = "Results were not consistent across runs."

            results.append({
                "hypothesis_id": hypothesis_id,
                "verification_status": status,
                "reason": reason,
                "synthetic_data_only": True
            })

        return {
            "verification_results": results,
            "runs_compared": 2,
            "overall_status": (
                "COMPLETED" if results else "INCONCLUSIVE"
            ),
            "scientific_discovery_confirmed": False
        }
