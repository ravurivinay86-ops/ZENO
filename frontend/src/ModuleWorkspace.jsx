import { apiUrl } from "./api";
import ScientificMemory from "./ScientificMemory";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  FlaskConical, Database, Atom, Search, ShieldCheck,
  ArrowLeft, Play, Activity, ShieldAlert, Loader2,
  BarChart3, SlidersHorizontal
} from "lucide-react";

const modules = {
  experiment: ["Experiment Simulator", "Run controlled synthetic experiments and compare outcomes.", BarChart3, ["Dataset configuration", "Baseline comparison", "Simulation results"]],
  discovery: ["Discovery Lab", "Generate hypotheses and plan computational experiments.", FlaskConical, ["Hypothesis generation", "Experiment design", "Result comparison"]],
  memory: ["Scientific Memory", "Review and recall saved research.", Database, ["Research history", "Memory recall", "Related investigations"]],
  quantum: ["Quantum Lab", "Explore quantum communication simulations.", Atom, ["BB84 simulation", "Eavesdropping demonstration", "Quantum security"]],
  research: ["Research Search", "Find and organize external research resources.", Search, ["Resource discovery", "Reference collection", "Research summaries"]],
  verification: ["Verification Centre", "Review evidence and experimental conclusions.", ShieldCheck, ["Evidence review", "Consistency checks", "Uncertainty analysis"]],
  council: ["ZENO COUNCIL", "Five analytical roles challenge a research conclusion.", Activity, ["Discoverer", "Evidence Analyst", "Skeptic", "Verifier", "Judge"]],
  "self-improvement": ["Self-Improvement Engine", "Evaluate answers and retain only verified lessons.", ShieldCheck, ["Self-Evaluation", "Weakness Detection", "Improvement Suggestions", "Verification", "Scientific Memory"]],
};

