import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  plan: string;
  isAdmin: boolean;
}

export function useAuth() {
  const qc = useQueryClient();

  const { data: user, isLoading } = useQuery<AuthUser | null>({
    queryKey: ["/api/user"],
    queryFn: () => fetch("/api/user", { credentials: "include" }).then((r) => (r.ok ? r.json() : null)),
    staleTime: Infinity,
  });

  const loginMutation = useMutation({
    mutationFn: (data: { email: string; password: string }) => apiRequest("POST", "/api/login", data),
    onSuccess: (user) => qc.setQueryData(["/api/user"], user),
  });

  const registerMutation = useMutation({
    mutationFn: (data: { username: string; email: string; password: string }) => apiRequest("POST", "/api/register", data),
    onSuccess: (user) => qc.setQueryData(["/api/user"], user),
  });

  const logoutMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/logout"),
    onSuccess: () => {
      qc.setQueryData(["/api/user"], null);
      qc.clear();
    },
  });

  return { user, isLoading, loginMutation, registerMutation, logoutMutation };
}
