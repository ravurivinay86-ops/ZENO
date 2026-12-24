
import { useState, useRef } from "react";
import { motion } from "framer-motion";
import {
  BrainCircuit, Database, Atom, Search, ShieldCheck,
  Microscope, FileText, MessageSquare, ArrowUpRight,
  Sparkles, Activity, Zap, ImagePlus, Upload, Download,
  LoaderCircle, WandSparkles, X
} from "lucide-react";
import { apiUrl } from "./api";

const modules = [
  ["chat","AI Conversation","Ask questions and explore ideas",MessageSquare,"CORE"],
  ["neural","Neural Core","Structured reasoning and analysis",BrainCircuit,"CORE"],
  ["memory","Scientific Memory","Recall previous investigations",Database,"MEMORY"],
  ["experiment","Experiment Simulator","Plan computational experiments",Microscope,"RESEARCH"],
  ["quantum","Quantum Lab","Explore quantum computing concepts",Atom,"QUANTUM"],
  ["research","Research Search","Organize research and references",Search,"RESEARCH"],
  ["verification","Verification Centre","Evaluate evidence and uncertainty",ShieldCheck,"ANALYSIS"],
  ["reports","Intelligence Reports","Create structured research reports",FileText,"REPORTS"],
  ["council","ZENO COUNCIL","Five analytical roles challenge one conclusion",BrainCircuit,"INTELLIGENCE"],
  ["self-improvement","Self-Improvement Engine","Evaluate answers and track verified improvements",BrainCircuit,"INTELLIGENCE"]
];

