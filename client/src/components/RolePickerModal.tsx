import { ROLE_META } from "@/lib/roles";
import { RoleIcon } from "@/components/RoleIcon";

const ROLES = [
  { key: "general", desc: "Answer any question on any topic" },
  { key: "writer", desc: "Stories, copy, essays & more" },
  { key: "coder", desc: "Code in any language, debug & review" },
  { key: "business", desc: "Strategy, finance & growth" },
  { key: "researcher", desc: "Deep research & analysis" },
  { key: "language", desc: "Learn or practice any language" },
  { key: "math", desc: "Solve problems step by step" },
];

interface Props {
  currentRole: string;
  onSelect: (role: string) => void;
  onClose: () => void;
}

export default function RolePickerModal({ currentRole, onSelect, onClose }: Props) {
  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 24, animation: "fadeIn 0.15s ease" }}>
      <div onClick={e => e.stopPropagation()} style={{ background: "var(--bg2)", border: "1px solid var(--border2)", borderRadius: 20, padding: 28, width: "100%", maxWidth: 540, boxShadow: "0 40px 80px rgba(0,0,0,0.6)", animation: "fadeUp 0.2s ease" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 800, letterSpacing: "-0.3px" }}>Choose an AI</h2>
            <p style={{ fontSize: 13, color: "var(--text3)", marginTop: 2 }}>Select which assistant you want to talk to</p>
          </div>
          <button onClick={onClose} style={{ color: "var(--text3)", width: 32, height: 32, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 8, transition: "all 0.2s" }}
            onMouseEnter={e => { (e.currentTarget.style.background = "var(--bg4)"); (e.currentTarget.style.color = "var(--text)"); }}
            onMouseLeave={e => { (e.currentTarget.style.background = "transparent"); (e.currentTarget.style.color = "var(--text3)"); }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          {ROLES.map(r => {
            const meta = ROLE_META[r.key];
            const isActive = r.key === currentRole;
            return (
              <button key={r.key} onClick={() => onSelect(r.key)}
                style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 16px", borderRadius: 12, border: `1px solid ${isActive ? meta.color : "var(--border)"}`, background: isActive ? `${meta.color}12` : "var(--bg3)", textAlign: "left", cursor: "pointer", transition: "all 0.2s" }}
                onMouseEnter={e => { if (!isActive) { (e.currentTarget.style.borderColor = meta.color + "60"); (e.currentTarget.style.background = `${meta.color}08`); } }}
                onMouseLeave={e => { if (!isActive) { (e.currentTarget.style.borderColor = "var(--border)"); (e.currentTarget.style.background = "var(--bg3)"); } }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: `${meta.color}18`, border: `1px solid ${meta.color}40`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <RoleIcon icon={meta.icon} color={meta.color} size={17} />
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: isActive ? meta.color : "var(--text)", marginBottom: 2 }}>{meta.name}</div>
                  <div style={{ fontSize: 11, color: "var(--text3)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.desc}</div>
                </div>
                {isActive && <div style={{ marginLeft: "auto", width: 7, height: 7, borderRadius: "50%", background: meta.color, flexShrink: 0 }} />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