function QuantumLab() {
  const [backendOnline, setBackendOnline] = useState(false);
  const [stage, setStage] = useState("idle");

  useEffect(() => {
    let active = true;
    const check = async () => {
      try {
        const response = await fetch(apiUrl("/api/health"));
        if (active) setBackendOnline(response.ok);
      } catch {
        if (active) setBackendOnline(false);
      }
    };
    check();
    const timer = setInterval(check, 3000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);
  const [bits, setBits] = useState(256);
  const [selectedParty, setSelectedParty] = useState('alice');
  const [eve, setEve] = useState(false);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function runSimulation() {
    setLoading(true);
    setError("");
    setResult(null);
    setStage("transmitting");

    try {
      const response = await fetch(apiUrl("/api/quantum/bb84"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bits: Number(bits), eve })
      });

      setStage("measuring");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || data.error || "Simulation failed");
      }

      setResult(data);
      setStage("complete");
    } catch (err) {
      setStage("error");
      setError(err.message || "Cannot connect to ZENO Quantum API.");
    } finally {
      setLoading(false);
    }
  }

  const panel = {
    background: "rgba(255,255,255,0.035)",
    border: "1px solid rgba(80,190,255,0.17)",
    borderRadius: "14px",
    padding: "20px"
  };

  return (
    <div className="zeno-quantum">
      <div className="quantum-live-status"><span className={backendOnline ? "online" : "offline"} />{backendOnline ? "BACKEND CONNECTED" : "BACKEND OFFLINE"} Â· {stage.toUpperCase()}</div>
<div className="quantum-banner">
        <Atom size={42} />
        <div>
          <span>QUANTUM INTELLIGENCE ENGINE</span>
          <h2>BB84 Communication Lab</h2>
          <p>Interactive quantum key distribution simulation</p>
        </div>
      </div>

      <div className="quantum-participants">
  <button className={`quantum-person ${selectedParty === "alice" ? "selected" : ""}`} onClick={() => setSelectedParty("alice")}>
    <Atom size={28}/><h3>Alice</h3><p>Quantum sender</p><span>BIT GENERATION</span>
  </button>
  <div className="quantum-connection">
    <div className="quantum-line"/>
    <span>QUANTUM CHANNEL</span>
    <div className="quantum-line"/>
  </div>
  <button className={`quantum-person ${selectedParty === "bob" ? "selected" : ""}`} onClick={() => setSelectedParty("bob")}>
    <Activity size={28}/><h3>Bob</h3><p>Quantum receiver</p><span>BIT MEASUREMENT</span>
  </button>
</div>
<div className="quantum-selected-info">
  <h3>{selectedParty === "alice" ? "Alice â€” Sender" : "Bob â€” Receiver"}</h3>
  <p>{selectedParty === "alice" ? "Alice generates random bits and bases." : "Bob measures incoming quantum states."}</p>
</div>
<div className="quantum-controls" style={panel}>
        <h3>Simulation Configuration</h3>

        <label>Number of bits</label>
        <select value={bits} onChange={e => setBits(Number(e.target.value))}>
          <option value={64}>64 bits</option>
          <option value={256}>256 bits</option>
          <option value={512}>512 bits</option>
          <option value={1024}>1024 bits</option>
          <option value={2048}>2048 bits</option>
        </select>

        <button
          className={`quantum-eve ${eve ? "active" : ""}`}
          onClick={() => setEve(!eve)}
        >
          <ShieldAlert size={18} />
          Eve interception: {eve ? "ENABLED" : "DISABLED"}
        </button>

        <button
          className="quantum-run"
          onClick={runSimulation}
          disabled={loading}
        >
          {loading ? <Loader2 className="quantum-spin" /> : <Play size={17} />}
          {loading ? "Running simulation..." : "Run BB84 Simulation"}
        </button>

        {error && <p className="quantum-error">{error}</p>}
      </div>

      {loading && (
        <div className="quantum-progress">
          <div className={stage === "transmitting" ? "active" : "done"}>01 Â· Alice transmission</div>
          <div className={stage === "measuring" ? "active" : ""}>02 Â· Bob measurement</div>
          <div>03 Â· Awaiting simulation result</div>
        </div>
      )}

      {result && (
        <motion.div
          className="quantum-results"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h3><Activity size={20} /> Simulation Results</h3>

          <div className="quantum-metrics">
            <div style={panel}>
              <span>Total bits</span>
              <strong>{result.total_bits}</strong>
            </div>
            <div style={panel}>
              <span>Matched bases</span>
              <strong>{result.matched_bases}</strong>
            </div>
            <div style={panel}>
              <span>Error bits</span>
              <strong>{result.error_bits}</strong>
            </div>
            <div style={panel}>
              <span>QBER</span>
              <strong>{result.qber_percent}%</strong>
            </div>
          </div>

          <div style={panel}>
            <h3>Quantum Error Analysis</h3>
            <h2>{result.result}</h2>
            <p>Observed error rate: {result.qber_percent}%</p>
            <p>Eve simulation: {result.eve_enabled ? "Enabled" : "Disabled"}</p>
            <p>Model: {result.simulation}</p>
          </div>

          <div style={panel}>
            <h3>Measurement Samples</h3>
            <div className="quantum-table-wrap">
              <table className="quantum-table">
                <thead>
                  <tr>
                    <th>Alice basis</th>
                    <th>Bob basis</th>
                    <th>Alice bit</th>
                    <th>Bob bit</th>
                  </tr>
                </thead>
                <tbody>
                  {result.sample.map((row, index) => (
                    <tr key={index}>
                      <td>{row.alice_basis}</td>
                      <td>{row.bob_basis}</td>
                      <td>{row.alice_bit}</td>
                      <td>{row.bob_bit}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <p className="quantum-disclaimer">
            Educational classical simulation. This does not establish a real
            quantum-secure key or prove that an attacker has been detected.
          </p>
        </motion.div>
      )}
    </div>
  );
}


function ExperimentSimulator() {
  const [seed, setSeed] = useState(42);
  const [baselineCount, setBaselineCount] = useState(100);
  const [changedCount, setChangedCount] = useState(20);
  const [strength, setStrength] = useState(1);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const panel = {
    background: "rgba(255,255,255,0.035)",
    border: "1px solid rgba(80,190,255,0.17)",
    borderRadius: 14,
    padding: 18,
    marginTop: 14
  };

  async function runExperiment() {
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch(apiUrl("/api/experiments/simulate"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          seed: Number(seed),
          baseline_count: Number(baselineCount),
          changed_count: Number(changedCount),
          change_strength: Number(strength)
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.detail || "Experiment failed");
      }
      setResult(data);
    } catch (err) {
      setError(err.message || "Cannot connect to the experiment API.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="experiment-console" style={{ height: "calc(100dvh - 170px)", minHeight: 0, overflowY: "auto", padding: "8px 4px 30px" }}>
      <div className="quantum-banner">
        <BarChart3 size={40} />
        <div>
          <span>ZENO EXPERIMENT ENGINE</span>
          <h2>Experiment Simulator</h2>
          <p>Configure, execute and compare synthetic datasets</p>
        </div>
      </div>

      <div style={panel}>
        <h3><SlidersHorizontal size={18} /> Experiment Configuration</h3>

        <label>Random seed</label>
        <input type="number" value={seed}
          onChange={e => setSeed(e.target.value)} />

        <label>Baseline records: {baselineCount}</label>
        <input type="range" min="10" max="1000" step="10"
          value={baselineCount}
          onChange={e => setBaselineCount(Number(e.target.value))} />

        <label>Changed records: {changedCount}</label>
        <input type="range" min="5" max="500" step="5"
          value={changedCount}
          onChange={e => setChangedCount(Number(e.target.value))} />

        <label>Change strength: {Number(strength).toFixed(1)}x</label>
        <input type="range" min="0" max="2" step="0.1"
          value={strength}
          onChange={e => setStrength(Number(e.target.value))} />

        <button className="quantum-run" onClick={runExperiment}
          disabled={loading} style={{ marginTop: 18 }}>
          {loading ? <Loader2 className="quantum-spin" /> : <Play size={17} />}
          {loading ? "Running experiment..." : "Run Experiment"}
        </button>

        {error && <p className="quantum-error">{error}</p>}
      </div>

      {loading && (
        <div style={panel}>
          <Activity className="quantum-spin" />
          <p>Generating synthetic records and comparing measurements...</p>
        </div>
      )}

      {result && (
        <motion.div initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }} style={{ marginTop: 18 }}>
          <div style={panel}>
            <h3><Activity size={20} /> Experiment Results</h3>
            <p><b>Experiment ID:</b> {result.experiment_id}</p>
            <p><b>Dataset:</b> {result.dataset_type}</p>
            <p><b>Seed:</b> {result.seed}</p>
            <p><b>Baseline records:</b> {result.baseline_count}</p>
            <p><b>Changed records:</b> {result.changed_count}</p>
          </div>

          <div style={panel}>
            <h3>Baseline vs Changed Measurements</h3>
            {Array.isArray(result.metrics) && result.metrics.map(metric => (
              <div key={metric.metric}
                style={{ padding: "12px 0", borderBottom: "1px solid rgba(255,255,255,.1)" }}>
                <b style={{ textTransform: "capitalize" }}>{metric.metric}</b>
                <p>Baseline mean: {metric.baseline_mean}</p>
                <p>Changed mean: {metric.changed_mean}</p>
                <p>Difference: {metric.difference}</p>
              </div>
            ))}
          </div>

          <div style={panel}>
            <h3>Sample Records</h3>
            <pre style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
              {JSON.stringify(result.sample, null, 2)}
            </pre>
          </div>

          <div style={panel}>
            <h3>Limitations</h3>
            {(result.limitations || []).map((item, index) => (
              <p key={index}>? {item}</p>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}


function ResearchSearch() {
  const [query, setQuery] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function runSearch(event) {
    event.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError("");
    setData(null);

    try {
      const response = await fetch(
        apiUrl("/api/research/search"),
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query: query.trim(), limit: 8 })
        }
      );

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.detail || "Research search failed.");
      }

      setData(result);
    } catch (err) {
      setError(err.message || "Could not connect to ZENO.");
    } finally {
      setLoading(false);
    }
  }

  const webResults = data?.web?.results || [];
  const memoryResults = data?.memory?.results || [];

  const panel = {
    background: "rgba(255,255,255,0.035)",
    border: "1px solid rgba(255,255,255,0.10)",
    borderRadius: 16,
    padding: 18,
    minWidth: 0
  };

  return (
    <div style={{
      height: "calc(100dvh - 170px)",
      overflowY: "auto",
      padding: "12px 5px 35px"
    }}>
      <div style={{ marginBottom: 24 }}>
        <div className="workspace-kicker">
          ZENO INTELLIGENCE / HYBRID RESEARCH
        </div>
        <h1 style={{ fontSize: 30, margin: "10px 0" }}>
          Research Search
        </h1>
        <p style={{ opacity: .65 }}>
          Discover real web sources and connect them with ZENO's scientific memory.
        </p>
      </div>

      <form onSubmit={runSearch} style={{
        ...panel,
        display: "flex",
        gap: 10,
        alignItems: "center",
        flexWrap: "wrap"
      }}>
        <Search size={20} />
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Enter a research question or topic..."
          style={{
            flex: 1,
            minWidth: 150,
            padding: 13,
            color: "inherit",
            background: "transparent",
            border: "none",
            outline: "none",
            fontSize: 15
          }}
        />
        <motion.button
          type="submit"
          disabled={loading || !query.trim()}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: .96 }}
          style={{
            padding: "12px 22px",
            border: 0,
            borderRadius: 10,
            background: "#477cff",
            color: "white",
            fontWeight: 700,
            cursor: "pointer"
          }}
        >
          {loading ? "Searching..." : "Search ZENO"}
        </motion.button>
      </form>

      {loading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          style={{ padding: 30, textAlign: "center" }}
        >
          <Loader2 className="animate-spin" size={28} />
          <p>Searching the web and ZENO scientific memory...</p>
        </motion.div>
      )}

      {error && (
        <div style={{ ...panel, marginTop: 18, color: "#ff7777" }}>
          {error}
        </div>
      )}

      {data && (
        <>
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(130px,1fr))",
            gap: 12,
            margin: "22px 0"
          }}>
            <div style={panel}>
              <small>WEB SOURCES</small>
              <h2>{webResults.length}</h2>
            </div>
            <div style={panel}>
              <small>MEMORY RECORDS</small>
              <h2>{memoryResults.length}</h2>
            </div>
            <div style={panel}>
              <small>RESEARCH STATUS</small>
              <h3 style={{ color: "#62dca5" }}>Retrieved</h3>
            </div>
          </div>

          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,300px),1fr))",
            gap: 16
          }}>
            <section style={panel}>
              <h2><Search size={18} /> Real Web Research</h2>
              <p style={{ opacity: .6, fontSize: 12 }}>
                Retrieved through SerpApi. Verify claims against original sources.
              </p>

              {webResults.length === 0 && <p>No web results found.</p>}

              {webResults.map((item, index) => (
                <div key={item.url || index} style={{
                  padding: "14px 0",
                  borderTop: "1px solid rgba(255,255,255,.10)"
                }}>
                  <b>{item.title}</b>
                  <p style={{ opacity: .7, fontSize: 13 }}>
                    {item.snippet}
                  </p>
                  <small style={{ opacity: .5 }}>
                    {item.source || "Web source"}
                    {item.date ? ` â€¢ ${item.date}` : ""}
                  </small>
                  {item.url && (
                    <div>
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: "#75a5ff", fontSize: 13 }}
                      >
                        Open original source â†—
                      </a>
                    </div>
                  )}
                </div>
              ))}
            </section>

            <section style={panel}>
              <h2><Database size={18} /> ZENO Scientific Memory</h2>
              <p style={{ opacity: .6, fontSize: 12 }}>
                Related investigations saved in your local ZENO memory.
              </p>

              {memoryResults.length === 0 && (
                <p>No related saved investigations found.</p>
              )}

              {memoryResults.map((item, index) => (
                <div key={item.task_id || index} style={{
                  padding: "14px 0",
                  borderTop: "1px solid rgba(255,255,255,.10)"
                }}>
                  <b>
                    {item.question || item.title || item.task_id || "Saved investigation"}
                  </b>
                  <p style={{ opacity: .7, fontSize: 13 }}>
                    {item.summary || item.conclusion || item.domain || "Previous ZENO research record"}
                  </p>
                  {item.task_id && (
                    <small style={{ opacity: .5 }}>
                      ID: {item.task_id}
                    </small>
                  )}
                </div>
              ))}
            </section>
          </div>

          <p style={{ opacity: .5, fontSize: 12, marginTop: 18 }}>
            Web results are retrieved sources. Memory results are previous ZENO
            records. AI synthesis and source verification are separate steps.
          </p>
        </>
      )}
    </div>
  );
}