export default function AgentHome({ onSelect, onAsk }) {
  const [question,setQuestion] = useState("");
  const [imagePrompt,setImagePrompt] = useState("");
  const [generated,setGenerated] = useState("");
  const [uploaded,setUploaded] = useState("");
  const [analysis,setAnalysis] = useState("");
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  const fileRef = useRef(null);

  function submit(e) {
    e.preventDefault();
    if(question.trim()) onAsk(question.trim());
  }

  async function generateImage() {
    if (!imagePrompt.trim() || busy) return;
    setBusy(true);
    setError("");
    setGenerated("");
    try {
      const response = await fetch(apiUrl("/api/generate-image"), {
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({prompt:imagePrompt.trim(),aspect_ratio:"1:1"})
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Image generation failed.");
      if (!data.image_base64) throw new Error("No image data returned.");
      setGenerated(`data:${data.mime_type || "image/png"};base64,${data.image_base64}`);
    } catch(e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function uploadImage(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";
    if (!["image/jpeg","image/png","image/webp"].includes(file.type)) {
      setError("Choose a JPG, PNG or WEBP image.");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setError("Image must be below 8 MB.");
      return;
    }
    setBusy(true);
    setError("");
    setAnalysis("");
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result;
      setUploaded(dataUrl);
      try {
        const response = await fetch(apiUrl("/api/chat/image"), {
          method:"POST",
          headers:{"Content-Type":"application/json"},
          body:JSON.stringify({
            message:"Describe and analyze this uploaded image.",
            image_base64:dataUrl.split(",")[1],
            mime_type:file.type
          })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.detail || "Image analysis failed.");
        setAnalysis(data.response || "Analysis completed.");
      } catch(err) {
        setError(err.message);
      } finally {
        setBusy(false);
      }
    };
    reader.onerror = () => {
      setError("Could not read this image.");
      setBusy(false);
    };
    reader.readAsDataURL(file);
  }

  return (
    <motion.div className="classic-dashboard zeno-dashboard-v2"
      initial={{opacity:0,y:12}} animate={{opacity:1,y:0}}
      transition={{duration:.35}}>

      <header className="zd-top">
        <div className="zd-brand">
          <div className="zd-logo"><BrainCircuit size={29}/></div>
          <div><b>ZENO</b><small>INTELLIGENCE SYSTEM ? V7.0</small></div>
        </div>
        <div className="zd-status"><i/> SYSTEM ONLINE</div>
      </header>

      <section className="zd-hero">
        <div className="zd-hero-copy">
          <span className="zd-kicker"><Sparkles size={14}/> EXPERIMENTAL DISCOVERY INTELLIGENCE</span>
          <h1>Think beyond.<br/><span>Discover what's possible.</span></h1>
          <p>Your intelligent workspace for research, reasoning, scientific exploration and creative generation.</p>
          <form className="zd-search" onSubmit={submit}>
            <input value={question} onChange={e=>setQuestion(e.target.value)}
              placeholder="Ask ZENO anything..."/>
            <button type="submit" disabled={!question.trim()}><Zap size={17}/> Ask ZENO</button>
          </form>
          <div className="zd-quick">
            <button onClick={()=>onAsk("Explain how artificial intelligence works.")}>Explore AI</button>
            <button onClick={()=>onAsk("Help me plan a Python AI project.")}>Plan a project</button>
            <button onClick={()=>onSelect("neural")}>Open Neural Core</button>
          </div>
        </div>
        <div className="zd-orb-area">
          <div className="zd-orbit zd-orbit-one"/>
          <div className="zd-orbit zd-orbit-two"/>
          <div className="zd-orb"><BrainCircuit size={66}/></div>
          <span className="zd-orb-caption">NEURAL INTELLIGENCE</span>
        </div>
      </section>

      <section className="zd-studio">
        <div className="zd-section-heading">
          <div><span className="zd-kicker">CREATIVE INTELLIGENCE</span><h2>Image Studio</h2></div>
          <span className="zd-chip">CLOUDFLARE ? FLUX</span>
        </div>
        <div className="zd-studio-grid">
          <div className="zd-tool-card">
            <div className="zd-tool-icon"><WandSparkles size={21}/></div>
            <h3>Generate Image</h3>
            <p>Turn your imagination into an image with ZENO.</p>
            <textarea value={imagePrompt} onChange={e=>setImagePrompt(e.target.value)}
              placeholder="Describe the image you want to create..."/>
            <button className="zd-primary" onClick={generateImage}
              disabled={busy || !imagePrompt.trim()}>
              {busy ? <LoaderCircle className="zd-spin"/> : <Sparkles size={17}/>}
              {busy ? "Processing..." : "Generate Image"}
            </button>
            {generated && <div className="zd-image-result">
              <img src={generated} alt="Generated by ZENO"/>
              <a href={generated} download="zeno-image.png"><Download size={16}/> Download image</a>
            </div>}
          </div>
          <div className="zd-tool-card">
            <div className="zd-tool-icon"><ImagePlus size={21}/></div>
            <h3>Upload & Analyze</h3>
            <p>Upload an image and ask ZENO to understand its contents.</p>
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp"
              hidden onChange={uploadImage}/>
            <button className="zd-upload" onClick={()=>fileRef.current?.click()} disabled={busy}>
              <Upload size={18}/> Choose Image
            </button>
            {uploaded && <div className="zd-image-result">
              <img src={uploaded} alt="Uploaded for analysis"/>
            </div>}
            {analysis && <div className="zd-analysis"><b>ZENO ANALYSIS</b><p>{analysis}</p></div>}
          </div>
        </div>
        {error && <div className="zd-error">{error}</div>}
      </section>

      <section className="zd-modules">
        <div className="zd-section-heading">
          <div><span className="zd-kicker">YOUR INTELLIGENCE ENVIRONMENT</span><h2>Explore Workspaces</h2></div>
          <span className="zd-chip">10 MODULES</span>
        </div>
        <div className="classic-module-grid zd-module-grid">
          {modules.map(([id,name,detail,Icon,tag],i)=>(
            <motion.button key={id} className="classic-module zd-module"
              onClick={()=>onSelect(id)}
              whileHover={{y:-4}} whileTap={{scale:.985}}
              initial={{opacity:0,y:8}} animate={{opacity:1,y:0}}
              transition={{delay:i*.035}}>
              <div className="classic-module-head">
                <span className="classic-module-icon"><Icon size={21}/></span>
                <ArrowUpRight size={17}/>
              </div>
              <small className="classic-tag">{tag}</small>
              <b>{name}</b>
              <p>{detail}</p>
            </motion.button>
          ))}
        </div>
      </section>

      <section className="zd-footer-stats">
        <div><Activity size={19}/><span><b>System status</b><small>Connected workspace</small></span></div>
        <div><BrainCircuit size={19}/><span><b>Neural intelligence</b><small>Local AI integration</small></span></div>
        <div><ShieldCheck size={19}/><span><b>Evidence first</b><small>Verify important results</small></span></div>
      </section>
      <footer className="classic-footer">ZENO ? THINK. DISCOVER. UNDERSTAND.</footer>
    </motion.div>
  );
}




