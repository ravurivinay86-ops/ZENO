import { useState } from "react";
import { motion } from "framer-motion";
import { BrainCircuit, Eye, EyeOff, Mail, Lock, ArrowRight, Sparkles } from "lucide-react";
import { supabase } from "./supabase";
import "./AuthScreen.css";

export default function AuthScreen() {
  const [signup, setSignup] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function submit(e) {
    e.preventDefault();
    setError("");
    setNotice("");

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    setLoading(true);
    try {
      if (signup) {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo: window.location.origin }
        });
        if (error) throw error;

        if (data.session) {
          setNotice("Account created. Opening ZENO...");
        } else {
          setNotice("Account created. Check your email to verify your account, then sign in.");
          setSignup(false);
          setPassword("");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password
        });
        if (error) throw error;
      }
    } catch (err) {
      setError(err.message || "Authentication failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-screen">
      <div className="auth-grid"/>
      <div className="auth-orb auth-orb-one"/>
      <div className="auth-orb auth-orb-two"/>

      <motion.div
        className="auth-card"
        initial={{ opacity: 0, y: 28, scale: .97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: .65 }}
      >
        <motion.div
          className="auth-logo"
          animate={{ boxShadow: ["0 0 20px #159bd544", "0 0 48px #159bd588", "0 0 20px #159bd544"] }}
          transition={{ duration: 3, repeat: Infinity }}
        >
          <BrainCircuit size={38}/>
        </motion.div>

        <div className="auth-eyebrow"><Sparkles size={13}/> EXPERIMENTAL DISCOVERY INTELLIGENCE</div>
        <h1>Welcome to <span>ZENO</span></h1>
        <p className="auth-subtitle">
          {signup ? "Create your account and enter the intelligence system." : "Your intelligence workspace starts here."}
        </p>

        <div className="auth-tabs">
          <button className={!signup ? "active" : ""} onClick={() => {setSignup(false);setError("");setNotice("");}}>Sign in</button>
          <button className={signup ? "active" : ""} onClick={() => {setSignup(true);setError("");setNotice("");}}>Create account</button>
        </div>

        <form onSubmit={submit}>
          <label>Email address</label>
          <div className="auth-input-wrap">
            <Mail size={17}/>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required autoComplete="email"/>
          </div>

          <label>Password</label>
          <div className="auth-input-wrap">
            <Lock size={17}/>
            <input type={showPassword ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 8 characters" required minLength={8} autoComplete={signup ? "new-password" : "current-password"}/>
            <button type="button" className="auth-eye" onClick={() => setShowPassword(!showPassword)} aria-label="Toggle password visibility">
              {showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}
            </button>
          </div>

          {error && <div className="auth-error">{error}</div>}
          {notice && <div className="auth-notice">{notice}</div>}

          <button className="auth-submit" type="submit" disabled={loading}>
            {loading ? "Please wait..." : signup ? "Create ZENO account" : "Enter ZENO"}
            {!loading && <ArrowRight size={17}/>}
          </button>
        </form>

        <div className="auth-security"><Lock size={12}/> SECURE AUTHENTICATION POWERED BY SUPABASE</div>
      </motion.div>

      <div className="auth-footer">ZENO CORE V7.0 <span>•</span> EXPLORE BEYOND LIMITS</div>
    </main>
  );
}
