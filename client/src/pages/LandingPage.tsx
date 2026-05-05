import { useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";

const FEATURES = [
  { icon: "🎬", title: "TV Director AI", desc: "Get real-time shot calling, crew management tips, and live production guidance from a seasoned director persona." },
  { icon: "📷", title: "Camera Operator AI", desc: "Ask about framing, composition, gear selection, and broadcast camera techniques from a 12-year veteran." },
  { icon: "🎙️", title: "News Anchor AI", desc: "Get on-air delivery coaching, interview strategies, and breaking news handling tips." },
  { icon: "📋", title: "Producer AI", desc: "Plan show rundowns, manage budgets, and get editorial decisions from an executive producer perspective." },
  { icon: "✍️", title: "Script Writer AI", desc: "Craft broadcast scripts, anchor intros, voice-overs, and segment teasers with professional precision." },
  { icon: "🎚️", title: "Sound Engineer AI", desc: "Solve audio problems, choose the right mics, and master live mixing — even during a live broadcast." },
];

const STATS = [
  { value: "7", label: "AI Personas" },
  { value: "∞", label: "Conversations" },
  { value: "GPT-5", label: "Powered By" },
  { value: "24/7", label: "Always On Air" },
];

const TESTIMONIALS = [
  { avatar: "👩‍💼", name: "Sarah K.", role: "Broadcast Producer", text: "StudioAI helped me restructure my show rundowns completely. The producer persona thinks exactly like a real EP." },
  { avatar: "👨‍💻", name: "James M.", role: "Film Student", text: "I asked the Director AI about shot sequencing for my thesis film and got better advice than any textbook." },
  { avatar: "👩‍🎤", name: "Aisha T.", role: "News Reporter", text: "Practiced live interviews with the News Anchor AI for weeks before my first on-air appearance. Game changer." },
];

export default function LandingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const els = document.querySelectorAll("[data-aos]");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            (e.target as HTMLElement).style.animation = `fadeUp 0.6s ease ${(e.target as HTMLElement).dataset.aosDelay || "0"}ms both`;
            (e.target as HTMLElement).style.opacity = "1";
            observer.unobserve(e.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    els.forEach((el) => {
      (el as HTMLElement).style.opacity = "0";
      observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  return (
    <div style={{ minHeight: "100vh", overflowX: "hidden" }}>
      {/* Nav */}
      <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 100, padding: "0 32px", height: 68, display: "flex", alignItems: "center", justifyContent: "space-between", background: "rgba(13,13,18,0.8)", backdropFilter: "blur(20px)", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 800, fontSize: 20, letterSpacing: "-0.5px" }}>
          <span style={{ fontSize: 26 }}>🎬</span>
          <span className="gradient-text">StudioAI</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <Link to="/pricing" style={{ color: "var(--text2)", fontSize: 14, fontWeight: 500, padding: "8px 16px", borderRadius: 8, transition: "color 0.2s" }} onMouseEnter={e => (e.target as any).style.color = "var(--text)"} onMouseLeave={e => (e.target as any).style.color = "var(--text2)"}>Pricing</Link>
          {user ? (
            <button className="btn-primary" style={{ padding: "9px 20px", fontSize: 14 }} onClick={() => navigate("/chat")}>Open App</button>
          ) : (
            <>
              <Link to="/auth" style={{ color: "var(--text2)", fontSize: 14, fontWeight: 500, padding: "8px 16px" }}>Log in</Link>
              <Link to="/auth"><button className="btn-primary" style={{ padding: "9px 20px", fontSize: 14 }}>Get Started Free</button></Link>
            </>
          )}
        </div>
      </nav>

      {/* Hero */}
      <section ref={heroRef} style={{ position: "relative", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "120px 24px 80px", overflow: "hidden" }}>
        {/* Orbs */}
        <div className="orb" style={{ width: 500, height: 500, background: "rgba(124,92,252,0.15)", top: "10%", left: "10%", animation: "float 8s ease-in-out infinite" }} />
        <div className="orb" style={{ width: 400, height: 400, background: "rgba(34,211,238,0.1)", bottom: "10%", right: "10%", animation: "float 10s ease-in-out infinite reverse" }} />

        <div style={{ position: "relative", zIndex: 1, textAlign: "center", maxWidth: 800, margin: "0 auto" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(124,92,252,0.12)", border: "1px solid rgba(124,92,252,0.3)", borderRadius: 20, padding: "6px 16px", marginBottom: 32, fontSize: 13, fontWeight: 600, color: "var(--primary)" }} data-aos data-aos-delay="0">
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#ef4444", animation: "pulse 1.5s ease-in-out infinite", boxShadow: "0 0 8px #ef4444" }} />
            Now Live — Powered by GPT-5.4
          </div>

          <h1 style={{ fontSize: "clamp(40px, 7vw, 76px)", fontWeight: 900, lineHeight: 1.05, letterSpacing: "-2px", marginBottom: 24, fontFamily: "'Plus Jakarta Sans', sans-serif" }} data-aos data-aos-delay="100">
            The AI that thinks like<br />
            <span className="gradient-text">a TV studio pro</span>
          </h1>

          <p style={{ fontSize: "clamp(16px, 2vw, 19px)", color: "var(--text2)", lineHeight: 1.7, marginBottom: 40, maxWidth: 580, margin: "0 auto 40px" }} data-aos data-aos-delay="200">
            Chat with AI versions of Directors, Producers, Anchors, Camera Operators, Script Writers, and Sound Engineers. Real knowledge. Real answers. Always on air.
          </p>

          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }} data-aos data-aos-delay="300">
            <Link to={user ? "/chat" : "/auth"}>
              <button className="btn-primary" style={{ fontSize: 16, padding: "14px 32px", borderRadius: 14, boxShadow: "0 0 40px var(--primary-glow)" }}>
                {user ? "Go to Studio" : "Start Free — No Card Needed"} →
              </button>
            </Link>
            <Link to="/pricing">
              <button className="btn-outline" style={{ fontSize: 16, padding: "14px 32px", borderRadius: 14 }}>View Pricing</button>
            </Link>
          </div>

          {/* Mock chat preview */}
          <div style={{ marginTop: 72, background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: 20, padding: 24, textAlign: "left", maxWidth: 640, margin: "72px auto 0", boxShadow: "0 40px 80px rgba(0,0,0,0.5)" }} data-aos data-aos-delay="400">
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 20, paddingBottom: 16, borderBottom: "1px solid var(--border)" }}>
              <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#ef4444" }} />
              <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#f59e0b" }} />
              <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#10b981" }} />
              <span style={{ marginLeft: 8, fontSize: 12, color: "var(--text3)", fontFamily: "'JetBrains Mono', monospace" }}>StudioAI — Director Mode</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
                <div style={{ background: "var(--primary)", color: "white", borderRadius: "14px 14px 4px 14px", padding: "10px 16px", fontSize: 14, maxWidth: "80%" }}>How do you handle a technical failure during a live broadcast?</div>
              </div>
              <div style={{ display: "flex", gap: 12 }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: "rgba(124,92,252,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }}>🎬</div>
                <div style={{ background: "var(--bg3)", border: "1px solid var(--border)", borderRadius: "14px 14px 14px 4px", padding: "10px 16px", fontSize: 14, color: "var(--text2)", maxWidth: "80%", lineHeight: 1.6 }}>
                  Stay calm — panic is contagious and the crew feeds off your energy. First, I immediately switch to a backup source or cut to a pre-recorded package while the technical team diagnoses the issue. I'll call "black" if needed rather than air something broken...
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section style={{ padding: "60px 24px", borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)", background: "var(--bg2)" }}>
        <div style={{ maxWidth: 800, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 24, textAlign: "center" }}>
          {STATS.map((s, i) => (
            <div key={i} data-aos data-aos-delay={`${i * 80}`}>
              <div style={{ fontSize: 36, fontWeight: 900, background: "linear-gradient(135deg, #7c5cfc, #22d3ee)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text", marginBottom: 4, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>{s.value}</div>
              <div style={{ fontSize: 13, color: "var(--text3)", fontWeight: 500 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section style={{ padding: "100px 24px", maxWidth: 1100, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 64 }}>
          <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: 3, color: "var(--primary)", textTransform: "uppercase", marginBottom: 16 }} data-aos>The Crew</p>
          <h2 style={{ fontSize: "clamp(28px, 4vw, 48px)", fontWeight: 800, letterSpacing: "-1px", fontFamily: "'Plus Jakarta Sans', sans-serif" }} data-aos data-aos-delay="100">Six experts. One conversation.</h2>
          <p style={{ fontSize: 17, color: "var(--text2)", marginTop: 12, maxWidth: 480, margin: "12px auto 0" }} data-aos data-aos-delay="200">Each AI is trained to respond exactly like a real TV professional — not a generic chatbot with a label slapped on it.</p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 20 }}>
          {FEATURES.map((f, i) => (
            <div key={i} className="card" style={{ transition: "all 0.25s", cursor: "default" }} data-aos data-aos-delay={`${i * 80}`}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = "var(--primary)"; (e.currentTarget as HTMLElement).style.transform = "translateY(-4px)"; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = "var(--border)"; (e.currentTarget as HTMLElement).style.transform = "translateY(0)"; }}>
              <div style={{ fontSize: 36, marginBottom: 16 }}>{f.icon}</div>
              <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>{f.title}</h3>
              <p style={{ fontSize: 14, color: "var(--text2)", lineHeight: 1.7 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section style={{ padding: "80px 24px", background: "var(--bg2)", borderTop: "1px solid var(--border)" }}>
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <h2 style={{ textAlign: "center", fontSize: "clamp(24px, 3vw, 38px)", fontWeight: 800, marginBottom: 48, letterSpacing: "-0.5px", fontFamily: "'Plus Jakarta Sans', sans-serif" }} data-aos>Loved by broadcast professionals</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 20 }}>
            {TESTIMONIALS.map((t, i) => (
              <div key={i} className="card" data-aos data-aos-delay={`${i * 100}`}>
                <p style={{ fontSize: 14, color: "var(--text2)", lineHeight: 1.75, marginBottom: 20, fontStyle: "italic" }}>"{t.text}"</p>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ width: 36, height: 36, borderRadius: "50%", background: "var(--bg4)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>{t.avatar}</div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>{t.name}</div>
                    <div style={{ fontSize: 12, color: "var(--text3)" }}>{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: "100px 24px", textAlign: "center", position: "relative", overflow: "hidden" }}>
        <div className="orb" style={{ width: 600, height: 600, background: "rgba(124,92,252,0.08)", top: "50%", left: "50%", transform: "translate(-50%,-50%)" }} />
        <div style={{ position: "relative", zIndex: 1 }}>
          <h2 style={{ fontSize: "clamp(28px, 4vw, 52px)", fontWeight: 900, marginBottom: 20, letterSpacing: "-1px", fontFamily: "'Plus Jakarta Sans', sans-serif" }} data-aos>
            Ready to go <span className="gradient-text">on air?</span>
          </h2>
          <p style={{ fontSize: 17, color: "var(--text2)", marginBottom: 36 }} data-aos data-aos-delay="100">Join thousands of broadcast professionals using StudioAI every day.</p>
          <Link to={user ? "/chat" : "/auth"} data-aos data-aos-delay="200">
            <button className="btn-primary" style={{ fontSize: 17, padding: "16px 40px", borderRadius: 16, boxShadow: "0 0 60px var(--primary-glow)" }}>
              Start Free Today →
            </button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ borderTop: "1px solid var(--border)", padding: "32px 24px", textAlign: "center", color: "var(--text3)", fontSize: 13 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginBottom: 12, fontWeight: 700, fontSize: 16 }}>
          <span>🎬</span> <span className="gradient-text">StudioAI</span>
        </div>
        <p>© 2025 StudioAI. Built for the broadcast industry.</p>
      </footer>
    </div>
  );
}