function getZenoRecords(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.records)) return payload.records;
  if (Array.isArray(payload?.results)) return payload.results;
  if (Array.isArray(payload?.items)) return payload.items;
  return payload && typeof payload === "object" ? [payload] : [];
}

function VerificationCentre() {
  const [records, setRecords] = useState([]);
  const [selected, setSelected] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadRecords = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(apiUrl("/api/memory/latest"));
      if (!response.ok) throw new Error("Could not load scientific memory.");
      const data = await response.json();
      setRecords(getZenoRecords(data));
      setSelected(0);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadRecords(); }, []);

  const record = records[selected] || {};
  const present = value =>
    value !== undefined && value !== null &&
    value !== "" &&
    (!Array.isArray(value) || value.length > 0) &&
    (typeof value !== "object" || Array.isArray(value) || Object.keys(value).length > 0);

  const checks = [
    ["Research question", present(record.question)],
    ["Investigation data", present(record.investigation)],
    ["Hypotheses", present(record.hypotheses)],
    ["Experiment results", present(record.experiments)],
    ["Verification results", present(record.verification)],
    ["Self-criticism", present(record.critic)]
  ];

  const completed = checks.filter(x => x[1]).length;

  return (
    <div style={{padding:24,color:"var(--text-primary, #fff)",maxWidth:1100,margin:"auto",height:"calc(100dvh - 150px)",minHeight:0,overflowY:"auto",overflowX:"hidden",boxSizing:"border-box",paddingBottom:50}}>
      <div style={{display:"flex",justifyContent:"space-between",gap:12,flexWrap:"wrap",alignItems:"center"}}>
        <div>
          <h1>Verification Centre</h1>
          <p>Review investigation completeness, evidence and uncertainty.</p>
        </div>
        <button onClick={loadRecords} disabled={loading}>
          {loading ? "Loading..." : "Refresh evidence"}
        </button>
      </div>

      {error && <p style={{color:"#ff7777"}}>{error}</p>}

      {records.length > 0 ? (
        <>
          <select value={selected} onChange={e=>setSelected(Number(e.target.value))}
            style={{padding:12,width:"100%",margin:"16px 0",borderRadius:10}}>
            {records.map((r,i)=>
              <option value={i} key={r.task_id || i}>
                {r.question || r.task_id || `Investigation ${i+1}`}
              </option>
            )}
          </select>

          <div style={{padding:18,border:"1px solid #5555",borderRadius:14}}>
            <h2>Evidence completeness</h2>
            <h1>{completed}/{checks.length}</h1>
            <p>{completed === checks.length
              ? "All expected sections are present."
              : "Some expected sections are missing. Review the investigation below."}</p>
            {checks.map(([name,ok])=>(
              <div key={name} style={{display:"flex",justifyContent:"space-between",padding:"10px 0",borderBottom:"1px solid #5553"}}>
                <span>{name}</span>
                <strong style={{color:ok?"#42c98a":"#f0ad4e"}}>{ok?"Present":"Missing"}</strong>
              </div>
            ))}
          </div>

          <div style={{marginTop:18,padding:18,border:"1px solid #5555",borderRadius:14,overflowX:"auto"}}>
            <h2>Investigation evidence</h2>
            <pre style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere",fontSize:12,lineHeight:1.6}}>
              {JSON.stringify(record,null,2)}
            </pre>
          </div>
          <p style={{opacity:.7,fontSize:12,marginTop:12}}>
            These are completeness checks. They do not independently establish that a claim is true.
          </p>
        </>
      ) : !loading && !error ? <p>No saved investigations found yet.</p> : null}
    </div>
  );
}

