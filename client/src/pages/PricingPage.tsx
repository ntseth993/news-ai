import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";

const PLANS = [
  {
    name: "Free",
    price: "$0",
    period: "/month",
    desc: "Perfect to get started",
    accent: "var(--border2)",
    features: ["50 messages/day", "3 AI specialists", "Conversation history", "Web access"],
    cta: "Get Started",
    highlighted: false,
  },
  {
    name: "Pro",
    price: "$12",
    period: "/month",
    desc: "For power users",
    accent: "var(--primary)",
    features: ["Unlimited messages", "All 7 AI specialists", "Full conversation history", "Priority AI responses", "Export conversations", "Early access to features"],
    cta: "Upgrade to Pro",
    highlighted: true,
  },
  {
    name: "Team",
    price: "$39",
    period: "/month",
    desc: "For teams and businesses",
    accent: "var(--accent)",
    features: ["Everything in Pro", "5 team seats", "Shared knowledge base", "Admin dashboard", "Dedicated support", "API access"],
    cta: "Contact Sales",
    highlighted: false,
  },
];

const FAQ = [
  { q: "Do I need a credit card to sign up?", a: "No — the free plan requires no payment information whatsoever. Start asking questions immediately." },
  { q: "Can I switch plans later?", a: "Yes, upgrade or downgrade anytime from your account settings. Changes apply immediately." },
  { q: "What makes Seth AI different from ChatGPT?", a: "Seth AI gives you access to 7 specialized AI personas, each optimized for a specific domain — from coding to creative writing to business strategy." },
  { q: "What AI model powers Seth AI?", a: "Seth AI is powered by GPT-5.4, one of the most capable AI models available today." },
  { q: "Is my data private?", a: "Your conversations are stored securely and are never used to train AI models. You can delete your history at any time." },
];

