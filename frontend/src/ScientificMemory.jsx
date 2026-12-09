import { API_BASE } from "./api";
import { useEffect, useState } from "react";
import {
  Database, Search, RefreshCw, Trash2,
  Eye, BrainCircuit, Clock, Activity, ArrowLeft
} from "lucide-react";

const API = API_BASE;

export default function ScientificMemory() {
  const [records, setRecords] = useState([]);
  const [stats, setStats] = useState({});
  const [query, setQuery] = useState("");
  const [related, setRelated] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadMemory(search = "") {
    setLoading(true);
    setError("");

    try {
      const [recordResponse, statsResponse] = await Promise.all([
        fetch(`${API}/api/memory?q=${encodeURIComponent(search)}`),
        fetch(`${API}/api/memory/stats`)
      ]);

      if (!recordResponse.ok || !statsResponse.ok) {
        throw new Error("Could not load Scientific Memory.");
      }

      const recordData = await recordResponse.json();
      const statsData = await statsResponse.json();

      setRecords(recordData.records || []);
      setStats(statsData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMemory();
  }, []);

  async function openRecord(taskId) {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API}/api/memory/${encodeURIComponent(taskId)}`
      );

      if (!response.ok) throw new Error("Could not open research record.");

      setSelected(await response.json());
      setRelated([]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function findRelated(question) {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API}/api/memory/related?q=${encodeURIComponent(question)}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Related research search failed.");
      }

      setRelated(data.results || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function deleteRecord(taskId) {
    if (!window.confirm("Permanently delete this research record?")) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API}/api/memory/${encodeURIComponent(taskId)}`,
        { method: "DELETE" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Deletion failed.");
      }

      setSelected(null);
      setRelated([]);
      await loadMemory(query);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  const panel = {
    background: "rgba(255,255,255,0.035)",
    border: "1px solid rgba(80,190,255,0.17)",
    borderRadius: 14,
    padding: 18
  };

  const button = {
    border: "1px solid rgba(80,190,255,0.25)",
    background: "rgba(60,160,255,0.12)",
    color: "#b9e4ff",
    borderRadius: 9,
    padding: "9px 12px",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    gap: 7
  };

  if (selected) {
    return (
      <div style={{ display: "grid", gap: 18, color: "#e8f3ff", height: "100%", minHeight: 0, overflowY: "auto", overflowX: "hidden", padding: "8px 12px 30px 4px" }}>
        <button style={button} onClick={() => {
          setSelected(null);
          setRelated([]);
        }}>
          <ArrowLeft size={16} /> Back to archive
        </button>

        <div style={panel}>
          <div style={{ color: "#69caff", fontSize: 12 }}>
            RESEARCH RECORD
          </div>
          <h2>{selected.question}</h2>
          <p style={{ opacity: 0.65, fontSize: 12 }}>
            ID: {selected.task_id}
          </p>
          <p style={{ opacity: 0.65, fontSize: 12 }}>
            Saved: {selected.saved_at || "Unknown"}
          </p>

          <button style={button} onClick={() => findRelated(selected.question)}>
            <BrainCircuit size={16} /> Find related research
          </button>

          <button
            style={{ ...button, marginLeft: 8, color: "#ff9b9b" }}
            onClick={() => deleteRecord(selected.task_id)}
          >
            <Trash2 size={16} /> Delete record
          </button>
        </div>

        {related.length > 0 && (
          <div style={panel}>
            <h3>Related investigations</h3>
            {related.map((item) => (
              <div key={item.task_id} style={{
                padding: 12,
                borderBottom: "1px solid #ffffff18"
              }}>
                <b>{item.question}</b>
                <p style={{ opacity: 0.65, fontSize: 12 }}>
                  Match: {item.similarity_method} Â·
                  Semantic score: {item.semantic_similarity}
                </p>
                <button
                  style={button}
                  onClick={() => openRecord(item.task_id)}
                >
                  <Eye size={14} /> Open
                </button>
              </div>
            ))}
          </div>
        )}

        {["investigation", "hypotheses", "experiments", "verification", "critic"].map(key => (
          <div key={key} style={panel}>
            <h3>{key.charAt(0).toUpperCase() + key.slice(1)}</h3>
            <pre style={{
              whiteSpace: "pre-wrap",
              overflowWrap: "anywhere",
              fontSize: 12,
              lineHeight: 1.6,
              color: "#c5d8eb"
            }}>
              {JSON.stringify(selected[key] ?? "No data saved", null, 2)}
            </pre>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div style={{ display: "grid", gap: 18, color: "#e8f3ff", height: "100%", minHeight: 0, overflowY: "auto", overflowX: "hidden", padding: "8px 12px 30px 4px" }}>
      <div>
        <div style={{ color: "#69caff", fontSize: 12, letterSpacing: 2 }}>
          ZENO KNOWLEDGE NETWORK
        </div>
        <h1><Database size={27} style={{ verticalAlign: "middle" }} /> Scientific Memory</h1>
        <p style={{ opacity: 0.65 }}>
          Explore, search and recall your saved investigations.
        </p>
      </div>

      {error && (
        <div style={{ ...panel, color: "#ff9b9b" }}>{error}</div>
      )}

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit,minmax(140px,1fr))",
        gap: 12
      }}>
        <div style={panel}>
          <Database color="#69caff" />
          <h2>{stats.total_records ?? records.length}</h2>
          <small>Total research records</small>
        </div>

        <div style={panel}>
          <Activity color="#69caff" />
          <h2>{records.length}</h2>
          <small>Records displayed</small>
        </div>

        <div style={panel}>
          <Clock color="#69caff" />
          <p style={{ fontSize: 12, overflowWrap: "anywhere" }}>
            {stats.latest_saved
              ? new Date(stats.latest_saved).toLocaleString()
              : "No saved records"}
          </p>
          <small>Latest saved research</small>
        </div>
      </div>

      <div style={{ ...panel, display: "flex", gap: 9, flexWrap: "wrap" }}>
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={e => e.key === "Enter" && loadMemory(query)}
          placeholder="Search all saved research..."
          style={{
            flex: 1,
            minWidth: 160,
            padding: 12,
            borderRadius: 9,
            border: "1px solid #ffffff25",
            background: "#101b2b",
            color: "white"
          }}
        />
        <button style={button} onClick={() => loadMemory(query)}>
          <Search size={16} /> Search
        </button>
        <button style={button} onClick={() => {
          setQuery("");
          loadMemory("");
        }}>
          <RefreshCw size={16} /> Reset
        </button>
      </div>

      <div style={panel}>
        <h3>Research Archive</h3>

        {loading && <p>Loading Scientific Memory...</p>}

        {!loading && records.length === 0 && (
          <p style={{ opacity: 0.6 }}>
            No saved research records found.
          </p>
        )}

        {records.map(record => (
          <div key={record.task_id} style={{
            padding: 15,
            marginTop: 10,
            borderRadius: 10,
            background: "rgba(255,255,255,0.035)",
            border: "1px solid #ffffff12"
          }}>
            <b>{record.question}</b>
            <p style={{ opacity: 0.55, fontSize: 12 }}>
              {record.saved_at
                ? new Date(record.saved_at).toLocaleString()
                : "Date unavailable"}
            </p>

            <button
              style={button}
              onClick={() => openRecord(record.task_id)}
            >
              <Eye size={15} /> View research
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