function IntelligenceReports() {
  const [records, setRecords] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadReports = async () => {
    setLoading(true);
    setError("");
    try {
      const [memoryResponse, statsResponse] = await Promise.all([
        fetch(apiUrl("/api/memory/latest")),
        fetch(apiUrl("/api/memory/stats"))
      ]);
      if (!memoryResponse.ok) throw new Error("Unable to load saved reports.");
      const data = await memoryResponse.json();
      setRecords(getZenoRecords(data));
      if (statsResponse.ok) setStats(await statsResponse.json());
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadReports(); }, []);

  const exportReport = () => {
    const report = {
      generated_at: new Date().toISOString(),
      application: "ZENO",
      report_type: "Scientific Investigation Archive",
      total_records: records.length,
      memory_statistics: stats,
      investigations: records
    };
    const blob = new Blob([JSON.stringify(report,null,2)],{type:"application/json"});
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "ZENO-Intelligence-Report.json";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{padding:24,color:"var(--text-primary, #fff)",maxWidth:1100,margin:"auto",height:"calc(100dvh - 150px)",minHeight:0,overflowY:"auto",overflowX:"hidden",boxSizing:"border-box",paddingBottom:50}}>
      <div style={{display:"flex",justifyContent:"space-between",gap:12,flexWrap:"wrap",alignItems:"center"}}>
        <div>
          <h1>Intelligence Reports</h1>
          <p>Your saved ZENO investigations in one report centre.</p>
        </div>
        <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
          <button onClick={loadReports} disabled={loading}>
            {loading?"Loading...":"Refresh"}
          </button>
          <button onClick={exportReport} disabled={!records.length}>
            Export JSON report
          </button>
        </div>
      </div>

      {error && <p style={{color:"#ff7777"}}>{error}</p>}

      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:14,margin:"22px 0"}}>
        <div style={{padding:18,border:"1px solid #5555",borderRadius:14}}>
          <p>Loaded investigations</p><h1>{records.length}</h1>
        </div>
        <div style={{padding:18,border:"1px solid #5555",borderRadius:14}}>
          <p>Memory statistics</p><h2>{stats ? "Available" : "â€”"}</h2>
        </div>
      </div>

      {stats && (
        <div style={{padding:16,border:"1px solid #5555",borderRadius:14,marginBottom:18}}>
          <h2>Scientific memory statistics</h2>
          <pre style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere",fontSize:12}}>
            {JSON.stringify(stats,null,2)}
          </pre>
        </div>
      )}

      <h2>Investigation archive</h2>
      {records.length ? records.map((record,index)=>(
        <div key={record.task_id || index}
          style={{padding:16,marginTop:12,border:"1px solid #5555",borderRadius:12}}>
          <strong>{record.question || `Investigation ${index+1}`}</strong>
          <p style={{opacity:.7,fontSize:12}}>Task ID: {record.task_id || "Not available"}</p>
          <p style={{fontSize:13,opacity:.8}}>
            Saved: {record.saved_at || "Date unavailable"}
          </p>
          <details>
            <summary style={{cursor:"pointer"}}>View report data</summary>
            <pre style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere",fontSize:12}}>
              {JSON.stringify(record,null,2)}
            </pre>
          </details>
        </div>
      )) : !loading && !error ? <p>No saved reports available yet.</p> : null}
    </div>
  );
}


