import type { Role } from "../types";

interface Props {
  roles: Role[];
  onSelect: (role: Role) => void;
}

export default function RoleSelector({ roles, onSelect }: Props) {
  return (
    <div className="role-selector">
      <header className="selector-header">
        <div className="on-air-badge">
          <span className="on-air-dot" />
          <span>ON AIR</span>
        </div>
        <h1 className="selector-title">TV Studio AI</h1>
        <p className="selector-subtitle">
          Choose a crew member to talk to. Each one is an AI trained to speak,
          think, and advise like a real TV studio professional.
        </p>
      </header>

      <div className="roles-grid">
        {roles.map((role, i) => (
          <button
            key={role.key}
            className="role-card"
            onClick={() => onSelect(role)}
            style={{ animationDelay: `${i * 60}ms` }}
          >
            <div
              className="role-card-glow"
              style={{ background: role.glow }}
            />
            <div className="role-card-header">
              <span className="role-emoji">{role.emoji}</span>
              <div
                className="role-color-bar"
                style={{ background: role.color }}
              />
            </div>
            <div className="role-card-body">
              <p className="role-title" style={{ color: role.color }}>
                {role.title}
              </p>
              <h3 className="role-name">{role.name}</h3>
              <p className="role-description">{role.description}</p>
              <div className="role-traits">
                {role.traits.map((trait) => (
                  <span key={trait} className="trait-tag">
                    {trait}
                  </span>
                ))}
              </div>
            </div>
            <div className="role-card-footer">
              <span className="talk-btn" style={{ color: role.color }}>
                Start conversation →
              </span>
            </div>
          </button>
        ))}
      </div>

      <style>{`
        .role-selector {
          min-height: 100vh;
          padding: 48px 24px 80px;
          max-width: 1100px;
          margin: 0 auto;
        }

        .selector-header {
          text-align: center;
          margin-bottom: 56px;
        }

        .on-air-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: rgba(230, 57, 70, 0.12);
          border: 1px solid rgba(230, 57, 70, 0.3);
          border-radius: 20px;
          padding: 6px 14px;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 2px;
          color: #e63946;
          margin-bottom: 24px;
        }

        .selector-title {
          font-size: clamp(32px, 6vw, 56px);
          font-weight: 700;
          letter-spacing: -1px;
          background: linear-gradient(135deg, #f0f0ff 0%, #9090b0 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          margin-bottom: 16px;
        }

        .selector-subtitle {
          font-size: 16px;
          color: var(--text-secondary);
          max-width: 520px;
          margin: 0 auto;
          line-height: 1.6;
        }

        .roles-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 20px;
        }

        .role-card {
          position: relative;
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: 16px;
          padding: 28px;
          text-align: left;
          transition: all 0.25s ease;
          overflow: hidden;
          animation: fadeIn 0.4s ease both;
          display: flex;
          flex-direction: column;
          gap: 0;
        }

        .role-card:hover {
          border-color: var(--border-bright);
          background: var(--bg-card-hover);
          transform: translateY(-3px);
        }

        .role-card-glow {
          position: absolute;
          inset: 0;
          opacity: 0;
          transition: opacity 0.3s ease;
          border-radius: 16px;
          pointer-events: none;
        }

        .role-card:hover .role-card-glow {
          opacity: 0.06;
        }

        .role-card-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 20px;
        }

        .role-emoji {
          font-size: 36px;
          line-height: 1;
        }

        .role-color-bar {
          width: 4px;
          height: 36px;
          border-radius: 2px;
          opacity: 0.7;
        }

        .role-card-body {
          flex: 1;
        }

        .role-title {
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 1.5px;
          text-transform: uppercase;
          margin-bottom: 6px;
        }

        .role-name {
          font-size: 22px;
          font-weight: 700;
          color: var(--text-primary);
          margin-bottom: 12px;
          letter-spacing: -0.3px;
        }

        .role-description {
          font-size: 14px;
          color: var(--text-secondary);
          line-height: 1.6;
          margin-bottom: 18px;
        }

        .role-traits {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          margin-bottom: 20px;
        }

        .trait-tag {
          font-size: 11px;
          font-weight: 500;
          color: var(--text-muted);
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid var(--border);
          border-radius: 6px;
          padding: 3px 9px;
        }

        .role-card-footer {
          border-top: 1px solid var(--border);
          padding-top: 16px;
          margin-top: 4px;
        }

        .talk-btn {
          font-size: 13px;
          font-weight: 600;
          transition: opacity 0.2s;
        }

        .role-card:hover .talk-btn {
          opacity: 0.85;
        }
      `}</style>
    </div>
  );
}
