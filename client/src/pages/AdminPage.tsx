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
  createdAt: string;
}

interface AdminStats {
  totalUsers: number;
  freeUsers: number;
  proUsers: number;
  teamUsers: number;
  totalConversations: number;
  totalMessages: number;
}

const PLAN_COLORS: Record<string, string> = {
  free: "#6b7280",
  pro: "#8b5cf6",
  team: "#06b6d4",
};

const PLAN_LABELS: Record<string, string> = {
  free: "Free",
  pro: "Pro",
  team: "Team",
};

function StatCard({ label, value, sub, color }: { label: string; value: number; sub?: string; color: string }) {
  return (
    <div style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: 16, padding: "20px 24px", display: "flex", flexDirection: "column", gap: 6 }}>
      <div style={{ fontSize: 12, color: "var(--text3)", fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.8 }}>{label}</div>
      <div style={{ fontSize: 32, fontWeight: 800, color }}>{value.toLocaleString()}</div>
      {sub && <div style={{ fontSize: 12, color: "var(--text3)" }}>{sub}</div>}
    </div>
  );
}

export default function AdminPage() {
  const { user, logoutMutation } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [confirmDelete, setConfirmDelete] = useState<AdminUser | null>(null);
  const [editingPlan, setEditingPlan] = useState<{ id: number; plan: string } | null>(null);

  const { data: stats } = useQuery<AdminStats>({
    queryKey: ["/api/admin/stats"],
    queryFn: () => fetch("/api/admin/stats", { credentials: "include" }).then(r => r.json()),
  });

  const { data: users = [], isLoading } = useQuery<AdminUser[]>({
    queryKey: ["/api/admin/users"],
    queryFn: () => fetch("/api/admin/users", { credentials: "include" }).then(r => r.json()),
  });

  const updatePlanMutation = useMutation({
    mutationFn: ({ id, plan }: { id: number; plan: string }) =>
      fetch(`/api/admin/users/${id}/plan`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ plan }),
      }).then(r => r.json()),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/admin/users"] });
      qc.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      setEditingPlan(null);
    },
  });

  const deleteUserMutation = useMutation({
    mutationFn: (id: number) =>
      fetch(`/api/admin/users/${id}`, { method: "DELETE", credentials: "include" }).then(r => r.json()),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/admin/users"] });
      qc.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      setConfirmDelete(null);
    },
  });

  const filtered = users.filter(u =>
    u.username.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  const formatDate = (s: string) => new Date(s).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)", color: "var(--text)", fontFamily: "inherit" }}>
      {/* Header */}
      <div style={{ background: "var(--bg2)", borderBottom: "1px solid var(--border)", padding: "0 32px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 64 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg, #7c3aed, #06b6d4)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 16 }}>Seth AI Admin</div>
            <div style={{ fontSize: 11, color: "var(--text3)" }}>Management Dashboard</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ fontSize: 13, color: "var(--text3)" }}>Logged in as <span style={{ color: "var(--primary)", fontWeight: 600 }}>{user?.email}</span></div>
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

      <div style={{ padding: "32px", maxWidth: 1200, margin: "0 auto" }}>
        {/* Stats */}
        <div style={{ marginBottom: 32 }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16, color: "var(--text)" }}>Overview</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16 }}>
            <StatCard label="Total Users" value={stats?.totalUsers ?? 0} color="var(--primary)" />
            <StatCard label="Free Plan" value={stats?.freeUsers ?? 0} color={PLAN_COLORS.free} sub="Basic tier" />
            <StatCard label="Pro Plan" value={stats?.proUsers ?? 0} color={PLAN_COLORS.pro} sub="$12/mo" />
            <StatCard label="Team Plan" value={stats?.teamUsers ?? 0} color={PLAN_COLORS.team} sub="$39/mo" />
            <StatCard label="Conversations" value={stats?.totalConversations ?? 0} color="#f59e0b" />
            <StatCard label="Messages" value={stats?.totalMessages ?? 0} color="#10b981" />
          </div>
        </div>

        {/* Users Table */}
        <div style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: 16, overflow: "hidden" }}>
          <div style={{ padding: "20px 24px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700 }}>Users ({users.length})</h2>
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by name or email..."
              style={{ padding: "8px 14px", borderRadius: 10, background: "var(--bg3)", border: "1px solid var(--border2)", color: "var(--text)", fontSize: 13, outline: "none", width: 260 }}
            />
          </div>

          {isLoading ? (
            <div style={{ padding: 48, textAlign: "center", color: "var(--text3)" }}>Loading users...</div>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid var(--border)" }}>
                    {["ID", "Username", "Email", "Plan", "Role", "Joined", "Actions"].map(h => (
                      <th key={h} style={{ padding: "12px 20px", textAlign: "left", fontSize: 11, fontWeight: 700, color: "var(--text3)", textTransform: "uppercase", letterSpacing: 0.6, whiteSpace: "nowrap" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((u, i) => (
                    <tr key={u.id} style={{ borderBottom: i < filtered.length - 1 ? "1px solid var(--border)" : "none", transition: "background 0.15s" }}
                      onMouseEnter={e => (e.currentTarget.style.background = "var(--bg3)")}
                      onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
                      <td style={{ padding: "14px 20px", fontSize: 13, color: "var(--text3)" }}>#{u.id}</td>
                      <td style={{ padding: "14px 20px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <div style={{ width: 32, height: 32, borderRadius: "50%", background: "linear-gradient(135deg, #7c3aed40, #06b6d440)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, color: "var(--primary)", flexShrink: 0 }}>
                            {u.username[0].toUpperCase()}
                          </div>
                          <span style={{ fontSize: 14, fontWeight: 600 }}>{u.username}</span>
                        </div>
                      </td>
                      <td style={{ padding: "14px 20px", fontSize: 13, color: "var(--text2)" }}>{u.email}</td>
                      <td style={{ padding: "14px 20px" }}>
                        {editingPlan?.id === u.id ? (
                          <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                            <select
                              value={editingPlan.plan}
                              onChange={e => setEditingPlan({ id: u.id, plan: e.target.value })}
                              style={{ padding: "4px 8px", borderRadius: 6, background: "var(--bg4)", border: "1px solid var(--border2)", color: "var(--text)", fontSize: 12 }}>
                              <option value="free">Free</option>
                              <option value="pro">Pro</option>
                              <option value="team">Team</option>
                            </select>
                            <button onClick={() => updatePlanMutation.mutate({ id: u.id, plan: editingPlan.plan })}
                              style={{ padding: "4px 10px", borderRadius: 6, background: "var(--primary)", color: "white", border: "none", fontSize: 11, cursor: "pointer", fontWeight: 600 }}>
                              Save
                            </button>
                            <button onClick={() => setEditingPlan(null)}
                              style={{ padding: "4px 8px", borderRadius: 6, background: "var(--bg3)", color: "var(--text3)", border: "1px solid var(--border)", fontSize: 11, cursor: "pointer" }}>
                              ✕
                            </button>
                          </div>
                        ) : (
                          <span
                            onClick={() => setEditingPlan({ id: u.id, plan: u.plan })}
                            title="Click to change plan"
                            style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5, background: `${PLAN_COLORS[u.plan]}20`, color: PLAN_COLORS[u.plan], border: `1px solid ${PLAN_COLORS[u.plan]}40`, cursor: "pointer" }}>
                            {PLAN_LABELS[u.plan] ?? u.plan}
                            <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                          </span>
                        )}
                      </td>
                      <td style={{ padding: "14px 20px" }}>
                        {u.isAdmin ? (
                          <span style={{ fontSize: 11, fontWeight: 700, color: "#f59e0b", background: "#f59e0b15", padding: "3px 8px", borderRadius: 20, border: "1px solid #f59e0b40" }}>ADMIN</span>
                        ) : (
                          <span style={{ fontSize: 11, color: "var(--text3)" }}>User</span>
                        )}
                      </td>
                      <td style={{ padding: "14px 20px", fontSize: 12, color: "var(--text3)", whiteSpace: "nowrap" }}>{formatDate(u.createdAt)}</td>
                      <td style={{ padding: "14px 20px" }}>
                        {!u.isAdmin && (
                          <button
                            onClick={() => setConfirmDelete(u)}
                            style={{ padding: "5px 12px", borderRadius: 8, background: "transparent", border: "1px solid #ef444440", color: "#ef4444", fontSize: 12, cursor: "pointer", transition: "all 0.15s" }}
                            onMouseEnter={e => { e.currentTarget.style.background = "#ef444415"; }}
                            onMouseLeave={e => { e.currentTarget.style.background = "transparent"; }}>
                            Delete
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr><td colSpan={7} style={{ padding: 40, textAlign: "center", color: "var(--text3)", fontSize: 14 }}>No users found</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirm Modal */}
      {confirmDelete && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}
          onClick={() => setConfirmDelete(null)}>
          <div style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: 16, padding: 32, maxWidth: 400, width: "90%", boxShadow: "0 24px 80px rgba(0,0,0,0.5)" }}
            onClick={e => e.stopPropagation()}>
            <div style={{ fontSize: 22, fontWeight: 800, marginBottom: 8 }}>Delete User?</div>
            <p style={{ color: "var(--text2)", fontSize: 14, lineHeight: 1.6, marginBottom: 24 }}>
              This will permanently delete <strong style={{ color: "var(--text)" }}>{confirmDelete.username}</strong> ({confirmDelete.email}) and all their conversations. This cannot be undone.
            </p>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button onClick={() => setConfirmDelete(null)}
                style={{ padding: "9px 20px", borderRadius: 10, background: "var(--bg3)", border: "1px solid var(--border)", color: "var(--text)", fontSize: 14, cursor: "pointer" }}>
                Cancel
              </button>
              <button
                onClick={() => deleteUserMutation.mutate(confirmDelete.id)}
                disabled={deleteUserMutation.isPending}
                style={{ padding: "9px 20px", borderRadius: 10, background: "#ef4444", border: "none", color: "white", fontSize: 14, fontWeight: 700, cursor: "pointer" }}>
                {deleteUserMutation.isPending ? "Deleting..." : "Delete User"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
