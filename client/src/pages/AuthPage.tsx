import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";

export default function AuthPage() {
  const { user, loginMutation, registerMutation } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<"login" | "register">("login");
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) navigate("/chat", { replace: true });
  }, [user]);

  const mutation = tab === "login" ? loginMutation : registerMutation;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      if (tab === "login") {
        await mutation.mutateAsync({ email: form.email, password: form.password } as any);
      } else {
        await mutation.mutateAsync({ username: form.username, email: form.email, password: form.password } as any);
      }
      navigate("/chat");
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    }
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", background: "var(--bg)" }}>
      {/* Left — Form */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", padding: "60px 40px", minWidth: 0 }}>
        <div style={{ width: "100%", maxWidth: 400 }}>
          <Link to="/" style={{ display: "inline-flex", alignItems: "center", gap: 8, marginBottom: 48, color: "var(--text3)", fontSize: 14, fontWeight: 500 }}>
            ← Back to home
          </Link>

          <div style={{ marginBottom: 32 }}>
            <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: "-0.5px", marginBottom: 6, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
              {tab === "login" ? "Welcome back" : "Create account"}
            </h1>
            <p style={{ fontSize: 14, color: "var(--text2)" }}>
              {tab === "login" ? "Sign in to your StudioAI account" : "Start chatting with AI TV professionals"}
            </p>
          </div>

          {/* Tabs */}
          <div style={{ display: "flex", background: "var(--bg3)", borderRadius: 10, padding: 4, marginBottom: 28, border: "1px solid var(--border)" }}>
            {(["login", "register"] as const).map((t) => (
              <button key={t} onClick={() => { setTab(t); setError(""); }}
                style={{ flex: 1, padding: "9px 16px", borderRadius: 8, fontSize: 14, fontWeight: 600, transition: "all 0.2s", background: tab === t ? "var(--bg4)" : "transparent", color: tab === t ? "var(--text)" : "var(--text3)", border: tab === t ? "1px solid var(--border2)" : "1px solid transparent" }}>
                {t === "login" ? "Log In" : "Sign Up"}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {tab === "register" && (
              <div>
                <label style={{ display: "block", fontSize: 13, fontWeight: 500, color: "var(--text2)", marginBottom: 6 }}>Username</label>
                <input value={form.username} onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
                  placeholder="johndoe" required
                  style={{ width: "100%", background: "var(--bg3)", border: "1px solid var(--border2)", borderRadius: 10, padding: "11px 14px", fontSize: 15, color: "var(--text)", outline: "none", transition: "border-color 0.2s" }}
                  onFocus={e => (e.target.style.borderColor = "var(--primary)")}
                  onBlur={e => (e.target.style.borderColor = "var(--border2)")} />
              </div>
            )}
            <div>
              <label style={{ display: "block", fontSize: 13, fontWeight: 500, color: "var(--text2)", marginBottom: 6 }}>Email</label>
              <input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                placeholder="you@example.com" required
                style={{ width: "100%", background: "var(--bg3)", border: "1px solid var(--border2)", borderRadius: 10, padding: "11px 14px", fontSize: 15, color: "var(--text)", outline: "none", transition: "border-color 0.2s" }}
                onFocus={e => (e.target.style.borderColor = "var(--primary)")}
                onBlur={e => (e.target.style.borderColor = "var(--border2)")} />
            </div>
            <div>
              <label style={{ display: "block", fontSize: 13, fontWeight: 500, color: "var(--text2)", marginBottom: 6 }}>Password</label>
              <input type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                placeholder="••••••••" required minLength={6}
                style={{ width: "100%", background: "var(--bg3)", border: "1px solid var(--border2)", borderRadius: 10, padding: "11px 14px", fontSize: 15, color: "var(--text)", outline: "none", transition: "border-color 0.2s" }}
                onFocus={e => (e.target.style.borderColor = "var(--primary)")}
                onBlur={e => (e.target.style.borderColor = "var(--border2)")} />
            </div>

            {error && (
              <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 8, padding: "10px 14px", fontSize: 13, color: "#fca5a5" }}>
                {error}
              </div>
            )}

            <button type="submit" className="btn-primary" disabled={mutation.isPending}
              style={{ marginTop: 4, padding: "13px", fontSize: 15, borderRadius: 10, boxShadow: "0 4px 24px var(--primary-glow)" }}>
              {mutation.isPending ? "Please wait..." : tab === "login" ? "Sign In" : "Create Account"}
            </button>
          </form>

          <p style={{ textAlign: "center", marginTop: 24, fontSize: 13, color: "var(--text3)" }}>
            {tab === "login" ? "Don't have an account? " : "Already have an account? "}
            <button onClick={() => { setTab(tab === "login" ? "register" : "login"); setError(""); }}
              style={{ color: "var(--primary)", fontWeight: 600, background: "none", border: "none", cursor: "pointer", fontSize: 13 }}>
              {tab === "login" ? "Sign up free" : "Log in"}
            </button>
          </p>
        </div>
      </div>

      {/* Right — Hero panel */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", padding: 60, background: "var(--bg2)", borderLeft: "1px solid var(--border)", position: "relative", overflow: "hidden" }}>
        <div className="orb" style={{ width: 400, height: 400, background: "rgba(124,92,252,0.12)", top: "-20%", right: "-20%" }} />
        <div className="orb" style={{ width: 300, height: 300, background: "rgba(34,211,238,0.08)", bottom: "-10%", left: "-10%" }} />
        <div style={{ position: "relative", zIndex: 1, textAlign: "center", maxWidth: 380 }}>
          <div style={{ fontSize: 64, marginBottom: 24 }}>🎬</div>
          <h2 style={{ fontSize: 32, fontWeight: 800, marginBottom: 16, letterSpacing: "-0.5px", fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
            Your <span className="gradient-text">AI Studio Crew</span> is waiting
          </h2>
          <p style={{ fontSize: 15, color: "var(--text2)", lineHeight: 1.7, marginBottom: 32 }}>
            Talk to 7 AI-powered TV professionals who know their craft inside out. Ask anything — from shot composition to script writing.
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {["🎬 Director — Alex Chen", "📷 Camera Op — Jamie Rivera", "🎙️ Anchor — Morgan Taylor", "📋 Producer — Sam Williams"].map((item) => (
              <div key={item} style={{ display: "flex", alignItems: "center", gap: 10, background: "var(--bg3)", border: "1px solid var(--border)", borderRadius: 10, padding: "10px 14px", fontSize: 14, color: "var(--text2)", textAlign: "left" }}>
                {item}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
