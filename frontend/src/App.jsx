import { apiUrl } from "./api";
import NeuralCore from "./NeuralCore";
import AgentHome from "./AgentHome";
import ModuleWorkspace from "./ModuleWorkspace";
import { useState, useRef, useEffect } from "react";
import {
  BrainCircuit, Plus, Send, Bot, User, Sparkles,
  MessageSquare, Settings, Zap, Trash2, Menu
} from "lucide-react";
import "./App.css";

export default function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [mode, setMode] = useState("chat");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activePage, setActivePage] = useState("home");
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function sendMessage(e, overrideMessage) {
    e?.preventDefault();

    const message = (overrideMessage ?? input).trim();
    if (!message || loading) return;

    const previousMessages = messages;
    const updatedMessages = [
      ...previousMessages,
      { role: "user", content: message }
    ];

    setMessages(updatedMessages);
    setInput("");
    setError("");
    setLoading(true);

    try {
      const response = await fetch(apiUrl("/api/chat"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message,
          mode,
          history: previousMessages.slice(-12)
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "ZENO could not process the request.");
      }

      setMessages([
        ...updatedMessages,
        {
          role: "assistant",
          content: data.response,
          model: data.model,
          mode: data.mode
        }
      ]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function askFromHome(value) {
    setActivePage("chat");
    sendMessage(undefined, value);
  }

  function newConversation() {
    setActivePage("chat");
    setActivePage("chat");
    setMessages([]);
    setInput("");
    setError("");
  }

  return (
    <div className="zeno-app">
      <aside className={`zeno-sidebar ${sidebarOpen ? "" : "closed"}`}>
        <div className="side-brand">
          <div className="brand-symbol"><BrainCircuit size={25}/></div>
          <div><b>ZENO</b><small>INTELLIGENCE SYSTEM</small></div>
        </div>

        <button className="new-chat" onClick={newConversation}>
          <Plus size={17}/> New conversation
        </button>

        <div className="side-section">WORKSPACE</div>
        <button className="side-nav-item" onClick={() => setActivePage("home")}>
          <Sparkles size={17}/> Agent Home
        </button>
        <button
          className={`side-nav-item ${activePage === "chat" ? "side-active" : ""}`}
          onClick={() => setActivePage("chat")}
        >
          <MessageSquare size={17}/> AI Conversation
        </button>
        <button
          className={`side-nav-item ${activePage === "neural" ? "side-active" : ""}`}
          onClick={() => setActivePage("neural")}
        >
          <BrainCircuit size={17}/> Neural Core
        </button>

        <div className="side-bottom">
          <div className="local-status"><span/> LOCAL AI CONNECTED</div>
          <div className="model-name"><BrainCircuit size={16}/> Qwen3 Â· LM Studio</div>
          <button className="settings-button"><Settings size={16}/> Settings</button>
          <div className="version-label">ZENO CORE Â· V7.0</div>
        </div>
      </aside>

     <main className={`chat-main ${activePage === "council" ? "council-page-main" : activePage === "quantum" ? "quantum-page-main" : activePage === "neural" ? "neural-page-main" : ""}`}>
        {activePage === "home" ? (
      <AgentHome
        onAsk={askFromHome}
        onSelect={(name) => setActivePage(name)}
      />
    ) : activePage === "neural" ? (
          <NeuralCore />
        ) : activePage !== "chat" ? (
          <ModuleWorkspace
            page={activePage}
            onBack={() => setActivePage("home")}
          />
        ) : (
          <>
        <header className="chat-header">
          <div className="header-left">
            <button className="icon-button menu-button" onClick={() => setSidebarOpen(!sidebarOpen)}><Menu size={19}/></button>
            <div><b>Intelligent Assistant</b><small>Experimental Discovery Intelligence</small></div>
          </div>
          <div className="header-right"><span className="online-dot"/> SYSTEM ONLINE</div>
        </header>

        <div className="mode-bar">
          <button className={mode === "chat" ? "mode-active" : ""} onClick={() => setMode("chat")}>
            <MessageSquare size={15}/> Chat
          </button>
          <button className={mode === "task" ? "mode-active" : ""} onClick={() => setMode("task")}>
            <Zap size={15}/> Agent
          </button>
          <span>{mode === "chat" ? "Ask questions and explore ideas" : "Describe a task and get an execution plan"}</span>
        </div>

        <section className="conversation">
          {messages.length === 0 ? (
            <div className="welcome-screen">
              <div className="welcome-icon"><BrainCircuit size={37}/><span/></div>
              <div className="welcome-eyebrow"><Sparkles size={13}/> YOUR INTELLIGENT ASSISTANT</div>
              <h1>Think beyond<br/><span>the ordinary.</span></h1>
              <p>I'm ZENO. Ask me questions, explore ideas, solve problems or give me a task to plan.</p>

              <div className="suggestions">
                <button onClick={() => setInput("Explain quantum computing in simple terms.")}>
                  <BrainCircuit/><span><b>Understand concepts</b><small>Explain difficult topics clearly</small></span>
                </button>
                <button onClick={() => {setMode("task");setInput("Create a step-by-step plan to build an intelligent Python AI assistant.")}}>
                  <Zap/><span><b>Plan a project</b><small>Break a goal into actionable steps</small></span>
                </button>
                <button onClick={() => {setMode("task");setInput("Help me investigate a scientific question using safe experiments.")}}>
                  <Sparkles/><span><b>Investigate an idea</b><small>Explore hypotheses and experiments</small></span>
                </button>
              </div>
            </div>
          ) : (
            <div className="message-list">
              {messages.map((msg, index) => (
                <div className={`message-row ${msg.role}`} key={index}>
                  <div className={`message-avatar ${msg.role}`}>
                    {msg.role === "assistant" ? <BrainCircuit size={19}/> : <User size={18}/>}
                  </div>
                  <div className="message-content">
                    <div className="message-author">{msg.role === "assistant" ? "ZENO" : "YOU"}</div>
                    <div className="message-text">{msg.content}</div>
                    {msg.model && <div className="message-meta">{msg.model} Â· {msg.mode?.toUpperCase()} MODE</div>}
                  </div>
                </div>
              ))}
              {loading && <div className="message-row assistant">
                <div className="message-avatar assistant"><BrainCircuit size={19}/></div>
                <div className="message-content"><div className="message-author">ZENO</div><div className="thinking"><span/><span/><span/> Thinking...</div></div>
              </div>}
              <div ref={bottomRef}/>
            </div>
          )}
        </section>

        <div className="composer-area">
          {error && <div className="error-message">{error}</div>}
          <form className="composer" onSubmit={sendMessage}>
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
              placeholder={mode === "chat" ? "Ask ZENO anything..." : "Describe the task you want ZENO to plan..."}
              rows={2}
            />
            <div className="composer-footer">
              <span><Sparkles size={13}/> Powered by local AI</span>
              <button type="submit" disabled={!input.trim() || loading}>
                <Send size={16}/> Send
              </button>
            </div>
          </form>
          <div className="disclaimer">ZENO can make mistakes. Verify important information. Task mode currently creates plans; it does not automatically execute them.</div>
        </div>
          </>
        )}
      </main>
    </div>
  );
}




