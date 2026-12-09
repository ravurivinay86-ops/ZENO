import random


class QuantumEngine:

    def simulate_bb84(self, bits=256, eve=False):
        if not 16 <= bits <= 10000:
            raise ValueError("Bits must be between 16 and 10000.")

        alice_bits = [random.randint(0, 1) for _ in range(bits)]
        alice_bases = [random.randint(0, 1) for _ in range(bits)]
        bob_bases = [random.randint(0, 1) for _ in range(bits)]

        eve_bases = [
            random.randint(0, 1) for _ in range(bits)
        ] if eve else None

        bob_results = []

        for i in range(bits):
            transmitted_bit = alice_bits[i]
            transmitted_basis = alice_bases[i]

            if eve:
                if eve_bases[i] == transmitted_basis:
                    eve_bit = transmitted_bit
                else:
                    eve_bit = random.randint(0, 1)

                transmitted_bit = eve_bit
                transmitted_basis = eve_bases[i]

            if bob_bases[i] == transmitted_basis:
                bob_bit = transmitted_bit
            else:
                bob_bit = random.randint(0, 1)

            bob_results.append(bob_bit)

        matched = [
            i for i in range(bits)
            if alice_bases[i] == bob_bases[i]
        ]

        errors = sum(
            alice_bits[i] != bob_results[i]
            for i in matched
        )

        qber = errors / len(matched) * 100 if matched else 0

        return {
            "engine": "ZENO BB84 Simulator",
            "simulation": "CLASSICAL EDUCATIONAL MODEL",
            "total_bits": bits,
            "eve_enabled": eve,
            "matched_bases": len(matched),
            "error_bits": errors,
            "qber_percent": round(qber, 2),
            "result": "LOW_OBSERVED_ERROR" if qber <= 11 else "ELEVATED_ERROR",
            "sample": [
                {
                    "alice_basis": alice_bases[i],
                    "bob_basis": bob_bases[i],
                    "alice_bit": alice_bits[i],
                    "bob_bit": bob_results[i]
                }
                for i in matched[:16]
            ]
        }
