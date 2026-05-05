import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";

export default function AuthPage() {
  const { user, loginMutation, registerMutation } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) navigate("/chat", { replace: true });
  }, [user, navigate]);

  const isPending = loginMutation.isPending || registerMutation.isPending;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      if (tab === "login") {
        await loginMutation.mutateAsync({ email, password });
      } else {
        if (!username.trim()) { setError("Username is required"); return; }
        if (password.length < 6) { setError("Password must be at least 6 characters"); return; }
        await registerMutation.mutateAsync({ username: username.trim(), email, password });
      }
      navigate("/chat", { replace: true });
    } catch (err: any) {
      setError(err.message || "Something went wrong. Please try again.");
    }
  };

  const inputStyle: React.CSSProperties = {
    width: "100%",
    background: "var(--bg3)",
    border: "1.5px solid var(--border2)",
    borderRadius: 10,
    padding: "12px 14px",
    fontSize: 15,
    color: "var(--text)",
    outline: "none",
    transition: "border-color 0.2s",
    boxSizing: "border-box",
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", background: "var(--bg)" }}>
      {/* Left — Form */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", padding: "60px 40px", minWidth: 0 }}>
        <div style={{ width: "100%", maxWidth: 400 }}>
          <Link to="/" style={{ display: "inline-flex", alignItems: "center", gap: 8, marginBottom: 44, color: "var(--text3)", fontSize: 13, fontWeight: 500, transition: "color 0.2s" }}
            onMouseEnter={e => ((e.currentTarget as HTMLElement).style.color = "var(--text)")}
            onMouseLeave={e => ((e.currentTarget as HTMLElement).style.color = "var(--text3)")}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6"/></svg>
            Back to home
          </Link>

          {/* Logo */}
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 28 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg, #7c5cfc, #22d3ee)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3z"/><path d="M19 15l.75 2.25L22 18l-2.25.75L19 21l-.75-2.25L16 18l2.25-.75L19 15z"/></svg>
            </div>
            <span style={{ fontWeight: 800, fontSize: 18 }} className="gradient-text">Seth AI</span>
          </div>

          <h1 style={{ fontSize: 26, fontWeight: 800, letterSpacing: "-0.5px", marginBottom: 6, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
            {tab === "login" ? "Welcome back" : "Create your account"}
          </h1>
          <p style={{ fontSize: 14, color: "var(--text3)", marginBottom: 28 }}>
            {tab === "login" ? "Sign in to continue to Seth AI" : "Get access to 7 AI specialists — free"}
          </p>

          {/* Tabs */}
          <div style={{ display: "flex", background: "var(--bg3)", borderRadius: 10, padding: 4, marginBottom: 24, border: "1px solid var(--border)" }}>
            {(["login", "register"] as const).map((t) => (
              <button key={t} onClick={() => { setTab(t); setError(""); }}
                style={{ flex: 1, padding: "9px", borderRadius: 8, fontSize: 14, fontWeight: 600, transition: "all 0.2s", background: tab === t ? "var(--bg4)" : "transparent", color: tab === t ? "var(--text)" : "var(--text3)", border: tab === t ? "1px solid var(--border2)" : "1px solid transparent", cursor: "pointer" }}>
                {t === "login" ? "Log In" : "Sign Up"}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {tab === "register" && (
              <div>
                <label style={{ display: "block", fontSize: 13, fontWeight: 500, color: "var(--text2)", marginBottom: 6 }}>Username</label>
                <input
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder="yourname"
                  autoComplete="username"
                  style={inputStyle}
                  onFocus={e => (e.target.style.borderColor = "var(--primary)")}
                  onBlur={e => (e.target.style.borderColor = "var(--border2)")}
                />
              </div>
            )}
            <div>
              <label style={{ display: "block", fontSize: 13, fontWeight: 500, color: "var(--text2)", marginBottom: 6 }}>Email address</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                autoComplete="email"
                style={inputStyle}
                onFocus={e => (e.target.style.borderColor = "var(--primary)")}
                onBlur={e => (e.target.style.borderColor = "var(--border2)")}
              />
            </div>
            <div>
              <label style={{ display: "block", fontSize: 13, fontWeight: 500, color: "var(--text2)", marginBottom: 6 }}>Password</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder={tab === "register" ? "Min. 6 characters" : "••••••••"}
                required
                autoComplete={tab === "login" ? "current-password" : "new-password"}
                style={inputStyle}
                onFocus={e => (e.target.style.borderColor = "var(--primary)")}
                onBlur={e => (e.target.style.borderColor = "var(--border2)")}
              />
            </div>

            {error && (
              <div style={{ display: "flex", alignItems: "center", gap: 8, background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.25)", borderRadius: 8, padding: "10px 14px", fontSize: 13, color: "#fca5a5" }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                {error}
              </div>
            )}

            <button type="submit" disabled={isPending}
              style={{ marginTop: 4, padding: "13px", fontSize: 15, fontWeight: 600, borderRadius: 10, background: "var(--primary)", color: "white", border: "none", cursor: isPending ? "not-allowed" : "pointer", opacity: isPending ? 0.6 : 1, transition: "all 0.2s", boxShadow: "0 4px 20px var(--primary-glow)" }}>
              {isPending ? "Please wait..." : tab === "login" ? "Sign In" : "Create Account"}
            </button>
          </form>

          <p style={{ textAlign: "center", marginTop: 20, fontSize: 13, color: "var(--text3)" }}>
            {tab === "login" ? "Don't have an account? " : "Already have an account? "}
            <button onClick={() => { setTab(tab === "login" ? "register" : "login"); setError(""); }}
              style={{ color: "var(--primary)", fontWeight: 600, background: "none", border: "none", cursor: "pointer", fontSize: 13 }}>
              {tab === "login" ? "Sign up free" : "Log in"}
            </button>
          </p>
        </div>
      </div>

      {/* Right — Image Panel */}
      <div style={{ flex: 1, position: "relative", overflow: "hidden", display: "flex" }}>
        <img
          src="https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=900&h=1000&fit=crop"
          alt="AI Technology"
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg, rgba(13,13,18,0.7) 0%, rgba(124,92,252,0.3) 100%)" }} />
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: 48 }}>
          <div style={{ background: "rgba(13,13,18,0.8)", backdropFilter: "blur(20px)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 20, padding: 28 }}>
            <h2 style={{ fontSize: 26, fontWeight: 800, marginBottom: 12, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
              7 AI experts,<br /><span className="gradient-text">one conversation</span>
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {[
                { icon: "sparkles", color: "#7c5cfc", label: "Seth — Ask anything" },
                { icon: "pencil", color: "#ec4899", label: "Aria — Creative writing" },
                { icon: "code", color: "#22d3ee", label: "Dev — Coding help" },
                { icon: "briefcase", color: "#10b981", label: "Morgan — Business strategy" },
              ].map((item) => (
                <div key={item.label} style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 13, color: "rgba(255,255,255,0.75)" }}>
                  <div style={{ width: 6, height: 6, borderRadius: "50%", background: item.color }} />
                  {item.label}
                </div>
              ))}
              <div style={{ fontSize: 12, color: "rgba(255,255,255,0.4)", marginTop: 4 }}>+ 3 more specialists</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
