import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";

interface AdminUser {
  id: number;
  username: string;
  email: string;
  plan: string;
  isAdmin: boolean;
  promptLimit: number;
  canUploadImages: boolean;
  createdAt: string;
}

interface AdminStats {
  totalUsers: number;
  freeUsers: number;
  proUsers: number;
  teamUsers: number;
  totalConversations: number;
  totalMessages: number;
  adminUsers: number;
}

const PLAN_COLORS: Record<string, string> = {
  free: "#6b7280",
  pro: "#8b5cf6",
  team: "#06b6d4",
};

function StatCard({ label, value, sub, color, icon }: { label: string; value: number | string; sub?: string; color: string; icon?: string }) {
  return (
    <div style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: 16, padding: "20px 24px", display: "flex", flexDirection: "column", gap: 6 }}>
      {icon && <div style={{ fontSize: 22, marginBottom: 2 }}>{icon}</div>}
      <div style={{ fontSize: 11, color: "var(--text3)", fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.8 }}>{label}</div>
      <div style={{ fontSize: 30, fontWeight: 800, color }}>{typeof value === "number" ? value.toLocaleString() : value}</div>
      {sub && <div style={{ fontSize: 12, color: "var(--text3)" }}>{sub}</div>}
    </div>
  );
}

// Inline editable cell for prompt limit
function PromptLimitCell({ user, onSave }: { user: AdminUser; onSave: (id: number, limit: number) => void }) {
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState(String(user.promptLimit));

  const commit = () => {
    const n = parseInt(val);
    if (!isNaN(n) && n >= -1) {
      onSave(user.id, n);
    } else {
      setVal(String(user.promptLimit));
    }
    setEditing(false);
  };

  if (editing) {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
        <input
          autoFocus
          type="number"
          min={-1}
          value={val}
          onChange={e => setVal(e.target.value)}
          onBlur={commit}
          onKeyDown={e => { if (e.key === "Enter") commit(); if (e.key === "Escape") { setVal(String(user.promptLimit)); setEditing(false); } }}
          style={{ width: 72, padding: "4px 8px", borderRadius: 6, background: "var(--bg4)", border: "1px solid var(--primary)", color: "var(--text)", fontSize: 13, outline: "none" }}
        />
        <span style={{ fontSize: 11, color: "var(--text3)" }}>(-1=∞)</span>
      </div>
    );
  }

  return (
    <span
      onClick={() => { setVal(String(user.promptLimit)); setEditing(true); }}
      title="Click to edit"
      style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: "pointer", background: user.promptLimit === -1 ? "#10b98120" : "#f59e0b20", color: user.promptLimit === -1 ? "#10b981" : "#f59e0b", border: `1px solid ${user.promptLimit === -1 ? "#10b98140" : "#f59e0b40"}` }}>
      {user.promptLimit === -1 ? "Unlimited" : `${user.promptLimit}/day`}
      <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
    </span>
  );
}

// Inline plan selector
function PlanCell({ user, onSave }: { user: AdminUser; onSave: (id: number, plan: string) => void }) {
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState(user.plan);

  if (editing) {
    return (
      <div style={{ display: "flex", gap: 5, alignItems: "center" }}>
        <select
          autoFocus
          value={val}
          onChange={e => setVal(e.target.value)}
          style={{ padding: "4px 8px", borderRadius: 6, background: "var(--bg4)", border: "1px solid var(--border2)", color: "var(--text)", fontSize: 12 }}>
          <option value="free">Free</option>
          <option value="pro">Pro</option>
          <option value="team">Team</option>
        </select>
        <button onClick={() => { onSave(user.id, val); setEditing(false); }}
          style={{ padding: "4px 10px", borderRadius: 6, background: "var(--primary)", color: "white", border: "none", fontSize: 11, cursor: "pointer", fontWeight: 600 }}>Save</button>
        <button onClick={() => setEditing(false)}
          style={{ padding: "4px 8px", borderRadius: 6, background: "var(--bg3)", color: "var(--text3)", border: "1px solid var(--border)", fontSize: 11, cursor: "pointer" }}>✕</button>
      </div>
    );
  }

  return (
    <span onClick={() => { setVal(user.plan); setEditing(true); }} title="Click to change plan"
      style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5, background: `${PLAN_COLORS[user.plan] ?? "#6b7280"}20`, color: PLAN_COLORS[user.plan] ?? "#6b7280", border: `1px solid ${PLAN_COLORS[user.plan] ?? "#6b7280"}40`, cursor: "pointer" }}>
      {user.plan}
      <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
    </span>
  );
}

