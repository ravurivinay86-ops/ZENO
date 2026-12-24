import { apiUrl } from "./api";
import NeuralCore from "./NeuralCore";
import AgentHome from "./AgentHome";
import ModuleWorkspace from "./ModuleWorkspace";
import { useState, useRef, useEffect } from "react";
import {
  BrainCircuit, Plus, Send, Bot, User, Sparkles,
MessageSquare, Settings, Zap, Trash2, Menu, LogOut,
ImagePlus, X
} from "lucide-react";
import "./App.css";
function ZenoDashboard({ onSignOut }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [mode, setMode] = useState("chat");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activePage, setActivePage] = useState("home");
  const bottomRef = useRef(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [selfImprovementReport, setSelfImprovementReport] = useState(null);
const fileInputRef = useRef(null);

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

      setSelfImprovementReport(data.self_improvement || null);

      setMessages([
        ...updatedMessages,
        {
          role: "assistant",
          content: data.response,
          selfImprovement: data.self_improvement || null,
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
function handleImageSelect(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
        setError("Only JPG, PNG and WEBP images are supported.");
        e.target.value = "";
        return;
    }

    if (file.size > 8 * 1024 * 1024) {
        setError("Image size must be below 8 MB.");
        e.target.value = "";
        return;
    }

    const reader = new FileReader();

    reader.onload = () => {
        const dataUrl = reader.result;
        setSelectedImage({
            name: file.name,
            preview: dataUrl,
            base64: dataUrl.split(",")[1],
            mimeType: file.type
        });
        setError("");
    };

    reader.onerror = () => setError("Could not read the selected image.");
    reader.readAsDataURL(file);
    e.target.value = "";
}

async function sendImageMessage() {
    const message = input.trim() || "Describe this image.";
    if (!selectedImage || loading) return;

    const imageToSend = selectedImage;
    const previousMessages = messages;
    const updatedMessages = [
        ...previousMessages,
        { role: "user", content: message, image: imageToSend.preview }
    ];

    setMessages(updatedMessages);
    setInput("");
    setSelectedImage(null);
    setError("");
    setLoading(true);

    try {
        const response = await fetch(apiUrl("/api/chat/image"), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                message,
                image_base64: imageToSend.base64,
                mime_type: imageToSend.mimeType
            })
        });

        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.detail || "Image analysis failed.");
        }

        setSelfImprovementReport(data.self_improvement || null);

        setMessages([
            ...updatedMessages,
            {
                role: "assistant",
                content: data.response,
          selfImprovement: data.self_improvement || null,
                model: data.model,
                mode: "image"
            }
        ]);
    } catch (err) {
        setError(err.message);
    } finally {
        setLoading(false);
    }
}

