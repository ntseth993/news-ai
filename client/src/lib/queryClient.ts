import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60,
      retry: false,
    },
  },
});

export async function apiRequest(method: string, path: string, body?: unknown) {
  let res: Response;
  try {
    res = await fetch(path, {
      method,
      headers: body ? { "Content-Type": "application/json" } : {},
      body: body ? JSON.stringify(body) : undefined,
      credentials: "include",
    });
  } catch {
    throw new Error("Cannot reach the server. Please try again in a moment.");
  }
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: `Server error (${res.status}). Please try again.` }));
    throw new Error(err.error || `Server error (${res.status})`);
  }
  return res.json();
}