export default function AdminPage() {
  const { user, logoutMutation } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [confirmDelete, setConfirmDelete] = useState<AdminUser | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  const { data: stats } = useQuery<AdminStats>({
    queryKey: ["/api/admin/stats"],
    queryFn: () => fetch("/api/admin/stats", { credentials: "include" }).then(r => r.json()),
  });

  const { data: users = [], isLoading } = useQuery<AdminUser[]>({
    queryKey: ["/api/admin/users"],
    queryFn: () => fetch("/api/admin/users", { credentials: "include" }).then(r => r.json()),
  });

  const updateUserMutation = useMutation({
    mutationFn: ({ id, updates }: { id: number; updates: Record<string, any> }) =>
      fetch(`/api/admin/users/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(updates),
      }).then(r => r.json()),
    onSuccess: (data) => {
      if (data.ok) {
        qc.invalidateQueries({ queryKey: ["/api/admin/users"] });
        qc.invalidateQueries({ queryKey: ["/api/admin/stats"] });
        showToast("User updated successfully");
      }
    },
  });

  const deleteUserMutation = useMutation({
    mutationFn: (id: number) =>
      fetch(`/api/admin/users/${id}`, { method: "DELETE", credentials: "include" }).then(r => r.json()),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/admin/users"] });
      qc.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      setConfirmDelete(null);
      showToast("User deleted");
    },
  });

  const filtered = users.filter(u =>
    u.username.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  const formatDate = (s: string) => new Date(s).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)", color: "var(--text)", fontFamily: "inherit" }}>

      {/* Toast */}
      {toast && (
        <div style={{ position: "fixed", top: 20, right: 20, zIndex: 2000, background: "var(--primary)", color: "white", padding: "10px 20px", borderRadius: 12, fontSize: 14, fontWeight: 600, boxShadow: "0 8px 32px rgba(0,0,0,0.4)", animation: "fadeIn 0.2s" }}>
          {toast}
        </div>
      )}

      {/* Header */}
      <div style={{ background: "var(--bg2)", borderBottom: "1px solid var(--border)", padding: "0 32px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 64, position: "sticky", top: 0, zIndex: 100 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg, #7c3aed, #06b6d4)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 16 }}>Seth AI — Admin Panel</div>
            <div style={{ fontSize: 11, color: "var(--text3)" }}>Full site control</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ fontSize: 13, color: "var(--text3)" }}>
            Signed in as <span style={{ color: "var(--primary)", fontWeight: 600 }}>{user?.email}</span>
          </div>
          <button onClick={() => navigate("/chat")}
            style={{ padding: "7px 16px", borderRadius: 8, background: "var(--bg3)", border: "1px solid var(--border)", color: "var(--text2)", fontSize: 13, cursor: "pointer" }}>
            ← Back to App
          </button>
          <button onClick={() => logoutMutation.mutate()}
            style={{ padding: "7px 16px", borderRadius: 8, background: "transparent", border: "1px solid var(--border2)", color: "var(--text3)", fontSize: 13, cursor: "pointer" }}>
            Logout
          </button>
        </div>
      </div>

      <div style={{ padding: "32px", maxWidth: 1400, margin: "0 auto" }}>

        {/* Stats */}
        <div style={{ marginBottom: 36 }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16, color: "var(--text)" }}>Site Overview</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 14 }}>
            <StatCard label="Total Users" value={stats?.totalUsers ?? 0} color="var(--primary)" icon="👥" />
            <StatCard label="Admins" value={stats?.adminUsers ?? 0} color="#f59e0b" icon="🛡️" sub="With full access" />
            <StatCard label="Free Plan" value={stats?.freeUsers ?? 0} color={PLAN_COLORS.free} icon="🆓" />
            <StatCard label="Pro Plan" value={stats?.proUsers ?? 0} color={PLAN_COLORS.pro} icon="⚡" sub="$12/mo" />
            <StatCard label="Team Plan" value={stats?.teamUsers ?? 0} color={PLAN_COLORS.team} icon="🏆" sub="$39/mo" />
            <StatCard label="Conversations" value={stats?.totalConversations ?? 0} color="#f59e0b" icon="💬" />
            <StatCard label="Messages" value={stats?.totalMessages ?? 0} color="#10b981" icon="📨" />
          </div>
        </div>

        {/* Legend */}
        <div style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: 12, padding: "14px 20px", marginBottom: 24, display: "flex", gap: 32, flexWrap: "wrap", alignItems: "center" }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: "var(--text3)", textTransform: "uppercase", letterSpacing: 0.5 }}>Quick Actions Guide:</span>
          <span style={{ fontSize: 12, color: "var(--text2)" }}>🟣 <strong>Plan badge</strong> — click to change plan</span>
          <span style={{ fontSize: 12, color: "var(--text2)" }}>🟢 <strong>Prompt limit</strong> — click to set daily limit (-1 = unlimited)</span>
          <span style={{ fontSize: 12, color: "var(--text2)" }}>📷 <strong>Image toggle</strong> — allow/block image uploads</span>
          <span style={{ fontSize: 12, color: "var(--text2)" }}>🛡️ <strong>Admin toggle</strong> — promote or demote to admin</span>
          <span style={{ fontSize: 12, color: "var(--text2)" }}>🗑️ <strong>Delete</strong> — permanently remove user</span>
        </div>

        {/* Users Table */}
        <div style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: 16, overflow: "hidden" }}>
          <div style={{ padding: "18px 24px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700 }}>
              Users <span style={{ color: "var(--text3)", fontWeight: 400, fontSize: 14 }}>({filtered.length} of {users.length})</span>
            </h2>
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by name or email..."
              style={{ padding: "8px 14px", borderRadius: 10, background: "var(--bg3)", border: "1px solid var(--border2)", color: "var(--text)", fontSize: 13, outline: "none", width: 280 }}
            />
          </div>

          {isLoading ? (
            <div style={{ padding: 48, textAlign: "center", color: "var(--text3)" }}>Loading users...</div>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid var(--border)" }}>
                    {["#", "User", "Email", "Plan", "Prompt Limit", "Images", "Admin", "Joined", "Actions"].map(h => (
                      <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: 11, fontWeight: 700, color: "var(--text3)", textTransform: "uppercase", letterSpacing: 0.6, whiteSpace: "nowrap" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((u, i) => (
                    <tr key={u.id}
                      style={{ borderBottom: i < filtered.length - 1 ? "1px solid var(--border)" : "none", transition: "background 0.15s" }}
                      onMouseEnter={e => (e.currentTarget.style.background = "var(--bg3)")}
                      onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>

                      {/* ID */}
                      <td style={{ padding: "14px 16px", fontSize: 12, color: "var(--text3)" }}>#{u.id}</td>

                      {/* Username */}
                      <td style={{ padding: "14px 16px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <div style={{ width: 32, height: 32, borderRadius: "50%", background: u.isAdmin ? "linear-gradient(135deg, #f59e0b40, #ef444440)" : "linear-gradient(135deg, #7c3aed40, #06b6d440)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, color: u.isAdmin ? "#f59e0b" : "var(--primary)", flexShrink: 0 }}>
                            {u.username[0].toUpperCase()}
                          </div>
                          <div>
                            <div style={{ fontSize: 14, fontWeight: 600 }}>{u.username}</div>
                            {u.isAdmin && <div style={{ fontSize: 10, color: "#f59e0b", fontWeight: 700 }}>ADMIN</div>}
                          </div>
                        </div>
                      </td>

                      {/* Email */}
                      <td style={{ padding: "14px 16px", fontSize: 13, color: "var(--text2)" }}>{u.email}</td>

                      {/* Plan */}
                      <td style={{ padding: "14px 16px" }}>
                        <PlanCell user={u} onSave={(id, plan) => updateUserMutation.mutate({ id, updates: { plan } })} />
                      </td>

                      {/* Prompt Limit */}
                      <td style={{ padding: "14px 16px" }}>
                        <PromptLimitCell user={u} onSave={(id, promptLimit) => updateUserMutation.mutate({ id, updates: { promptLimit } })} />
                      </td>

                      {/* Image Uploads Toggle */}
                      <td style={{ padding: "14px 16px" }}>
                        <button
                          onClick={() => updateUserMutation.mutate({ id: u.id, updates: { canUploadImages: !u.canUploadImages } })}
                          title={u.canUploadImages ? "Click to disable image uploads" : "Click to enable image uploads"}
                          style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "4px 12px", borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: "pointer", border: "none", transition: "all 0.2s", background: u.canUploadImages ? "#10b98120" : "#ef444420", color: u.canUploadImages ? "#10b981" : "#ef4444", border: `1px solid ${u.canUploadImages ? "#10b98140" : "#ef444440"}` as any }}>
                          {u.canUploadImages ? "✓ Allowed" : "✗ Blocked"}
                        </button>
                      </td>

                      {/* Admin Toggle */}
                      <td style={{ padding: "14px 16px" }}>
                        {u.id === (user as any)?.id ? (
                          <span style={{ fontSize: 11, fontWeight: 700, color: "#f59e0b", background: "#f59e0b15", padding: "3px 10px", borderRadius: 20, border: "1px solid #f59e0b40" }}>YOU</span>
                        ) : (
                          <button
                            onClick={() => updateUserMutation.mutate({ id: u.id, updates: { isAdmin: !u.isAdmin } })}
                            title={u.isAdmin ? "Revoke admin" : "Promote to admin"}
                            style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "4px 12px", borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: "pointer", transition: "all 0.2s", background: u.isAdmin ? "#f59e0b20" : "var(--bg3)", color: u.isAdmin ? "#f59e0b" : "var(--text3)", border: `1px solid ${u.isAdmin ? "#f59e0b40" : "var(--border)"}` }}>
                            {u.isAdmin ? "🛡️ Admin" : "User"}
                          </button>
                        )}
                      </td>

                      {/* Joined */}
                      <td style={{ padding: "14px 16px", fontSize: 12, color: "var(--text3)", whiteSpace: "nowrap" }}>{formatDate(u.createdAt)}</td>

                      {/* Actions */}
                      <td style={{ padding: "14px 16px" }}>
                        {u.id !== (user as any)?.id ? (
                          <button
                            onClick={() => setConfirmDelete(u)}
                            style={{ padding: "5px 14px", borderRadius: 8, background: "transparent", border: "1px solid #ef444440", color: "#ef4444", fontSize: 12, cursor: "pointer", transition: "all 0.15s", whiteSpace: "nowrap" }}
                            onMouseEnter={e => { e.currentTarget.style.background = "#ef444415"; }}
                            onMouseLeave={e => { e.currentTarget.style.background = "transparent"; }}>
                            Delete
                          </button>
                        ) : (
                          <span style={{ fontSize: 12, color: "var(--text3)", padding: "5px 0" }}>—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr>
                      <td colSpan={9} style={{ padding: 48, textAlign: "center", color: "var(--text3)", fontSize: 14 }}>
                        {search ? `No users matching "${search}"` : "No users found"}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Footer note */}
        <div style={{ marginTop: 20, fontSize: 12, color: "var(--text3)", textAlign: "center" }}>
          All changes take effect immediately. Prompt limits are enforced per calendar day (UTC).
        </div>
      </div>

      {/* Delete Confirm Modal */}
      {confirmDelete && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}
          onClick={() => setConfirmDelete(null)}>
          <div style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: 20, padding: 36, maxWidth: 420, width: "90%", boxShadow: "0 24px 80px rgba(0,0,0,0.5)" }}
            onClick={e => e.stopPropagation()}>
            <div style={{ width: 52, height: 52, borderRadius: 14, background: "#ef444420", border: "1px solid #ef444440", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 20 }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>
            </div>
            <div style={{ fontSize: 22, fontWeight: 800, marginBottom: 10 }}>Delete User?</div>
            <p style={{ color: "var(--text2)", fontSize: 14, lineHeight: 1.65, marginBottom: 28 }}>
              This will permanently delete <strong style={{ color: "var(--text)" }}>{confirmDelete.username}</strong>{" "}
              <span style={{ color: "var(--text3)" }}>({confirmDelete.email})</span> and all their conversations and messages. This cannot be undone.
            </p>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button onClick={() => setConfirmDelete(null)}
                style={{ padding: "10px 22px", borderRadius: 10, background: "var(--bg3)", border: "1px solid var(--border)", color: "var(--text)", fontSize: 14, cursor: "pointer", fontWeight: 500 }}>
                Cancel
              </button>
              <button
                onClick={() => deleteUserMutation.mutate(confirmDelete.id)}
                disabled={deleteUserMutation.isPending}
                style={{ padding: "10px 22px", borderRadius: 10, background: "#ef4444", border: "none", color: "white", fontSize: 14, fontWeight: 700, cursor: "pointer", opacity: deleteUserMutation.isPending ? 0.7 : 1 }}>
                {deleteUserMutation.isPending ? "Deleting..." : "Delete User"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
