import random
import statistics
from uuid import uuid4


class ExperimentEngine:

    def generate_dataset(
        self,
        seed=42,
        baseline_count=100,
        changed_count=20,
        change_strength=1.0
    ):
        rng = random.Random(seed)
        records = []

        for _ in range(baseline_count):
            records.append({
                "period": "baseline",
                "volume": rng.randint(80, 120),
                "connections": rng.randint(10, 20),
                "interval": rng.randint(8, 15)
            })

        for _ in range(changed_count):
            base_volume = rng.randint(80, 120)
            base_connections = rng.randint(10, 20)
            base_interval = rng.randint(8, 15)

            records.append({
                "period": "injected_change",
                "volume": base_volume + round(
                    rng.randint(60, 130) * change_strength
                ),
                "connections": base_connections + round(
                    rng.randint(20, 40) * change_strength
                ),
                "interval": max(
                    1,
                    base_interval - round(
                        rng.randint(4, 9) * change_strength
                    )
                )
            })

        return records

    def run(self, hypotheses, seed=42):
        records = self.generate_dataset(seed)
        baseline = [r for r in records if r["period"] == "baseline"]
        changed = [r for r in records if r["period"] == "injected_change"]

        legacy_metrics = {
            "H1": "volume",
            "H2": "connections",
            "H3": "interval"
        }

        thresholds = {
            "volume": 30,
            "connections": 10,
            "interval": 3
        }

        results = []

        for hypothesis in hypotheses:
            metric = hypothesis.get("metric")

            if not metric:
                metric = legacy_metrics.get(hypothesis.get("id"))

            if metric not in thresholds:
                results.append({
                    "hypothesis_id": hypothesis.get("id", "UNKNOWN"),
                    "result": "NOT_RUN_UNSUPPORTED_METRIC",
                    "data_type": "synthetic"
                })
                continue

            baseline_mean = statistics.mean(
                r[metric] for r in baseline
            )

            changed_mean = statistics.mean(
                r[metric] for r in changed
            )

            difference = changed_mean - baseline_mean
            threshold = thresholds[metric]
            detected = abs(difference) >= threshold

            results.append({
                "experiment_id": str(uuid4()),
                "hypothesis_id": hypothesis.get("id", "UNKNOWN"),
                "seed": seed,
                "sample_sizes": {"baseline": len(baseline), "changed": len(changed)},
                "metric": metric,
                "baseline_mean": round(baseline_mean, 2),
                "changed_mean": round(changed_mean, 2),
                "difference": round(difference, 2),
                "threshold": threshold,
                "result": (
                    "PREDICTED_PATTERN_OBSERVED"
                    if detected else
                    "PREDICTED_PATTERN_NOT_OBSERVED"
                ),
                "data_type": "synthetic"
            })

        return {
            "dataset_type": "synthetic",
            "seed": seed,
            "experiment_count": len(results),
            "results": results,
            "limitation": (
                "Injected patterns are artificial and do not establish "
                "real-world network behaviour."
            )
        }

    def run_simulation(
        self,
        seed=42,
        baseline_count=100,
        changed_count=20,
        change_strength=1.0
    ):
        if not 10 <= baseline_count <= 10000:
            raise ValueError("Baseline count must be between 10 and 10000.")

        if not 5 <= changed_count <= 5000:
            raise ValueError("Changed count must be between 5 and 5000.")

        if not 0.0 <= change_strength <= 2.0:
            raise ValueError("Change strength must be between 0 and 2.")

        records = self.generate_dataset(
            seed=seed,
            baseline_count=baseline_count,
            changed_count=changed_count,
            change_strength=change_strength
        )

        metrics = ["volume", "connections", "interval"]
        baseline = [r for r in records if r["period"] == "baseline"]
        changed = [r for r in records if r["period"] == "injected_change"]

        results = []

        for metric in metrics:
            before = statistics.mean(r[metric] for r in baseline)
            after = statistics.mean(r[metric] for r in changed)

            results.append({
                "metric": metric,
                "baseline_mean": round(before, 2),
                "changed_mean": round(after, 2),
                "difference": round(after - before, 2)
            })

        return {
            "experiment_id": str(uuid4()),
            "seed": seed,
            "dataset_type": "SYNTHETIC",
            "baseline_count": baseline_count,
            "changed_count": changed_count,
            "change_strength": change_strength,
            "metrics": results,
            "sample": records[:10],
            "limitations": [
                "This is a synthetic computational simulation.",
                "Injected changes are artificial.",
                "Results do not establish real-world behaviour."
            ]
        }