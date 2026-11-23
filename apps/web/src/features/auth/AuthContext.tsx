// Made by Hexo
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { AuthUser, LoginInput, RegisterInput } from "@fastwork/shared";
import { createContext, useContext, type PropsWithChildren } from "react";
import { ApiError, apiRequest } from "../../lib/api";
import { showToast } from "../../components/ui/Toast";

const AUTH_QUERY_KEY = ["auth", "me"] as const;

type AuthContextValue = {
  user: AuthUser | null;
  isLoading: boolean;
  login: (input: LoginInput) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (user: AuthUser) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

/** Loads the current session, returning null when the visitor is not signed in. */
async function fetchCurrentUser(): Promise<AuthUser | null> {
  try {
    const { user } = await apiRequest<{ user: AuthUser }>("/auth/me");
    return user;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      return null;
    }

    throw error;
  }
}

/** Provides the authenticated user and session actions to the application. */
export function AuthProvider({ children }: PropsWithChildren) {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: AUTH_QUERY_KEY,
    queryFn: fetchCurrentUser,
    staleTime: 60_000,
  });

  const user = data ?? null;

  async function login(input: LoginInput) {
    const result = await apiRequest<{ user: AuthUser }>("/auth/login", {
      method: "POST",
      body: input,
    });

    queryClient.setQueryData(AUTH_QUERY_KEY, result.user);
    showToast({ variant: "success", title: "Login realizado!", description: "Bem-vindo de volta." });
  }

  async function register(input: RegisterInput) {
    const result = await apiRequest<{ user: AuthUser }>("/auth/register", {
      method: "POST",
      body: input,
    });

    queryClient.setQueryData(AUTH_QUERY_KEY, result.user);
    showToast({ variant: "success", title: "Conta criada!", description: "Sua conta foi criada com sucesso." });
  }

  function updateUser(nextUser: AuthUser) {
    queryClient.setQueryData(AUTH_QUERY_KEY, nextUser);
  }

  async function logout() {
    await apiRequest<void>("/auth/logout", { method: "POST" });

    queryClient.setQueryData(AUTH_QUERY_KEY, null);
    queryClient.removeQueries({
      predicate: (query) => query.queryKey[0] !== "auth",
    });
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

/** Reads the authentication context. Must be used inside AuthProvider. */
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }

  return context;
}
