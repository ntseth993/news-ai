import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";

const FEATURES = [
  {
    icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3z"/><path d="M19 15l.75 2.25L22 18l-2.25.75L19 21l-.75-2.25L16 18l2.25-.75L19 15z"/></svg>,
    color: "#7c5cfc",
    title: "Seth — General Assistant",
    desc: "Ask anything across any topic. Science, history, philosophy, culture, advice — Seth has you covered with thoughtful, detailed answers.",
    img: "https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=400&h=220&fit=crop",
  },
  {
    icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 3a2.828 2.828 0 114 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg>,
    color: "#ec4899",
    title: "Aria — Creative Writer",
    desc: "Craft stories, essays, blog posts, poems, scripts, and marketing copy. Aria brings creative depth to every word.",
    img: "https://images.unsplash.com/photo-1455390582262-044cdead277a?w=400&h=220&fit=crop",
  },
  {
    icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>,
    color: "#22d3ee",
    title: "Dev — Code Expert",
    desc: "Write, debug, and review code in any language. Dev explains complex concepts and helps architect robust solutions.",
    img: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=400&h=220&fit=crop",
  },
  {
    icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2"/></svg>,
    color: "#10b981",
    title: "Morgan — Business Advisor",
    desc: "Strategy, finance, marketing, growth, and leadership. Morgan thinks like a seasoned consultant on your side.",
    img: "https://images.unsplash.com/photo-1553028826-f4804a6dba3b?w=400&h=220&fit=crop",
  },
  {
    icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
    color: "#f59e0b",
    title: "Dr. Nova — Researcher",
    desc: "Deep research, literature reviews, fact-checking, and synthesis across science, medicine, economics, and beyond.",
    img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=220&fit=crop",
  },
  {
    icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/></svg>,
    color: "#f97316",
    title: "Lena — Language Coach",
    desc: "Learn any language, practice conversations, get grammar explained, and understand cultural nuances with ease.",
    img: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&h=220&fit=crop",
  },
];

const STATS = [
  { value: "7", label: "AI Specialists" },
  { value: "∞", label: "Topics Covered" },
  { value: "GPT-5", label: "Powered By" },
  { value: "24/7", label: "Always Available" },
];

const TESTIMONIALS = [
  { name: "Alex R.", role: "Freelance Developer", text: "I use Seth AI every day for coding help and writing client proposals. It's replaced three other tools for me.", initials: "AR", color: "#7c5cfc" },
  { name: "Priya M.", role: "Marketing Manager", text: "Morgan the business advisor helped me restructure our entire go-to-market strategy. Genuinely impressive.", initials: "PM", color: "#10b981" },
  { name: "James T.", role: "University Student", text: "Axiom the math tutor explains calculus better than my professor. I went from failing to acing my exams.", initials: "JT", color: "#6366f1" },
];

