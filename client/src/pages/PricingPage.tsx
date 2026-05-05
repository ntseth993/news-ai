import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";

const PLANS = [
  {
    name: "Free",
    price: "$0",
    period: "/month",
    desc: "Perfect to get started",
    color: "var(--border2)",
    features: ["20 messages/day", "3 AI personas", "Basic chat history", "Web access"],
    cta: "Get Started",
    highlighted: false,
  },
  {
    name: "Pro",
    price: "$12",
    period: "/month",
    desc: "For serious broadcast professionals",
    color: "var(--primary)",
    glow: "var(--primary-glow)",
    features: ["Unlimited messages", "All 7 AI personas", "Full conversation history", "Priority AI responses", "Export conversations", "Early access to new features"],
    cta: "Upgrade to Pro",
    highlighted: true,
  },
  {
    name: "Studio",
    price: "$39",
    period: "/month",
    desc: "For teams and production houses",
    color: "var(--accent)",
    features: ["Everything in Pro", "5 team seats", "Shared conversation library", "Custom AI persona training", "Dedicated support", "API access"],
    cta: "Contact Sales",
    highlighted: false,
  },
];

const FAQ = [
  { q: "Do I need a credit card to sign up?", a: "No — the free plan requires no payment information. You can upgrade anytime." },
  { q: "Can I cancel at any time?", a: "Yes. Cancel anytime from your account settings. No hidden fees or long-term contracts." },
  { q: "How is StudioAI different from ChatGPT?", a: "StudioAI is purpose-built for broadcast TV professionals with deeply specialized AI personas trained on real production knowledge." },
  { q: "What AI model powers StudioAI?", a: "StudioAI is powered by GPT-5.4, one of the most capable AI models available, ensuring expert-level responses." },
];

export default function PricingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>
      {/* Nav */}
      <nav style={{ padding: "0 32px", height: 68, display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid var(--border)" }}>
        <Link to="/" style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 800, fontSize: 18 }}>
          <span>🎬</span> <span className="gradient-text">StudioAI</span>
        </Link>
        <div style={{ display: "flex", gap: 12 }}>
          {user ? (
            <button className="btn-primary" style={{ padding: "9px 20px", fontSize: 14 }} onClick={() => navigate("/chat")}>Open App</button>
          ) : (
            <Link to="/auth"><button className="btn-primary" style={{ padding: "9px 20px", fontSize: 14 }}>Get Started</button></Link>
          )}
        </div>
      </nav>

      {/* Hero */}
      <div style={{ textAlign: "center", padding: "80px 24px 60px", position: "relative", overflow: "hidden" }}>
        <div className="orb" style={{ width: 500, height: 500, background: "rgba(124,92,252,0.08)", top: "-10%", left: "50%", transform: "translateX(-50%)" }} />
        <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: 3, color: "var(--primary)", textTransform: "uppercase", marginBottom: 16, position: "relative" }}>Pricing</p>
        <h1 style={{ fontSize: "clamp(32px, 5vw, 56px)", fontWeight: 900, letterSpacing: "-1.5px", marginBottom: 16, fontFamily: "'Plus Jakarta Sans', sans-serif", position: "relative" }}>
          Simple, transparent <span className="gradient-text">pricing</span>
        </h1>
        <p style={{ fontSize: 17, color: "var(--text2)", maxWidth: 460, margin: "0 auto", lineHeight: 1.6, position: "relative" }}>
          Start free. Upgrade when you need more. No surprises.
        </p>
      </div>

      {/* Plans */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 24, maxWidth: 960, margin: "0 auto", padding: "0 24px 80px" }}>
        {PLANS.map((plan) => (
          <div key={plan.name} style={{ background: plan.highlighted ? "linear-gradient(160deg, #1a1528 0%, #12121a 100%)" : "var(--bg3)", border: `1px solid ${plan.highlighted ? "var(--primary)" : "var(--border)"}`, borderRadius: 20, padding: 32, position: "relative", boxShadow: plan.highlighted ? `0 0 60px var(--primary-glow)` : "none", transform: plan.highlighted ? "scale(1.02)" : "none" }}>
            {plan.highlighted && (
              <div style={{ position: "absolute", top: -12, left: "50%", transform: "translateX(-50%)", background: "var(--primary)", color: "white", fontSize: 11, fontWeight: 700, letterSpacing: 1, padding: "4px 14px", borderRadius: 20 }}>MOST POPULAR</div>
            )}
            <div style={{ marginBottom: 24 }}>
              <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 4 }}>{plan.name}</h3>
              <p style={{ fontSize: 13, color: "var(--text3)", marginBottom: 16 }}>{plan.desc}</p>
              <div style={{ display: "flex", alignItems: "baseline", gap: 4 }}>
                <span style={{ fontSize: 44, fontWeight: 900, color: plan.highlighted ? "var(--primary)" : "var(--text)", fontFamily: "'Plus Jakarta Sans', sans-serif" }}>{plan.price}</span>
                <span style={{ fontSize: 14, color: "var(--text3)" }}>{plan.period}</span>
              </div>
            </div>
            <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 10, marginBottom: 28 }}>
              {plan.features.map((f) => (
                <li key={f} style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 14, color: "var(--text2)" }}>
                  <span style={{ color: plan.highlighted ? "var(--primary)" : "var(--accent3)", fontWeight: 700, fontSize: 16 }}>✓</span>
                  {f}
                </li>
              ))}
            </ul>
            <button
              className={plan.highlighted ? "btn-primary" : "btn-outline"}
              style={{ width: "100%", padding: "13px", fontSize: 15, borderRadius: 12, boxShadow: plan.highlighted ? "0 4px 24px var(--primary-glow)" : "none" }}
              onClick={() => {
                if (plan.name === "Studio") return;
                navigate(user ? "/chat" : "/auth");
              }}
            >
              {plan.cta}
            </button>
          </div>
        ))}
      </div>

      {/* FAQ */}
      <div style={{ maxWidth: 680, margin: "0 auto", padding: "0 24px 80px" }}>
        <h2 style={{ textAlign: "center", fontSize: 30, fontWeight: 800, marginBottom: 40, letterSpacing: "-0.5px", fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Frequently asked questions</h2>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {FAQ.map((item) => (
            <div key={item.q} style={{ background: "var(--bg3)", border: "1px solid var(--border)", borderRadius: 12, padding: "20px 24px" }}>
              <h4 style={{ fontSize: 15, fontWeight: 600, marginBottom: 8 }}>{item.q}</h4>
              <p style={{ fontSize: 14, color: "var(--text2)", lineHeight: 1.6 }}>{item.a}</p>
            </div>
          ))}
        </div>
      </div>

      <footer style={{ borderTop: "1px solid var(--border)", padding: "28px 24px", textAlign: "center", color: "var(--text3)", fontSize: 13 }}>
        <p>© 2025 StudioAI · <Link to="/" style={{ color: "var(--text3)" }}>Home</Link> · <Link to="/auth" style={{ color: "var(--text3)" }}>Sign up</Link></p>
      </footer>
    </div>
  );
}