async function generateImage() {
    const prompt = input.trim();
    if (!prompt || loading) return;

    const previousMessages = messages;
    const updatedMessages = [
        ...previousMessages,
        { role: "user", content: prompt }
    ];

    setMessages(updatedMessages);
    setInput("");
    setError("");
    setLoading(true);

    try {
        const response = await fetch(apiUrl("/api/generate-image"), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                prompt,
                aspect_ratio: "1:1"
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Image generation failed.");
        }

        if (!data.image_base64) {
            throw new Error("No image data received from ZENO.");
        }

        const imageUrl = `data:${data.mime_type || "image/png"};base64,${data.image_base64}`;

        setSelfImprovementReport(data.self_improvement || null);

        setMessages([
            ...updatedMessages,
            {
                role: "assistant",
                content: "Here is your generated image.",
                generatedImage: imageUrl,
                model: data.model,
                mode: "image generation"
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
          <div className="model-name"><BrainCircuit size={16}/> Qwen3 Ã‚Â· LM Studio</div>
          
          <div className="version-label">ZENO CORE Ã‚Â· V7.0</div>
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
            selfImprovementReport={selfImprovementReport}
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
              {msg.image && (
                <img src={msg.image} alt="Uploaded by user" className="chat-uploaded-image" />
              )}
              {msg.generatedImage && (
                <div className="generated-image-result">
                  <img src={msg.generatedImage} alt="Generated by ZENO" className="chat-generated-image" />
                  <a href={msg.generatedImage} download="zeno-generated-image.jpg" className="image-download-link">
                    Download Image
                  </a>
                </div>
              )}
                    {msg.model && <div className="message-meta">{msg.model} Ã‚Â· {msg.mode?.toUpperCase()} MODE</div>}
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
          <form
  className="composer"
  onSubmit={(e) => {
    if (selectedImage) {
      e.preventDefault();
      sendImageMessage();
    } else {
      sendMessage(e);
    }
  }}
>
            <input
    ref={fileInputRef}
    type="file"
    accept="image/jpeg,image/png,image/webp"
    hidden
    onChange={handleImageSelect}
/>
<textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  if (selectedImage) { sendImageMessage(); } else { sendMessage(); }
                }
              }}
              placeholder={mode === "chat" ? "Ask ZENO anything..." : "Describe the task you want ZENO to plan..."}
              rows={2}
            />
            <div className="composer-footer">
      <button
        type="button"
        className="image-upload-button"
        onClick={generateImage}
        disabled={!input.trim() || loading}
        title="Generate an image with Cloudflare FLUX"
      >
        <Sparkles size={18} />
        Generate
      </button>
      <button
        type="button"
        className="image-upload-button"
        onClick={() => fileInputRef.current?.click()}
        disabled={loading}
        title="Upload an image"
      >
        <ImagePlus size={18} />
        Image
      </button>
              <span><Sparkles size={13}/> Powered by local AI</span>
              <button type="submit" disabled={(!input.trim() && !selectedImage) || loading}>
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


export default function App() {
  const [visitorName, setVisitorName] = useState(
    () => localStorage.getItem("zeno_visitor_name") || ""
  );
  const [nameInput, setNameInput] = useState("");

  function enterZeno(event) {
    event.preventDefault();
    const cleanName = nameInput.trim().replace(/\s+/g, " ");
    if (!cleanName) return;
    localStorage.setItem("zeno_visitor_name", cleanName);
    setVisitorName(cleanName);
  }

  if (!visitorName) {
    return (
      <div className="zeno-entry">
        <div className="entry-grid">
          <section className="entry-panel">
            <div className="entry-brand">
              <div className="entry-logo"><BrainCircuit size={27}/></div>
              <div><b>ZENO</b><small>EXPERIMENTAL DISCOVERY INTELLIGENCE</small></div>
            </div>

            <div className="entry-copy">
              <div className="entry-kicker"><span/> AI SYSTEM ONLINE</div>
              <h1>THE FUTURE<br/>STARTS <span>WITH YOU.</span></h1>
              <p>Your intelligent discovery space is ready. Enter your name to initialize your ZENO experience.</p>
            </div>

            <form className="entry-form" onSubmit={enterZeno}>
              <label htmlFor="zeno-name">IDENTIFY YOURSELF</label>
              <div className="entry-input-wrap">
                <User size={19}/>
                <input
                  id="zeno-name"
                  value={nameInput}
                  onChange={e => setNameInput(e.target.value)}
                  placeholder="Enter your name"
                  maxLength={40}
                  autoComplete="name"
                  autoFocus
                />
              </div>
              <button type="submit" disabled={!nameInput.trim()}>
                INITIALIZE ZENO <span>â†’</span>
              </button>
            </form>

            <div className="entry-footer">
              <span className="entry-pulse"/> SYSTEM READY
              <span> ZENO CORE Â· V7.0</span>
            </div>
          </section>

          <section className="robot-stage" aria-label="Animated ZENO robot">
            <div className="robot-orbit orbit-one"/>
            <div className="robot-orbit orbit-two"/>
            <div className="robot-glow"/>
            <div className="robot">
              <div className="robot-aerial"><i/></div>
              <div className="robot-head">
                <div className="robot-ear left"/>
                <div className="robot-ear right"/>
                <div className="robot-face">
                  <div className="robot-eyes"><i/><i/></div>
                  <div className="robot-mouth"/>
                </div>
              </div>
              <div className="robot-neck"/>
              <div className="robot-body">
                <div className="robot-core"><BrainCircuit size={35}/></div>
                <div className="robot-chest-line"/>
                <div className="robot-body-label">Z E N O</div>
              </div>
              <div className="robot-arm left"><i/></div>
              <div className="robot-arm right"><i/></div>
              <div className="robot-base"><i/><i/></div>
            </div>
            <div className="robot-caption">
              <span className="caption-dot"/> ZENO AI COMPANION
              <small>INTELLIGENCE Â· DISCOVERY Â· INNOVATION</small>
            </div>
            <div className="robot-data data-one">NEURAL CORE <b>ONLINE</b></div>
            <div className="robot-data data-two">AI STATUS <b>READY</b></div>
          </section>
        </div>
      </div>
    );
  }

  return (
    <>
      <ZenoDashboard onSignOut={() => {}} />
      <div style={{
        position: "fixed", top: "12px", right: "14px", zIndex: 99999,
        padding: "8px 13px", borderRadius: "30px",
        background: "rgba(5,20,35,.92)", border: "1px solid rgba(0,220,255,.4)",
        color: "#dffaff", fontSize: "13px", pointerEvents: "none",
        boxShadow: "0 0 18px rgba(0,200,255,.12)"
      }}>
        Welcome, {visitorName}
      </div>
    </>
  );
}