function ZenoCouncil() {
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [agents, setAgents] = useState([]);
  const [verdict, setVerdict] = useState(null);
  const [error, setError] = useState("");

  const roles = [
    {name:"Discoverer", icon:"âœ¦", color:"#7c9cff", task:"Propose a testable hypothesis."},
    {name:"Evidence Analyst", icon:"â—ˆ", color:"#40d9c5", task:"Separate evidence, assumptions and missing facts."},
    {name:"Skeptic", icon:"âŒ", color:"#bb91ff", task:"Challenge assumptions and find counterarguments."},
    {name:"Verifier", icon:"â—Ž", color:"#f5bd69", task:"Check consistency, uncertainty and verification needs."},
    {name:"Judge", icon:"â—†", color:"#55d99b", task:"Give a balanced final assessment."}
  ];

  async function runCouncil(e) {
    e.preventDefault();
    if (!question.trim() || loading) return;

    setLoading(true);
    setError("");
    setVerdict(null);
    setAgents(roles.map(r => ({...r, status:"ANALYZING", answer:""})));

    const results = [];
    try {
      for (let i = 0; i < roles.length; i++) {
        const role = roles[i];

        setAgents(prev => prev.map((a,j) =>
          j === i ? {...a,status:"THINKING"} : a
        ));

        const response = await fetch(apiUrl("/api/chat"), {
          method:"POST",
          headers:{"Content-Type":"application/json"},
          body:JSON.stringify({
            message:
              "You are the " + role.name + " in ZENO COUNCIL. " +
              role.task +
              " Research question: " + question +
              " Previous analyst assessments: " +
              JSON.stringify(results) +
              " Give a concise, critical assessment. Do not invent sources, data, experiments or facts. Clearly identify uncertainty and what needs external verification.",
            mode:"chat",
            history:[]
          })
        });

        if (!response.ok) throw new Error("Analyst " + role.name + " failed: HTTP " + response.status);

        const data = await response.json();
        const answer = data.response || data.answer || data.message || data.reply;

        if (!answer) throw new Error("No answer returned by " + role.name);

        results.push({role:role.name, answer});
        setAgents(prev => prev.map((a,j) =>
          j === i ? {...a,status:"COMPLETE",answer} : a
        ));
      }

      setVerdict(results[4].answer);
    } catch (err) {
      setError(err.message || "Council analysis failed.");
      setAgents(prev => prev.map(a =>
        a.status === "THINKING" ? {...a,status:"ERROR"} : a
      ));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="zc-page" style={{height:"auto",minHeight:"100vh",maxHeight:"none",overflowY:"visible",overflowX:"hidden",paddingBottom:100,boxSizing:"border-box"}}>
<style>{`
.zc-page { height:auto!important; min-height:100vh; overflow:visible!important; padding-bottom:100px!important; }
.zc-page * { min-height:0; }
.zc-page .zc-agents { overflow:visible!important; }
.zc-page .zc-agent-answer { max-height:450px; overflow-y:auto; overflow-wrap:anywhere; }
`}</style>
      <style>{`
        .zc-page{color:#eaf1ff;padding:24px;max-width:1250px;margin:auto;font-family:inherit}
        .zc-hero{position:relative;overflow:hidden;border:1px solid #293b60;border-radius:25px;padding:30px;background:radial-gradient(ellipse at 85% 15%,#263d79 0,transparent 42%),linear-gradient(135deg,#101a34,#111329 70%,#1b1740)}
        .zc-eyebrow{font-size:10px;letter-spacing:3px;color:#8ea9ff;font-weight:800}
        .zc-hero h1{font-size:clamp(28px,5vw,43px);margin:13px 0 8px;letter-spacing:-1.5px}
        .zc-hero h1 span{background:linear-gradient(90deg,#73caff,#b59aff);background-clip:text;color:transparent}
        .zc-sub{color:#a7b5d0;line-height:1.7;max-width:650px;font-size:13px}
        .zc-status{display:inline-flex;gap:9px;align-items:center;border:1px solid #345d62;background:#15363880;padding:9px 13px;border-radius:30px;color:#8ef1d2;font-size:10px;letter-spacing:1px;margin-top:14px}
        .zc-dot{width:7px;height:7px;background:#58e5bb;border-radius:50%;box-shadow:0 0 12px #58e5bb}
        .zc-section{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:27px 0 15px}
        .zc-section h2{font-size:17px;margin:0}
        .zc-muted{font-size:11px;color:#8191b1}
        .zc-agents{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px}
        .zc-agent{border:1px solid #293858;background:linear-gradient(145deg,#141f39,#11182d);border-radius:17px;padding:17px;min-width:0;transition:.25s}
        .zc-agent:hover{transform:translateY(-3px);border-color:#627fc5}
        .zc-agent-top{display:flex;align-items:center;gap:11px}
        .zc-icon{width:39px;height:39px;display:grid;place-items:center;border-radius:12px;background:#263653;font-size:21px}
        .zc-agent h3{font-size:13px;margin:0 0 5px}
        .zc-agent small{font-size:9px;color:#8c9bb8;letter-spacing:1px}
        .zc-agent p{font-size:11px;line-height:1.65;color:#aebbd3;min-height:53px;margin:15px 0}
        .zc-agent-answer{font-size:12px;line-height:1.75;color:#d2def3;white-space:pre-wrap;overflow-wrap:anywhere;border-top:1px solid #293858;padding-top:13px;max-height:240px;overflow:auto}
        .zc-input-panel{border:1px solid #314367;border-radius:20px;padding:20px;background:linear-gradient(135deg,#182541,#15182f)}
        .zc-input-panel label{display:block;font-size:12px;font-weight:700;margin-bottom:11px}
        .zc-input-panel textarea{width:100%;box-sizing:border-box;resize:vertical;min-height:105px;border:1px solid #394c70;background:#0c1428;color:white;border-radius:13px;padding:14px;font:inherit;font-size:13px;outline:none}
        .zc-input-panel textarea:focus{border-color:#82a9ff;box-shadow:0 0 0 3px #638dff20}
        .zc-run{margin-top:13px;border:0;border-radius:12px;padding:13px 20px;background:linear-gradient(100deg,#537eff,#9470e9);color:white;font-weight:800;font-size:12px;cursor:pointer}
        .zc-run:disabled{opacity:.5;cursor:wait}
        .zc-verdict{margin-top:22px;border:1px solid #3d5684;border-radius:18px;padding:20px;background:linear-gradient(140deg,#1a2948,#1a1935)}
        .zc-verdict h2{font-size:17px;margin:8px 0 13px}
        .zc-verdict p{font-size:13px;line-height:1.8;color:#d1ddf3;white-space:pre-wrap;overflow-wrap:anywhere}
        .zc-error{color:#ff9caa;font-size:12px;margin-top:12px}
        .zc-page{min-height:100vh!important;height:auto!important;max-height:none!important;overflow:visible!important;padding-bottom:100px!important}
html:has(.zc-page),body:has(.zc-page),#root:has(.zc-page){height:auto!important;min-height:100%!important;overflow-y:auto!important;overflow-x:hidden!important}
.zc-top-launcher{margin:20px 0 26px;position:relative;animation:zcSlide .65s ease both;box-shadow:0 12px 45px #0004}
.zc-top-launcher textarea{min-height:90px}
.zc-top-launcher .zc-run{min-width:240px}
.zc-old-launcher,.zc-old-launcher + .zc-input-panel{display:none!important}
.zc-agent{animation:zcSlide .55s ease both}
.zc-thinking{border-color:#86aaff!important;box-shadow:0 0 25px #638dff35;animation:zcPulse 1.2s ease-in-out infinite}
.zc-thinking .zc-icon{animation:zcRotate 2s linear infinite}
.zc-complete{border-color:#4bcda0!important;animation:zcReveal .5s ease both}
.zc-launching{animation:zcButtonPulse 1s ease-in-out infinite;cursor:wait}
.zc-verdict-enter{animation:zcVerdict .8s cubic-bezier(.2,.8,.2,1) both}
.zc-agent-answer{overflow-wrap:anywhere;max-height:450px!important;overflow-y:auto!important}
.zc-page{box-sizing:border-box}
@keyframes zcSlide{from{opacity:0;transform:translateY(15px)}to{opacity:1;transform:translateY(0)}}
@keyframes zcPulse{0%,100%{box-shadow:0 0 10px #638dff20}50%{box-shadow:0 0 28px #638dff65}}
@keyframes zcRotate{to{transform:rotate(360deg)}}
@keyframes zcReveal{from{opacity:.3;transform:scale(.97)}to{opacity:1;transform:scale(1)}}
@keyframes zcButtonPulse{50%{filter:brightness(1.4);box-shadow:0 0 25px #9470e980}}
@keyframes zcVerdict{from{opacity:0;transform:translateY(25px) scale(.98)}to{opacity:1;transform:translateY(0) scale(1)}}
@media(max-width:600px){.zc-page{padding:12px}.zc-hero{padding:21px}.zc-section{align-items:flex-start;flex-direction:column}.zc-agent p{min-height:0}}
      `}</style>

      <section className="zc-hero">
        <div className="zc-eyebrow">ZENO INTELLIGENCE SYSTEM / 09</div>
        <h1>THE <span>COUNCIL</span></h1>
        <p className="zc-sub">Five analytical perspectives. One research question. A conclusion that must survive scrutiny. Each role uses your connected local AI model with a different analytical instruction.</p>
        <div className="zc-status"><span className="zc-dot"/>{loading ? "COUNCIL IN SESSION" : "INTELLIGENCE CORE READY"}</div>
      </section>

      <form className="zc-input-panel zc-top-launcher" onSubmit={runCouncil}>
        <label>âœ¦ ASK THE ZENO COUNCIL</label>
        <textarea value={question} onChange={e=>setQuestion(e.target.value)}
          placeholder="Enter your research question, hypothesis or problem to investigate..." />
        <button className={"zc-run " + (loading ? "zc-launching" : "")}
          disabled={loading || !question.trim()} type="submit">
          {loading ? "â—Œ  COUNCIL IN SESSION..." : "âœ¦  LAUNCH COUNCIL INVESTIGATION"}
        </button>
        <span className="zc-muted">Five analytical roles â€¢ Sequential AI assessment</span>
      </form>

      <div className="zc-section">
        <h2>Analytical chambers</h2>
        <span className="zc-muted">05 SPECIALIZED ROLES</span>
      </div>

      <div className="zc-agents">
        {roles.map((r,i) => {
          const a = agents[i];
          return (
            <article className={"zc-agent " + (a?.status === "THINKING" ? "zc-thinking" : a?.status === "COMPLETE" ? "zc-complete" : "")} key={r.name}>
              <div className="zc-agent-top">
                <div className="zc-icon" style={{color:r.color}}>{r.icon}</div>
                <div><h3>{r.name}</h3><small>{a ? a.status : "STANDING BY"}</small></div>
              </div>
              <p>{r.task}</p>
              {a && a.answer && <div className="zc-agent-answer">{a.answer}</div>}
            </article>
          );
        })}
      </div>

      <div className="zc-section zc-old-launcher">
        <span className="zc-muted">LOCAL MODEL / SEQUENTIAL REVIEW</span>
      </div>

      <form className="zc-input-panel" onSubmit={runCouncil}>
        <label>Research question for the Council</label>
        <textarea value={question} onChange={e=>setQuestion(e.target.value)} placeholder="Example: Can connection frequency and traffic volume help identify unusual patterns in synthetic network data?" />
        <button className="zc-run" disabled={loading || !question.trim()} type="submit">
          {loading ? "COUNCIL ANALYZING..." : "âœ¦  CONVENE ZENO COUNCIL"}
        </button>
        {error && <div className="zc-error">{error}</div>}
      </form>

      {verdict && <section className="zc-verdict zc-verdict-enter">
        <div className="zc-eyebrow">FINAL ANALYTICAL REVIEW</div>
        <h2>â—† The Judge's assessment</h2>
        <p>{verdict}</p>
        <div className="zc-muted">AI-generated assessment, not independent scientific proof. Verify claims against real sources and reproducible experiments.</div>
      </section>}
    </div>
  );
}


function SelfImprovementDashboard({ report }) {
  const evaluation = report?.evaluation || {};
  const dimensions = evaluation.dimensions || evaluation.metrics || {};
  const weaknessData = report?.weaknesses || report?.weakness_report || report?.weakness_detection;
  const weaknesses = Array.isArray(weaknessData) ? weaknessData :
    Array.isArray(weaknessData?.weaknesses) ? weaknessData.weaknesses :
    Array.isArray(weaknessData?.items) ? weaknessData.items : [];
  const suggestionData = report?.suggestions || report?.improvement_suggestions;
  const suggestions = Array.isArray(suggestionData) ? suggestionData :
    Array.isArray(suggestionData?.suggestions) ? suggestionData.suggestions :
    Array.isArray(suggestionData?.items) ? suggestionData.items : [];

  const panel = {
    padding: 18, border: "1px solid var(--border-color, #dbe5ef)",
    borderRadius: 14, background: "var(--surface, rgba(255,255,255,.75))",
    minWidth: 0
  };
  const label = { fontSize: 12, opacity: .65, marginBottom: 8 };
  const itemText = item => typeof item === "string" ? item :
    item?.suggestion || item?.recommendation || item?.description ||
    item?.message || JSON.stringify(item);

  const cards = [
    { title: "1. Self-Evaluation", value: evaluation.score != null ? `${evaluation.score}/100` : "Awaiting report",
      detail: `Factual verification: ${evaluation.factual_verification || "Not independently verified"}` },
    { title: "2. Weakness Detection", value: `${weaknesses.length} detected`,
      detail: weaknesses.length ? weaknesses.map(itemText).join(" • ") : "No weakness details available." },
    { title: "3. Improvement Suggestions", value: `${suggestions.length} suggestions`,
      detail: suggestions.length ? suggestions.map(itemText).join(" • ") : "Suggestions appear after an answer is evaluated." },
    { title: "4. Verification", value: report?.verification_required ? "Review required" : "Pending report",
      detail: "Suggestions are not treated as verified facts automatically." },
    { title: "5. Scientific Memory", value: report?.memory_status || "Not updated",
      detail: "Only verified and approved lessons are eligible for long-term memory." }
  ];

  return (
    <div style={{ padding: 24, maxWidth: 1100, margin: "auto", height: "calc(100dvh - 170px)", minHeight: 0, overflowY: "auto", boxSizing: "border-box" }}>
      <div style={{ marginBottom: 22 }}>
        <div style={{ fontSize: 11, letterSpacing: 2, opacity: .6 }}>ZENO INTELLIGENCE MODULE</div>
        <h1>Self-Improvement Engine</h1>
        <p style={{ opacity: .7 }}>Evaluate answers, detect weaknesses, suggest improvements, verify lessons and retain approved knowledge.</p>
      </div>
      {!report && <div style={{ ...panel, marginBottom: 16 }}>
        <b>No analysis report yet</b>
        <p style={{ opacity: .7 }}>Send a message through AI Conversation. The latest report will appear here when the backend returns it.</p>
      </div>}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,280px),1fr))", gap: 14 }}>
        {cards.map(card => <section key={card.title} style={panel}>
          <div style={label}>{card.title}</div>
          <h2 style={{ fontSize: 20, margin: "4px 0 10px", overflowWrap: "anywhere" }}>{card.value}</h2>
          <p style={{ fontSize: 13, lineHeight: 1.6, opacity: .72, overflowWrap: "anywhere" }}>{card.detail}</p>
        </section>)}
      </div>
      {report && <section style={{ ...panel, marginTop: 16 }}>
        <b>Evaluation dimensions</b>
        {Object.entries(dimensions).length ? Object.entries(dimensions).map(([name, value]) =>
          <div key={name} style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "10px 0", borderBottom: "1px solid var(--border-color, #dbe5ef)" }}>
            <span>{name.replaceAll("_", " ")}</span>
            <b>{typeof value === "object" ? JSON.stringify(value) : String(value)}</b>
          </div>) : <p>No dimension breakdown was returned.</p>}
        <small style={{ opacity: .55 }}>Engine: {report.engine || "ZENO Self-Improvement"} · Version: {report.version || "—"}</small>
      </section>}
    </div>
  );
}
export default function ModuleWorkspace({ page, onBack, selfImprovementReport }) {
  const item = modules[page] || modules.memory;
  const [title, description, Icon, features] = item;

  return (
    <motion.section
      className="module-workspace future-workspace"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: .4 }}
    >
      <motion.button className="module-back" onClick={onBack} whileHover={{ x: -3 }}>
        <ArrowLeft size={16} /> Agent Home
      </motion.button>
{page === "self-improvement" ? (
  <SelfImprovementDashboard report={selfImprovementReport} />
) : page === "council" ? (
  <ZenoCouncil />
) : page === "experiment" ? (
  <ExperimentSimulator />
) : page === "memory" ? (
  <div style={{height:"calc(100dvh - 170px)",minHeight:0,overflowY:"auto",overflowX:"hidden",paddingBottom:30}}><ScientificMemory /></div>
) : page === "research" ? (
  <ResearchSearch />
) : page === "verification" ? (
        <VerificationCentre />
      ) : page === "reports" ? (
        <IntelligenceReports />
      ) : page === "quantum" ? (
  <QuantumLab />
) : (
  <>
          <div className="workspace-heading">
            <div className="workspace-icon"><Icon size={30} /></div>
            <div>
              <div className="workspace-kicker">ZENO INTELLIGENCE MODULE</div>
              <h1>{title}</h1>
              <p>{description}</p>
            </div>
          </div>

          <div className="workspace-status">
            <span className="agent-live" /> MODULE WORKSPACE
          </div>

          <div className="workspace-grid">
            {features.map((feature, index) => (
              <motion.div
                className="workspace-card future-feature"
                key={feature}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * .1 }}
                whileHover={{ y: -3 }}
              >
                <span>0{index + 1}</span>
                <b>{feature}</b>
                <small>
                  Engine connection will be added in the next development phase.
                </small>
              </motion.div>
            ))}
          </div>
        </>
      )}
    </motion.section>
  );
}






