// Made by Hexo
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { User, Users, Trash2, Database, CheckCircle2, Search, Plus } from "lucide-react";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/Card";
import { PageHeader } from "../components/ui/PageHeader";
import { apiRequest } from "../lib/api";
import { cn } from "../lib/cn";

interface User {
  id: string;
  name: string;
  email: string;
  role: "USER" | "ADMIN";
  createdAt: string;
}

interface TestUserData {
  name: string;
  email: string;
  password: string;
}

export function AdminPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [newUser, setNewUser] = useState<TestUserData>({ name: "", email: "", password: "" });
  const queryClient = useQueryClient();

  const { data: users, isLoading } = useQuery({
    queryKey: ["admin", "users"],
    queryFn: async () => {
      const res = await apiRequest<{ users: User[] }>("/admin/users");
      return res;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (userId: string) => {
      await apiRequest(`/admin/users/${userId}`, { method: "DELETE" });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      toast.success("Usuário removido com sucesso!");
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Erro ao remover usuário");
    },
  });

  const createTestUserMutation = useMutation({
    mutationFn: async (data: TestUserData) => {
      await apiRequest("/admin/create-test-user", {
        method: "POST",
        body: data,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      toast.success("Usuário de teste criado!");
      setNewUser({ name: "", email: "", password: "" });
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Erro ao criar usuário");
    },
  });

  const filteredUsers = users?.users.filter(
    (u: User) =>
      u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCreateTestUser = () => {
    if (!newUser.name || !newUser.email || !newUser.password) {
      toast.warning("Preencha todos os campos");
      return;
    }
    createTestUserMutation.mutate(newUser);
  };

  return (
    <div className="space-y-6 pb-6">
      <PageHeader
        title={
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-gradient-to-br from-amber-500 to-amber-600 p-2">
              <Database className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-display font-bold tracking-tight text-foreground sm:text-3xl">
                Painel Administrativo
              </h1>
              <p className="text-sm text-muted-foreground sm:text-base">
                Gerencie usuários e dados do sistema
              </p>
            </div>
          </div>
        }
        actions={
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">
              Total: {users?.users.length ?? 0} usuários
            </span>
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Users Card */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-amber-700 dark:text-amber-400">
              <Users className="h-5 w-5" />
              Usuários
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-2">
              <Search className="h-4 w-4 text-muted-foreground" />
              <Input
                label="Buscar usuários"
                placeholder="Nome ou e-mail..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-1"
              />
            </div>

            {isLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div
                    key={i}
                    className="animate-pulse rounded-xl border border-border bg-card p-4"
                  >
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 shrink-0 rounded-full bg-muted" />
                      <div className="flex-1 space-y-2">
                        <div className="h-4 w-3/4 rounded bg-muted" />
                        <div className="h-3 w-1/2 rounded bg-muted" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredUsers && filteredUsers.length > 0 ? (
              <div className="space-y-3">
                {filteredUsers.map((user: User) => (
                  <div
                    key={user.id}
                    className={cn(
                      "flex items-center justify-between rounded-xl border bg-card p-4 transition-colors hover:border-amber-300",
                      user.role === "ADMIN" && "border-amber-200 bg-amber-50 dark:bg-amber-900/10",
                    )}
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-semibold text-muted-foreground">
                        {user.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-semibold text-foreground">
                          {user.name}{" "}
                          {user.role === "ADMIN" && (
                            <span className="ml-2 rounded bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700 dark:bg-amber-900/50 dark:text-amber-400">
                              Admin
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-muted-foreground">{user.email}</p>
                        <p className="text-xs text-muted-foreground">
                          Criado em {new Date(user.createdAt).toLocaleDateString("pt-BR")}
                        </p>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        if (window.confirm(`Remover ${user.name}?`)) {
                          deleteMutation.mutate(user.id);
                        }
                      }}
                      isLoading={deleteMutation.isPending}
                      disabled={user.role === "ADMIN"}
                      className="text-rose-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="rounded-full bg-muted p-4 text-muted-foreground">
                  <Search className="h-8 w-8" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-foreground">Nenhum usuário encontrado</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Tente buscar por outro nome ou e-mail
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Create Test User Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-amber-700 dark:text-amber-400">
              <Plus className="h-5 w-5" />
              Criar Usuário de Teste
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              label="Nome"
              placeholder="Ex: João da Silva"
              value={newUser.name}
              onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
            />

            <Input
              label="E-mail"
              type="email"
              placeholder="Ex: joao@exemplo.com"
              value={newUser.email}
              onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
            />

            <Input
              label="Senha"
              type="password"
              placeholder="Mínimo 6 caracteres"
              value={newUser.password}
              onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
            />

            <div className="rounded-lg bg-amber-50 p-4 dark:bg-amber-900/20">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <div className="space-y-1 text-xs text-muted-foreground">
                  <p>O usuário será criado com as seguintes configurações:</p>
                  <ul className="list-disc pl-3">
                    <li>Role: Usuário padrão</li>
                    <li>Avatar: Geração automática</li>
                    <li>Saldo inicial: R$ 0,00</li>
                  </ul>
                </div>
              </div>
            </div>

            <Button
              type="button"
              onClick={handleCreateTestUser}
              isLoading={createTestUserMutation.isPending}
              className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700"
            >
              <Plus className="mr-2 h-4 w-4" />
              Criar Usuário
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default AdminPage;
