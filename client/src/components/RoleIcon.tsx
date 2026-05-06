export function RoleIcon({ icon, color, size = 20 }: { icon: string; color: string; size?: number }) {
  const s = { width: size, height: size, color };
  const w = 2;
  switch (icon) {
    case "sparkles":   return <svg style={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w}><path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3z"/><path d="M19 15l.75 2.25L22 18l-2.25.75L19 21l-.75-2.25L16 18l2.25-.75L19 15z"/><path d="M5 3l.5 1.5L7 5l-1.5.5L5 7l-.5-1.5L3 5l1.5-.5L5 3z"/></svg>;
    case "pencil":     return <svg style={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w}><path d="M17 3a2.828 2.828 0 114 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg>;
    case "code":       return <svg style={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w}><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>;
    case "briefcase":  return <svg style={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w}><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2"/><line x1="12" y1="12" x2="12" y2="12"/></svg>;
    case "search":     return <svg style={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w}><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>;
    case "globe":      return <svg style={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w}><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/></svg>;
    case "calculator": return <svg style={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w}><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="10" x2="8" y2="10"/><line x1="12" y1="10" x2="12" y2="10"/><line x1="16" y1="10" x2="16" y2="10"/><line x1="8" y1="14" x2="8" y2="14"/><line x1="12" y1="14" x2="12" y2="14"/><line x1="16" y1="14" x2="16" y2="14"/><line x1="8" y1="18" x2="16" y2="18"/></svg>;
    default:           return <svg style={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w}><circle cx="12" cy="12" r="10"/></svg>;
  }
}
