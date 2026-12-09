import { useState } from "react";
import { motion } from "framer-motion";
import {
  BrainCircuit, FlaskConical, Database, Atom, Search,
  ShieldCheck, Microscope, FileText, MessageSquare,
  ArrowUpRight, Sparkles, Activity, Zap
} from "lucide-react";

const modules = [
  ["chat", "AI Conversation", "Ask questions and explore ideas", MessageSquare, "CORE"],
  ["neural", "Neural Core", "Structured reasoning and analysis", BrainCircuit, "CORE"],
  ["memory", "Scientific Memory", "Recall previous investigations", Database, "MEMORY"],
  ["experiment", "Experiment Simulator", "Plan computational experiments", Microscope, "RESEARCH"],
  ["quantum", "Quantum Lab", "Explore quantum computing concepts", Atom, "QUANTUM"],
  ["research", "Research Search", "Organize research and references", Search, "RESEARCH"],
  ["verification", "Verification Centre", "Evaluate evidence and uncertainty", ShieldCheck, "ANALYSIS"],
  ["reports", "Intelligence Reports", "Create structured research reports", FileText, "REPORTS"],
  ["council", "ZENO COUNCIL", "Five analytical roles challenge one conclusion", BrainCircuit, "INTELLIGENCE"]
];
export default function AgentHome({ onSelect, onAsk }) {
  const [question,setQuestion] = useState("");

  function submit(e) {
    e.preventDefault();
    if(question.trim()) onAsk(question.trim());
  }

  return (
    <motion.div className="classic-dashboard"
      initial={{opacity:0,y:12}} animate={{opacity:1,y:0}}
      transition={{duration:.35}}>

      <div className="classic-topline">
        <div>
          <span className="classic-eyebrow">YOUR WORKSPACE</span>
          <h1>Welcome to <span>ZENO</span></h1>
          <p>Your personal research and intelligence environment.</p>
        </div>
        <div className="classic-online"><i/> LOCAL SYSTEM</div>
      </div>

      <section className="classic-hero">
        <div className="classic-hero-copy">
          <span className="classic-eyebrow"><Sparkles size={13}/> INTELLIGENCE ASSISTANT</span>
          <h2>What would you like<br/>to <span>discover today?</span></h2>
          <p>Ask a question, investigate an idea or start a research task with ZENO.</p>
          <form className="classic-prompt" onSubmit={submit}>
            <input value={question} onChange={e=>setQuestion(e.target.value)}
              placeholder="Ask ZENO anything..."/>
            <button type="submit"><Zap size={16}/> Ask ZENO</button>
          </form>
          <div className="classic-suggestions">
            <button onClick={()=>onAsk("Explain how artificial intelligence works.")}>Explain a concept</button>
            <button onClick={()=>onAsk("Help me plan a Python AI project.")}>Plan a project</button>
            <button onClick={()=>onAsk("Help me investigate a research question.")}>Explore research</button>
          </div>
        </div>
        <div className="classic-hero-mark">
          <div className="classic-mark-ring"><BrainCircuit size={58}/></div>
          <b>ZENO</b>
          <small>INTELLIGENCE CORE</small>
        </div>
      </section>

      <div className="classic-section-title">
        <div><span className="classic-eyebrow">EXPLORE</span><h2>Intelligence modules</h2></div>
        <span>09 WORKSPACES</span>
      </div>

      <div className="classic-module-grid">
        {modules.map(([id,name,detail,Icon,tag],i)=>(
          <motion.button key={id} className="classic-module"
            onClick={()=>onSelect(id)}
            whileHover={{y:-3}} whileTap={{scale:.985}}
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

      <section className="classic-bottom">
        <div><Activity size={18}/><span><b>Local AI environment</b><small>Designed for your LM Studio runtime</small></span></div>
        <div><BrainCircuit size={18}/><span><b>Qwen3 model</b><small>Existing chat integration retained</small></span></div>
        <div><ShieldCheck size={18}/><span><b>Research workflow</b><small>Review results before relying on them</small></span></div>
      </section>
      <footer className="classic-footer">ZENO · THINK. DISCOVER. UNDERSTAND.</footer>
    </motion.div>
  );
}


