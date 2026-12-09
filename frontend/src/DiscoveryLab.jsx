import { API_BASE } from "./api";
import { useState } from "react";
import {
  FlaskConical,
  Play,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  BrainCircuit,
  ShieldCheck,
  Database
} from "lucide-react";
import "./App.css";

const API = API_BASE;

export default function DiscoveryLab() {
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function investigate(e) {
    e.preventDefault();

    if (!question.trim() || loading) return;

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch(`${API}/api/research`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          question: question.trim()
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Research request failed."
        );
      }

      setResult(data);
    } catch (err) {
      setError(
        err.message || "Cannot connect to ZENO backend."
      );
    } finally {
      setLoading(false);
    }
  }

  const hypotheses = result?.hypotheses || [];
  const experiments = result?.experiments?.results || [];
  const verification =
    result?.verification?.verification_results || [];

  return (
    <div className="discovery-lab">

      <div className="workspace-heading">
        <div className="workspace-icon">
          <FlaskConical size={30} />
        </div>

        <div>
          <div className="workspace-kicker">
            ZENO RESEARCH ENGINE
          </div>
          <h1>Discovery Lab</h1>
          <p>
            Investigate questions through hypotheses
            and computational experiments.
          </p>
        </div>
      </div>

      <form
        onSubmit={investigate}
        className="discovery-form"
      >
        <label>RESEARCH QUESTION</label>

        <textarea
          value={question}
          onChange={e => setQuestion(e.target.value)}
          placeholder="Example: Can AI identify unusual patterns in simulated network traffic?"
          disabled={loading}
          rows={3}
        />

        <button
          type="submit"
          disabled={loading || !question.trim()}
        >
          {loading ? (
            <>
              <LoaderCircle className="spin" size={17} />
              Investigating...
            </>
          ) : (
            <>
              <Play size={17} />
              Start Investigation
            </>
          )}
        </button>
      </form>

      {error && (
        <div className="neural-error">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {loading && (
        <div className="workspace-card">
          <LoaderCircle className="spin" size={22} />
          ZENO is running the research workflow...
        </div>
      )}

      {result && (
        <div className="discovery-results">

          <div className="workspace-status">
            <CheckCircle2 size={17} />
            RESEARCH {result.task_status?.toUpperCase()}
          </div>

          <article className="workspace-card">
            <small>RESEARCH QUESTION</small>
            <h3>{result.question}</h3>
            <small>TASK ID: {result.task_id}</small>
          </article>

          <div className="workspace-grid">

            <article className="workspace-card">
              <BrainCircuit size={20} />
              <b>{hypotheses.length}</b>
              <small>Generated hypotheses</small>
            </article>

            <article className="workspace-card">
              <FlaskConical size={20} />
              <b>{experiments.length}</b>
              <small>Experiment results</small>
            </article>

            <article className="workspace-card">
              <ShieldCheck size={20} />
              <b>{verification.length}</b>
              <small>Verification results</small>
            </article>

            <article className="workspace-card">
              <Database size={20} />
              <b>
                {result.scientific_memory?.saved
                  ? "SAVED"
                  : "NOT SAVED"}
              </b>
              <small>Scientific memory</small>
            </article>

          </div>

          <section className="workspace-card">
            <h3>01 · Hypotheses</h3>

            {hypotheses.map((h, i) => (
              <div
                key={h.id || i}
                className="discovery-item"
              >
                <b>
                  {h.id || `H${i + 1}`} · {h.status || "UNTESTED"}
                </b>
                <p>{h.hypothesis}</p>
                <small>
                  Prediction: {h.prediction}
                </small>
              </div>
            ))}
          </section>

          <section className="workspace-card">
            <h3>02 · Experiment Results</h3>

            {experiments.map((item, i) => (
              <div className="discovery-item" key={i}>
                <b>
                  {item.hypothesis_id ||
                    item.id ||
                    `Result ${i + 1}`}
                </b>
                <pre>
                  {JSON.stringify(item, null, 2)}
                </pre>
              </div>
            ))}

            <p>
              Data type: {result.data_type || "Not specified"}
            </p>
          </section>

          <section className="workspace-card">
            <h3>03 · Verification</h3>
            <pre>
              {JSON.stringify(result.verification, null, 2)}
            </pre>
          </section>

          <section className="workspace-card">
            <h3>04 · Self-Criticism</h3>
            <pre>
              {JSON.stringify(result.critic, null, 2)}
            </pre>
          </section>

          <section className="workspace-card">
            <h3>05 · AI Analysis</h3>

            <p>
              {typeof result.ai_analysis === "string"
                ? result.ai_analysis
                : JSON.stringify(
                    result.ai_analysis,
                    null,
                    2
                  )}
            </p>

            <small>
              AI status: {result.ai_analysis_status}
            </small>
          </section>

          <div className="discovery-warning">
            Evidence status: {result.evidence_status}.
            These experiments use synthetic data. They do
            not establish real-world scientific findings.
          </div>

        </div>
      )}

    </div>
  );
}