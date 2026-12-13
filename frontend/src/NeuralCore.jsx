import { apiUrl } from "./api";
import { useState, useRef } from "react";
import {
  BrainCircuit, Send, LoaderCircle, FlaskConical,
  Atom, Search, ShieldCheck, Sparkles, CheckCircle2,
  CircleDot, AlertCircle, ImagePlus, Upload, X
} from "lucide-react";
import "./App.css";

const suggestions = [
  { name:"Scientific Discovery", icon:FlaskConical, text:"Investigate a scientific question and develop testable hypotheses." },
  { name:"Quantum Computing", icon:Atom, text:"Explain a quantum computing problem and explore possible approaches." },
  { name:"Research Analysis", icon:Search, text:"Analyze a research topic, its evidence, assumptions and limitations." },
  { name:"Security Intelligence", icon:ShieldCheck, text:"Investigate a cybersecurity problem and identify possible risks." }
];

const stages = [
  "Understanding your objective",
  "Classifying the research task",
  "Selecting intelligence modules",
  "Processing with local AI",
  "Structuring the analysis"
];

export default function NeuralCore() {
  const [objective,setObjective] = useState("");
  const [result,setResult] = useState(null);
  const [loading,setLoading] = useState(false);
  const [error,setError] = useState("");
  const [stage,setStage] = useState(0);
  const [selected,setSelected] = useState("");
  const imageRef = useRef(null);
  const [imagePreview,setImagePreview] = useState("");
  const [imageAnalysis,setImageAnalysis] = useState("");
  const [imageBusy,setImageBusy] = useState(false);

  async function analyzeImage() {
    if (!imagePreview || imageBusy) return;
    setImageBusy(true);
    setError("");
    try {
      const response = await fetch(apiUrl("/api/chat/image"), {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
          message: "Describe and analyze this image. Explain visible details and uncertainty.",
          image_base64: imagePreview.split(",")[1],
          mime_type: imagePreview.split(";")[0].split(":")[1]
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Image analysis failed.");
      setImageAnalysis(data.response || "Analysis completed.");
    } catch (err) {
      setError(err.message || "Image analysis failed.");
    } finally {
      setImageBusy(false);
    }
  }

  function chooseImage(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!["image/jpeg","image/png","image/webp"].includes(file.type)) {
      setError("Choose JPG, PNG or WEBP.");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setError("Image must be below 8 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setImagePreview(String(reader.result));
      setImageAnalysis("");
      setError("");
    };
    reader.readAsDataURL(file);
  }


  async function analyze() {
    if (!objective.trim() || loading) return;
    setLoading(true);
    setError("");
    setResult(null);
    setStage(0);

    let current = 0;
    const timer = setInterval(() => {
      current = (current + 1) % stages.length;
      setStage(current);
    }, 1100);

    try {
      const response = await fetch(apiUrl("/api/neural/think"), {
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({objective})
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Backend request failed.");
      setResult(data);
      setStage(stages.length - 1);
    } catch(err) {
      setError(err.message || "Could not connect to ZENO backend.");
    } finally {
      clearInterval(timer);
      setLoading(false);
    }
  }


  return (
    <main className="neural-page">
      <div className="neural-topline">
        <div className="zeno-neural-brand">
          <div className="zeno-neural-logo">
            <svg viewBox="0 0 48 48" fill="none">
              <path d="M10 12H38L12 36H38" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/>
              <circle cx="38" cy="12" r="3" fill="#55D9FF"/>
              <circle cx="12" cy="36" r="3" fill="#55D9FF"/>
            </svg>
          </div>
          <div>
            <span>ZENO</span>
            <small>INTELLIGENCE SYSTEM</small>
          </div>
        </div>
        <div className="neural-live-label"><span/> LOCAL AI WORKSPACE</div>
      </div>

      <section className="neural-hero">
        <div className="neural-orb"><BrainCircuit size={34}/></div>
        <div className="neural-eyebrow">CORE INTELLIGENCE / 01</div>
        <h1>Neural Intelligence <span>Core</span></h1>
        <p>Turn questions into structured thinking, intelligent routing and actionable analysis.</p>
      </section>

      <section className="neural-composer">
        <div className="neural-section-heading">
          <div>
            <span className="neural-eyebrow">START AN INVESTIGATION</span>
            <h2>What should ZENO understand?</h2>
          </div>
          <span className="neural-step">01 / INPUT</span>
        </div>

        <div className="neural-suggestions">
          {suggestions.map((item) => {
            const Icon = item.icon;
            return (
              <button
                type="button"
                key={item.name}
                className={selected === item.name ? "neural-choice selected" : "neural-choice"}
                onClick={() => {
                  setSelected(item.name);
                  setObjective(item.text);
                  setResult(null);
                }}
                disabled={loading}
              >
                <Icon size={17}/>
                <span>{item.name}</span>
                <span className="neural-choice-check">✓</span>
              </button>
            );
          })}
        </div>

        <label className="neural-input-label" htmlFor="neural-objective">YOUR OBJECTIVE</label>
        <div style={{display:"flex",alignItems:"stretch",gap:"10px"}}>
          <textarea
            id="neural-objective"
            value={objective}
            onChange={(e) => {
              setObjective(e.target.value);
              setSelected("");
            }}
            placeholder="Describe a question, problem or idea for ZENO to investigate..."
            disabled={loading}
            style={{flex:1,minWidth:0}}
          />
          <input ref={imageRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={chooseImage}/>
          <button type="button" title="Upload image" aria-label="Upload image"
            onClick={() => imageRef.current?.click()}
            style={{minWidth:"48px",borderRadius:"12px",border:"1px solid rgba(85,217,255,.35)",background:"rgba(85,217,255,.08)",color:"inherit",display:"grid",placeItems:"center",cursor:"pointer"}}>
            <ImagePlus size={21}/>
          </button>
        </div>
        {imagePreview && <div className="neural-image-preview" style={{marginTop:"12px"}}>
          <img src={imagePreview} alt="Selected image" style={{maxWidth:"180px",maxHeight:"150px",objectFit:"contain",borderRadius:"10px"}}/>
          <button type="button" className="neural-image-analyze-btn" onClick={analyzeImage} disabled={imageBusy}>
            {imageBusy ? <LoaderCircle className="spin"/> : <Sparkles/>}
            {imageBusy ? "Analyzing..." : "Analyze image"}
          </button>
          <button type="button" className="neural-image-remove-btn" onClick={() => {setImagePreview("");setImageAnalysis("");setError("");}}>
            <X size={16}/> Remove
          </button>
        </div>}
        {imageAnalysis && <article className="neural-image-result">
          <h3>ZENO Image Analysis</h3>
          <p>{imageAnalysis}</p>
          <button type="button" onClick={() => {
            setObjective("Investigate these image findings: " + imageAnalysis);
            setSelected("");
          }}>Use findings in Neural Core</button>
        </article>}
        <div className="neural-compose-footer">
          <span>{objective.length} characters</span>
          <button className="neural-analyze-btn" onClick={analyze} disabled={loading || !objective.trim()}>
            {loading ? <LoaderCircle className="spin" size={17}/> : <Send size={17}/>}
            {loading ? "Processing objective" : "Analyze objective"}
          </button>
        </div>
      </section>

      {loading && (
        <section className="neural-process">
          <div className="neural-process-head">
            <Sparkles size={19}/>
            <div><b>ZENO is thinking</b><small>Connected to your local intelligence backend</small></div>
            <span className="neural-processing-tag">PROCESSING</span>
          </div>
          <div className="neural-progress-track"><span/></div>
          <div className="neural-stage-list">
            {stages.map((item,i) => (
              <div className={i < stage ? "neural-stage done" : i === stage ? "neural-stage active" : "neural-stage"} key={item}>
                {i < stage ? <CheckCircle2 size={17}/> : i === stage ? <LoaderCircle size={17} className="spin"/> : <CircleDot size={17}/>}
                {item}
                {i === stage && <small>IN PROGRESS</small>}
              </div>
            ))}
          </div>
        </section>
      )}

      {error && <div className="neural-error"><AlertCircle size={18}/>{error}</div>}

      {result && (
        <section className="neural-result">
          <div className="neural-result-heading">
            <div><span className="neural-eyebrow">ANALYSIS COMPLETE</span><h2>Intelligence Report</h2></div>
            <span className="neural-success"><CheckCircle2 size={15}/> RESPONSE RECEIVED</span>
          </div>

          <div className="neural-summary-grid">
            <article><small>TASK TYPE</small><b>{result.task_type || "Not specified"}</b></article>
            <article><small>EXECUTION</small><b>{result.module_execution || "Not specified"}</b></article>
            <article><small>EVIDENCE STATUS</small><b>{result.evidence_status || "Not specified"}</b></article>
          </div>

          <article className="neural-module-box">
            <h3><BrainCircuit size={18}/> Selected intelligence modules</h3>
            <div className="neural-module-tags">
              {(result.selected_modules || []).map((item,i)=><span key={i}>{item}</span>)}
              {!result.selected_modules?.length && <small>No modules returned.</small>}
            </div>
          </article>

          <div className="neural-analysis-grid">
            {Object.entries(result.analysis || {}).map(([key,value]) => (
              <article className="neural-analysis-card" key={key}>
                <h3>{key.replaceAll("_"," ")}</h3>
                {Array.isArray(value) ? (
                  value.length ? <ul>{value.map((item,i)=><li key={i}>{String(item)}</li>)}</ul> : <p>None identified.</p>
                ) : <p>{String(value ?? "Not provided")}</p>}
              </article>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
