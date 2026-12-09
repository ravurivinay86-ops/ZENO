class HypothesisEngine:

    def generate(self, question):

        if not isinstance(question, str) or not question.strip():
            raise ValueError("Research question cannot be empty.")

        q = question.lower()

        hypotheses = []

        def add(statement, prediction, test):
            hypotheses.append({
                "id": f"H{len(hypotheses) + 1}",
                "hypothesis": statement,
                "prediction": prediction,
                "test": test,
                "status": "UNTESTED",
                "evidence": []
            })

        if any(word in q for word in
               ["network", "traffic", "cyber", "connection"]):

            add(
                "Changes in network traffic volume may indicate anomalies.",
                "Anomalous periods may have traffic volumes different "
                "from normal baseline periods.",
                "Compare traffic volume against a defined baseline."
            )

            add(
                "Repeated connection patterns may indicate unusual activity.",
                "Some unusual periods may contain repeated connection "
                "patterns.",
                "Compare connection frequencies across time periods."
            )

            add(
                "Unusual traffic timing may indicate abnormal behaviour.",
                "Anomalous periods may show different timing patterns.",
                "Compare time intervals between network events."
            )

        else:

            add(
                "A measurable variable may be associated with the "
                "observed outcome.",
                "Changes in the variable may correspond with changes "
                "in the outcome.",
                "Measure both variables and examine their relationship."
            )

            add(
                "The observed outcome may be influenced by multiple factors.",
                "Different combinations of factors may produce "
                "different outcomes.",
                "Compare outcomes while varying one factor at a time."
            )

            add(
                "The observed pattern may be due to random variation.",
                "Repeated measurements may not reproduce the same pattern.",
                "Repeat measurements and compare the results."
            )

        for item in hypotheses:
            item["falsification_criteria"] = (
                "The hypothesis is not supported if the predicted "
                "pattern is absent in valid repeated tests."
            )

        return hypotheses