export default function LandingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const els = document.querySelectorAll("[data-aos]");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            const el = e.target as HTMLElement;
            const delay = el.dataset.aosDelay || "0";
            el.style.animation = `fadeUp 0.6s ease ${delay}ms both`;
            el.style.opacity = "1";
            observer.unobserve(e.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    els.forEach((el) => { (el as HTMLElement).style.opacity = "0"; observer.observe(el); });
    return () => observer.disconnect();
  }, []);

  return (
    <div style={{ minHeight: "100vh", overflowX: "hidden" }}>
      {/* Nav */}
      <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 100, padding: "0 32px", height: 64, display: "flex", alignItems: "center", justifyContent: "space-between", background: "rgba(13,13,18,0.85)", backdropFilter: "blur(20px)", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 800, fontSize: 20 }}>
          <div style={{ width: 32, height: 32, borderRadius: 9, background: "linear-gradient(135deg, #7c5cfc, #22d3ee)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3z"/><path d="M19 15l.75 2.25L22 18l-2.25.75L19 21l-.75-2.25L16 18l2.25-.75L19 15z"/></svg>
          </div>
          <span className="gradient-text">Seth AI</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Link to="/pricing" style={{ color: "var(--text2)", fontSize: 14, fontWeight: 500, padding: "8px 16px", borderRadius: 8 }}
            onMouseEnter={e => ((e.target as HTMLElement).style.color = "var(--text)")}
            onMouseLeave={e => ((e.target as HTMLElement).style.color = "var(--text2)")}>Pricing</Link>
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
      <section style={{ position: "relative", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "120px 24px 80px", overflow: "hidden" }}>
        <div className="orb" style={{ width: 600, height: 600, background: "rgba(124,92,252,0.12)", top: "5%", left: "-5%", animation: "float 10s ease-in-out infinite" }} />
        <div className="orb" style={{ width: 400, height: 400, background: "rgba(34,211,238,0.08)", bottom: "0", right: "5%", animation: "float 8s ease-in-out infinite reverse" }} />

        <div style={{ position: "relative", zIndex: 1, maxWidth: 1100, margin: "0 auto", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 64, alignItems: "center" }}>
          {/* Left */}
          <div>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(124,92,252,0.12)", border: "1px solid rgba(124,92,252,0.3)", borderRadius: 20, padding: "6px 14px", marginBottom: 28, fontSize: 12, fontWeight: 600, color: "var(--primary)" }} data-aos>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#22d3ee", animation: "pulse 1.5s ease-in-out infinite" }} />
              7 Specialized AI Experts in One Place
            </div>
            <h1 style={{ fontSize: "clamp(36px, 4.5vw, 60px)", fontWeight: 900, lineHeight: 1.08, letterSpacing: "-2px", marginBottom: 20, fontFamily: "'Plus Jakarta Sans', sans-serif" }} data-aos data-aos-delay="100">
              One AI.<br />
              <span className="gradient-text">Every answer.</span>
            </h1>
            <p style={{ fontSize: 17, color: "var(--text2)", lineHeight: 1.75, marginBottom: 36, maxWidth: 480 }} data-aos data-aos-delay="200">
              Seth AI gives you access to 7 expert AI personas — from a creative writer to a code specialist to a business advisor. Ask anything. Get real answers.
            </p>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }} data-aos data-aos-delay="300">
              <Link to={user ? "/chat" : "/auth"}>
                <button className="btn-primary" style={{ fontSize: 15, padding: "13px 28px", borderRadius: 12, boxShadow: "0 0 40px var(--primary-glow)" }}>
                  Start for Free →
                </button>
              </Link>
              <Link to="/pricing">
                <button className="btn-outline" style={{ fontSize: 15, padding: "13px 28px", borderRadius: 12 }}>See Pricing</button>
              </Link>
            </div>
            {/* Trust line */}
            <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 32 }} data-aos data-aos-delay="400">
              <div style={{ display: "flex" }}>
                {["#7c5cfc","#ec4899","#22d3ee","#10b981"].map((c, i) => (
                  <div key={i} style={{ width: 30, height: 30, borderRadius: "50%", background: c, border: "2px solid var(--bg)", marginLeft: i > 0 ? -10 : 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, color: "white" }}>
                    {["A","M","J","P"][i]}
                  </div>
                ))}
              </div>
              <p style={{ fontSize: 13, color: "var(--text3)" }}>Trusted by <strong style={{ color: "var(--text2)" }}>10,000+</strong> users worldwide</p>
            </div>
          </div>

          {/* Right — hero image + floating card */}
          <div style={{ position: "relative", animation: "fadeUp 0.7s ease 0.3s both" }}>
            <div style={{ borderRadius: 24, overflow: "hidden", border: "1px solid var(--border)", boxShadow: "0 40px 80px rgba(0,0,0,0.5)", minHeight: 400, background: "var(--bg3)" }}>
              <img
                src="https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=700&h=500&fit=crop&q=80"
                alt="AI Technology"
                style={{ width: "100%", height: 400, display: "block", objectFit: "cover" }}
              />
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(13,13,18,0.65) 0%, transparent 55%)" }} />
            </div>
            {/* Floating chat bubble */}
            <div style={{ position: "absolute", bottom: -20, left: -24, background: "var(--bg2)", border: "1px solid var(--border2)", borderRadius: 16, padding: "14px 18px", maxWidth: 280, boxShadow: "0 20px 40px rgba(0,0,0,0.4)", animation: "float 6s ease-in-out infinite" }}>
              <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                <div style={{ width: 30, height: 30, borderRadius: 8, background: "rgba(124,92,252,0.2)", border: "1px solid rgba(124,92,252,0.4)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#7c5cfc" strokeWidth="2"><path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3z"/></svg>
                </div>
                <div>
                  <p style={{ fontSize: 11, color: "#7c5cfc", fontWeight: 700, marginBottom: 4, letterSpacing: 0.5 }}>SETH</p>
                  <p style={{ fontSize: 12, color: "var(--text2)", lineHeight: 1.5 }}>Of course! Quantum entanglement is when two particles share a quantum state regardless of distance...</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section style={{ padding: "48px 24px", background: "var(--bg2)", borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)" }}>
        <div style={{ maxWidth: 700, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 24, textAlign: "center" }}>
          {STATS.map((s, i) => (
            <div key={i} data-aos data-aos-delay={`${i * 80}`}>
              <div style={{ fontSize: 34, fontWeight: 900, background: "linear-gradient(135deg, #7c5cfc, #22d3ee)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text", fontFamily: "'Plus Jakarta Sans', sans-serif" }}>{s.value}</div>
              <div style={{ fontSize: 12, color: "var(--text3)", fontWeight: 500, marginTop: 4 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Feature cards with images */}
      <section style={{ padding: "100px 24px", maxWidth: 1100, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 64 }}>
          <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: 3, color: "var(--primary)", textTransform: "uppercase", marginBottom: 14 }} data-aos>The Specialists</p>
          <h2 style={{ fontSize: "clamp(26px, 4vw, 44px)", fontWeight: 800, letterSpacing: "-1px", fontFamily: "'Plus Jakarta Sans', sans-serif" }} data-aos data-aos-delay="100">
            The right expert for every question
          </h2>
          <p style={{ fontSize: 16, color: "var(--text2)", marginTop: 12, maxWidth: 500, margin: "12px auto 0" }} data-aos data-aos-delay="180">
            Switch between AI personalities with one click. Each one is deeply specialized to give you expert-level responses.
          </p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(310px, 1fr))", gap: 22 }}>
          {FEATURES.map((f, i) => (
            <div key={i} data-aos data-aos-delay={`${i * 70}`}
              style={{ background: "var(--bg3)", border: "1px solid var(--border)", borderRadius: 20, overflow: "hidden", transition: "all 0.25s", cursor: "default" }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = f.color + "70"; (e.currentTarget as HTMLElement).style.transform = "translateY(-4px)"; (e.currentTarget as HTMLElement).style.boxShadow = `0 20px 40px rgba(0,0,0,0.3)`; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = "var(--border)"; (e.currentTarget as HTMLElement).style.transform = "translateY(0)"; (e.currentTarget as HTMLElement).style.boxShadow = "none"; }}>
              <div style={{ height: 160, overflow: "hidden", position: "relative" }}>
                <img src={f.img} alt={f.title} style={{ width: "100%", height: "100%", objectFit: "cover", transition: "transform 0.4s" }} />
                <div style={{ position: "absolute", inset: 0, background: `linear-gradient(to top, var(--bg3) 0%, transparent 60%)` }} />
                <div style={{ position: "absolute", top: 14, left: 14, width: 38, height: 38, borderRadius: 10, background: `${f.color}20`, border: `1.5px solid ${f.color}50`, display: "flex", alignItems: "center", justifyContent: "center", color: f.color }}>
                  {f.icon}
                </div>
              </div>
              <div style={{ padding: "16px 20px 20px" }}>
                <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 8, color: "var(--text)" }}>{f.title}</h3>
                <p style={{ fontSize: 13, color: "var(--text2)", lineHeight: 1.7 }}>{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* "How it works" image section */}
      <section style={{ background: "var(--bg2)", borderTop: "1px solid var(--border)", padding: "90px 24px" }}>
        <div style={{ maxWidth: 1000, margin: "0 auto", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 64, alignItems: "center" }}>
          <div>
            <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: 3, color: "var(--accent)", textTransform: "uppercase", marginBottom: 14 }} data-aos>How It Works</p>
            <h2 style={{ fontSize: "clamp(26px, 3.5vw, 40px)", fontWeight: 800, letterSpacing: "-0.5px", marginBottom: 24, fontFamily: "'Plus Jakarta Sans', sans-serif" }} data-aos data-aos-delay="100">
              Like having a team of<br /><span className="gradient-text">experts on call</span>
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              {[
                { n: "01", title: "Sign up free", desc: "Create an account in seconds. No credit card required." },
                { n: "02", title: "Pick your specialist", desc: "Choose from 7 AI experts depending on what you need." },
                { n: "03", title: "Ask anything", desc: "Type your question and get a detailed, expert-level response instantly." },
              ].map((step, i) => (
                <div key={i} style={{ display: "flex", gap: 16 }} data-aos data-aos-delay={`${i * 100}`}>
                  <div style={{ width: 36, height: 36, borderRadius: 10, background: "rgba(124,92,252,0.12)", border: "1px solid rgba(124,92,252,0.25)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 800, color: "var(--primary)", flexShrink: 0 }}>{step.n}</div>
                  <div>
                    <h4 style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>{step.title}</h4>
                    <p style={{ fontSize: 13, color: "var(--text2)", lineHeight: 1.6 }}>{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div data-aos data-aos-delay="200" style={{ borderRadius: 20, overflow: "hidden", border: "1px solid var(--border)", boxShadow: "0 30px 60px rgba(0,0,0,0.4)" }}>
            <img
              src="https://images.unsplash.com/photo-1531746790731-6c087fecd65a?w=600&h=500&fit=crop"
              alt="AI in action"
              style={{ width: "100%", display: "block", objectFit: "cover" }}
            />
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section style={{ padding: "80px 24px" }}>
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <h2 style={{ textAlign: "center", fontSize: "clamp(24px, 3vw, 38px)", fontWeight: 800, marginBottom: 48, letterSpacing: "-0.5px", fontFamily: "'Plus Jakarta Sans', sans-serif" }} data-aos>
            What people are saying
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 20 }}>
            {TESTIMONIALS.map((t, i) => (
              <div key={i} className="card" data-aos data-aos-delay={`${i * 100}`}>
                <div style={{ display: "flex", gap: 2, marginBottom: 14 }}>
                  {[...Array(5)].map((_, j) => (
                    <svg key={j} width="14" height="14" viewBox="0 0 24 24" fill="#f59e0b" stroke="none"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                  ))}
                </div>
                <p style={{ fontSize: 14, color: "var(--text2)", lineHeight: 1.75, marginBottom: 18, fontStyle: "italic" }}>"{t.text}"</p>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ width: 36, height: 36, borderRadius: "50%", background: t.color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, color: "white" }}>{t.initials}</div>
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
      <section style={{ padding: "90px 24px", textAlign: "center", position: "relative", overflow: "hidden", background: "var(--bg2)", borderTop: "1px solid var(--border)" }}>
        <div className="orb" style={{ width: 500, height: 500, background: "rgba(124,92,252,0.1)", top: "50%", left: "50%", transform: "translate(-50%,-50%)" }} />
        <div style={{ position: "relative", zIndex: 1 }}>
          <h2 style={{ fontSize: "clamp(28px, 4vw, 50px)", fontWeight: 900, marginBottom: 16, letterSpacing: "-1px", fontFamily: "'Plus Jakarta Sans', sans-serif" }} data-aos>
            Ready to ask <span className="gradient-text">anything?</span>
          </h2>
          <p style={{ fontSize: 16, color: "var(--text2)", marginBottom: 32, maxWidth: 400, margin: "0 auto 32px" }} data-aos data-aos-delay="100">
            Join thousands of people getting expert answers every day. Free to start, no card needed.
          </p>
          <Link to={user ? "/chat" : "/auth"} data-aos data-aos-delay="200">
            <button className="btn-primary" style={{ fontSize: 16, padding: "15px 36px", borderRadius: 14, boxShadow: "0 0 50px var(--primary-glow)" }}>
              Start for Free →
            </button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ borderTop: "1px solid var(--border)", padding: "28px 24px", textAlign: "center", color: "var(--text3)", fontSize: 13 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginBottom: 10, fontWeight: 700, fontSize: 15 }}>
          <div style={{ width: 22, height: 22, borderRadius: 6, background: "linear-gradient(135deg,#7c5cfc,#22d3ee)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3z"/></svg>
          </div>
          <span className="gradient-text">Seth AI</span>
        </div>
        <p>© 2025 Seth AI. All rights reserved.</p>
      </footer>
    </div>
  );
}
