import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";

interface Props {
  onClose: () => void;
}

const PLANS = [
  {
    key: "pro",
    name: "Pro",
    price: 12,
    period: "month",
    desc: "For power users",
    color: "#7c5cfc",
    features: ["Unlimited messages", "All 7 AI specialists", "Full conversation history", "Priority AI responses", "Export conversations", "File & image uploads"],
    popular: true,
  },
  {
    key: "team",
    name: "Team",
    price: 39,
    period: "month",
    desc: "For teams & businesses",
    color: "#22d3ee",
    features: ["Everything in Pro", "5 team seats", "Shared knowledge base", "Admin dashboard", "Dedicated support", "API access"],
    popular: false,
  },
];

type Step = "select" | "payment" | "success";

export default function UpgradeModal({ onClose }: Props) {
  const { user } = useAuth();
  const [step, setStep] = useState<Step>("select");
  const [selectedPlan, setSelectedPlan] = useState("pro");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ name: "", card: "", expiry: "", cvc: "" });

  const plan = PLANS.find(p => p.key === selectedPlan)!;

  const formatCard = (val: string) => val.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim();
  const formatExpiry = (val: string) => {
    const digits = val.replace(/\D/g, "").slice(0, 4);
    return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
  };
  const formatCvc = (val: string) => val.replace(/\D/g, "").slice(0, 4);

  const handlePayment = async () => {
    if (!form.name.trim()) { setError("Please enter your name."); return; }
    const rawCard = form.card.replace(/\s/g, "");
    if (rawCard.length < 16) { setError("Please enter a valid card number."); return; }
    if (form.expiry.length < 5) { setError("Please enter a valid expiry date."); return; }
    if (form.cvc.length < 3) { setError("Please enter your CVC."); return; }
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/upgrade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ plan: selectedPlan }),
      });
      if (!res.ok) throw new Error("Payment failed");
      setStep("success");
    } catch {
      setError("Payment failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (step === "success") {
    return (
      <div style={overlay} onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
        <div style={{ ...modal, maxWidth: 420, textAlign: "center", padding: "48px 40px" }}>
          <div style={{ width: 72, height: 72, borderRadius: "50%", background: "rgba(16,185,129,0.15)", border: "2px solid rgba(16,185,129,0.4)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
          </div>
          <h2 style={{ fontSize: 26, fontWeight: 800, marginBottom: 10 }}>You're upgraded!</h2>
          <p style={{ color: "var(--text2)", fontSize: 15, lineHeight: 1.6, marginBottom: 28 }}>
            Welcome to <strong style={{ color: plan.color }}>{plan.name}</strong>. You now have access to all premium features.
          </p>
          <button onClick={() => { window.location.reload(); onClose(); }}
            style={{ width: "100%", padding: "14px", borderRadius: 12, background: "#10b981", color: "white", fontWeight: 700, fontSize: 15, cursor: "pointer", border: "none" }}>
            Start using Pro →
          </button>
        </div>
      </div>
    );
  }

  if (step === "payment") {
    return (
      <div style={overlay} onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
        <div style={{ ...modal, maxWidth: 440 }}>
          {/* Header */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
            <div>
              <button onClick={() => setStep("select")} style={{ color: "var(--text3)", background: "none", border: "none", cursor: "pointer", fontSize: 13, display: "flex", alignItems: "center", gap: 4, marginBottom: 6 }}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="15 18 9 12 15 6"/></svg>
                Back
              </button>
              <h2 style={{ fontSize: 22, fontWeight: 800 }}>Payment details</h2>
            </div>
            <button onClick={onClose} style={closeBtn}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>

          {/* Order summary */}
          <div style={{ background: "var(--bg3)", border: "1px solid var(--border)", borderRadius: 12, padding: "14px 16px", marginBottom: 22, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: plan.color }}>{plan.name} Plan</div>
              <div style={{ fontSize: 12, color: "var(--text3)" }}>Billed monthly · cancel anytime</div>
            </div>
            <div style={{ fontSize: 22, fontWeight: 900 }}>${plan.price}<span style={{ fontSize: 13, fontWeight: 400, color: "var(--text3)" }}>/mo</span></div>
          </div>

          {/* Card form */}
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <label style={labelStyle}>
              Cardholder name
              <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                placeholder="Jane Smith" style={inputStyle} />
            </label>
            <label style={labelStyle}>
              Card number
              <div style={{ position: "relative" }}>
                <input value={form.card} onChange={e => setForm(f => ({ ...f, card: formatCard(e.target.value) }))}
                  placeholder="1234 5678 9012 3456" style={{ ...inputStyle, paddingRight: 44 }} maxLength={19} />
                <svg style={{ position: "absolute", right: 13, top: "50%", transform: "translateY(-50%)" }} width="22" height="16" viewBox="0 0 24 16" fill="none">
                  <rect width="24" height="16" rx="2" fill="#1a1a2e"/>
                  <rect x="0" y="5" width="24" height="4" fill="#333"/>
                  <rect x="15" y="9" width="7" height="3" rx="1" fill="#ffd700"/>
                </svg>
              </div>
            </label>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <label style={labelStyle}>
                Expiry date
                <input value={form.expiry} onChange={e => setForm(f => ({ ...f, expiry: formatExpiry(e.target.value) }))}
                  placeholder="MM/YY" style={inputStyle} maxLength={5} />
              </label>
              <label style={labelStyle}>
                CVC
                <input value={form.cvc} onChange={e => setForm(f => ({ ...f, cvc: formatCvc(e.target.value) }))}
                  placeholder="123" style={inputStyle} maxLength={4} type="password" />
              </label>
            </div>
          </div>

          {error && <div style={{ marginTop: 14, padding: "10px 14px", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 8, color: "#ef4444", fontSize: 13 }}>{error}</div>}

          <button onClick={handlePayment} disabled={loading}
            style={{ width: "100%", marginTop: 22, padding: "15px", borderRadius: 12, background: plan.color, color: "white", fontWeight: 700, fontSize: 16, cursor: loading ? "default" : "pointer", border: "none", opacity: loading ? 0.7 : 1, transition: "opacity 0.2s", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
            {loading ? (
              <>
                <div style={{ width: 16, height: 16, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "white", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
                Processing...
              </>
            ) : (
              <>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>
                Pay ${plan.price}/month
              </>
            )}
          </button>
          <p style={{ textAlign: "center", fontSize: 11, color: "var(--text3)", marginTop: 10 }}>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ verticalAlign: "middle", marginRight: 4 }}><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>
            Secured with 256-bit SSL encryption
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={overlay} onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div style={{ ...modal, maxWidth: 640 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
          <div>
            <h2 style={{ fontSize: 24, fontWeight: 900, marginBottom: 4 }}>Upgrade your plan</h2>
            <p style={{ fontSize: 14, color: "var(--text3)" }}>You're currently on the <strong style={{ color: "var(--text)" }}>Free</strong> plan · {user?.username}</p>
          </div>
          <button onClick={onClose} style={closeBtn}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, margin: "22px 0" }}>
          {PLANS.map(p => (
            <div key={p.key} onClick={() => setSelectedPlan(p.key)}
              style={{ position: "relative", background: selectedPlan === p.key ? `${p.color}12` : "var(--bg3)", border: `2px solid ${selectedPlan === p.key ? p.color : "var(--border)"}`, borderRadius: 16, padding: "20px 18px", cursor: "pointer", transition: "all 0.2s" }}>
              {p.popular && <div style={{ position: "absolute", top: -10, left: "50%", transform: "translateX(-50%)", background: p.color, color: "white", fontSize: 10, fontWeight: 700, letterSpacing: 1.5, padding: "3px 12px", borderRadius: 20, whiteSpace: "nowrap" }}>MOST POPULAR</div>}
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                <div style={{ width: 10, height: 10, borderRadius: "50%", background: selectedPlan === p.key ? p.color : "var(--border2)", border: `2px solid ${selectedPlan === p.key ? p.color : "var(--border2)"}`, boxShadow: selectedPlan === p.key ? `0 0 0 2px ${p.color}40` : "none", transition: "all 0.2s" }} />
                <span style={{ fontWeight: 700, fontSize: 16, color: selectedPlan === p.key ? p.color : "var(--text)" }}>{p.name}</span>
              </div>
              <div style={{ marginBottom: 14 }}>
                <span style={{ fontSize: 32, fontWeight: 900, color: selectedPlan === p.key ? p.color : "var(--text)" }}>${p.price}</span>
                <span style={{ fontSize: 13, color: "var(--text3)" }}>/{p.period}</span>
              </div>
              <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 7 }}>
                {p.features.map(f => (
                  <li key={f} style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 13, color: "var(--text2)" }}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={selectedPlan === p.key ? p.color : "var(--text3)"} strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <button onClick={() => setStep("payment")}
          style={{ width: "100%", padding: "15px", borderRadius: 12, background: plan.color, color: "white", fontWeight: 700, fontSize: 16, cursor: "pointer", border: "none", transition: "opacity 0.2s", boxShadow: `0 4px 20px ${plan.color}40` }}
          onMouseEnter={e => (e.currentTarget.style.opacity = "0.9")}
          onMouseLeave={e => (e.currentTarget.style.opacity = "1")}>
          Continue with {plan.name} — ${plan.price}/month →
        </button>
        <p style={{ textAlign: "center", fontSize: 12, color: "var(--text3)", marginTop: 10 }}>No hidden fees · Cancel anytime · Instant access</p>
      </div>
    </div>
  );
}

const overlay: React.CSSProperties = {
  position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", backdropFilter: "blur(6px)",
  display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 20,
};
const modal: React.CSSProperties = {
  background: "var(--bg2)", border: "1px solid var(--border2)", borderRadius: 20,
  padding: "28px 28px 24px", width: "100%", maxHeight: "90vh", overflowY: "auto",
};
const closeBtn: React.CSSProperties = {
  color: "var(--text3)", background: "var(--bg3)", border: "1px solid var(--border)", borderRadius: 8,
  width: 34, height: 34, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer",
};
const labelStyle: React.CSSProperties = {
  display: "flex", flexDirection: "column", gap: 6, fontSize: 13, fontWeight: 600, color: "var(--text2)",
};
const inputStyle: React.CSSProperties = {
  background: "var(--bg3)", border: "1.5px solid var(--border2)", borderRadius: 10, padding: "11px 13px",
  color: "var(--text)", fontSize: 15, outline: "none", width: "100%",
};