export default function PricingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>
      {/* Nav */}
      <nav style={{ padding: "0 32px", height: 64, display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid var(--border)" }}>
        <Link to="/" style={{ display: "flex", alignItems: "center", gap: 9, fontWeight: 800, fontSize: 18 }}>
          <div style={{ width: 30, height: 30, borderRadius: 8, background: "linear-gradient(135deg, #7c5cfc, #22d3ee)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3z"/></svg>
          </div>
          <span className="gradient-text">Seth AI</span>
        </Link>
        <div style={{ display: "flex", gap: 10 }}>
          <Link to="/"><button className="btn-outline" style={{ padding: "8px 18px", fontSize: 13 }}>Home</button></Link>
          {user ? (
            <button className="btn-primary" style={{ padding: "9px 20px", fontSize: 14 }} onClick={() => navigate("/chat")}>Open App</button>
          ) : (
            <Link to="/auth"><button className="btn-primary" style={{ padding: "9px 20px", fontSize: 14 }}>Get Started</button></Link>
          )}
        </div>
      </nav>

      {/* Hero */}
      <div style={{ textAlign: "center", padding: "80px 24px 60px", position: "relative", overflow: "hidden" }}>
        <div className="orb" style={{ width: 500, height: 500, background: "rgba(124,92,252,0.08)", top: "-20%", left: "50%", transform: "translateX(-50%)" }} />
        <div style={{ position: "relative" }}>
          <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: 3, color: "var(--primary)", textTransform: "uppercase", marginBottom: 14 }}>Pricing</p>
          <h1 style={{ fontSize: "clamp(30px, 5vw, 52px)", fontWeight: 900, letterSpacing: "-1.5px", marginBottom: 14, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
            Simple, honest <span className="gradient-text">pricing</span>
          </h1>
          <p style={{ fontSize: 16, color: "var(--text2)", maxWidth: 400, margin: "0 auto", lineHeight: 1.6 }}>
            Start free, no card required. Upgrade when you need more.
          </p>
        </div>
      </div>

      {/* Plans */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 22, maxWidth: 940, margin: "0 auto", padding: "0 24px 80px" }}>
        {PLANS.map((plan) => (
          <div key={plan.name} style={{ background: plan.highlighted ? "linear-gradient(160deg, #1a1430 0%, #12121a 100%)" : "var(--bg3)", border: `1px solid ${plan.highlighted ? "var(--primary)" : "var(--border)"}`, borderRadius: 20, padding: 30, position: "relative", boxShadow: plan.highlighted ? `0 0 60px rgba(124,92,252,0.2)` : "none", transform: plan.highlighted ? "scale(1.02)" : "none" }}>
            {plan.highlighted && (
              <div style={{ position: "absolute", top: -12, left: "50%", transform: "translateX(-50%)", background: "var(--primary)", color: "white", fontSize: 11, fontWeight: 700, letterSpacing: 1.5, padding: "4px 14px", borderRadius: 20, whiteSpace: "nowrap" }}>MOST POPULAR</div>
            )}
            <div style={{ marginBottom: 24 }}>
              <h3 style={{ fontSize: 19, fontWeight: 700, marginBottom: 4 }}>{plan.name}</h3>
              <p style={{ fontSize: 13, color: "var(--text3)", marginBottom: 16 }}>{plan.desc}</p>
              <div style={{ display: "flex", alignItems: "baseline", gap: 4 }}>
                <span style={{ fontSize: 42, fontWeight: 900, color: plan.highlighted ? "var(--primary)" : "var(--text)", fontFamily: "'Plus Jakarta Sans', sans-serif" }}>{plan.price}</span>
                <span style={{ fontSize: 14, color: "var(--text3)" }}>{plan.period}</span>
              </div>
            </div>
            <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 10, marginBottom: 26 }}>
              {plan.features.map((f) => (
                <li key={f} style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 14, color: "var(--text2)" }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={plan.highlighted ? "var(--primary)" : "var(--accent3)"} strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                  {f}
                </li>
              ))}
            </ul>
            <button
              style={{ width: "100%", padding: "13px", fontSize: 14, fontWeight: 600, borderRadius: 11, cursor: "pointer", border: plan.highlighted ? "none" : "1px solid var(--border2)", background: plan.highlighted ? "var(--primary)" : "transparent", color: plan.highlighted ? "white" : "var(--text2)", transition: "all 0.2s", boxShadow: plan.highlighted ? "0 4px 20px rgba(124,92,252,0.35)" : "none" }}
              onMouseEnter={e => { if (!plan.highlighted) { (e.currentTarget.style.borderColor = "var(--primary)"); (e.currentTarget.style.color = "var(--primary)"); } else { (e.currentTarget.style.opacity = "0.9"); } }}
              onMouseLeave={e => { (e.currentTarget.style.borderColor = "var(--border2)"); (e.currentTarget.style.color = plan.highlighted ? "white" : "var(--text2)"); (e.currentTarget.style.opacity = "1"); }}
              onClick={() => plan.name !== "Team" && navigate(user ? "/chat" : "/auth")}
            >
              {plan.cta}
            </button>
          </div>
        ))}
      </div>

      {/* FAQ */}
      <div style={{ maxWidth: 660, margin: "0 auto", padding: "0 24px 80px" }}>
        <h2 style={{ textAlign: "center", fontSize: 28, fontWeight: 800, marginBottom: 36, letterSpacing: "-0.5px", fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Frequently asked questions</h2>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {FAQ.map((item) => (
            <div key={item.q} style={{ background: "var(--bg3)", border: "1px solid var(--border)", borderRadius: 12, padding: "18px 22px" }}>
              <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 7, display: "flex", alignItems: "center", gap: 8 }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                {item.q}
              </h4>
              <p style={{ fontSize: 13, color: "var(--text2)", lineHeight: 1.65, paddingLeft: 22 }}>{item.a}</p>
            </div>
          ))}
        </div>
      </div>

      <footer style={{ borderTop: "1px solid var(--border)", padding: "24px", textAlign: "center", color: "var(--text3)", fontSize: 13 }}>
        <p>© 2025 Seth AI · <Link to="/" style={{ color: "var(--text3)" }}>Home</Link> · <Link to="/auth" style={{ color: "var(--text3)" }}>Sign up</Link></p>
      </footer>
    </div>
  );
}
