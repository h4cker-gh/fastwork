import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Star } from "lucide-react";
import { cn } from "../lib/cn";
import { apiRequest } from "../lib/api";
import { Alert } from "../components/ui/Alert";
import { Avatar } from "../components/ui/Avatar";
import { Button } from "../components/ui/Button";
import { Textarea } from "../components/ui/Textarea";
import { useAuth } from "../features/auth/AuthContext";

type ContractListItem = {
  id: string;
  amountCents: number;
  status: string;
  projectTitle: string;
  deadline: string;
  createdAt: string;
  client: { id: string; name: string; avatarUrl: string | null };
  freelancer: { id: string; name: string; avatarUrl: string | null };
  partner: { id: string; name: string; avatarUrl: string | null };
};

type ReviewResult = {
  id: string;
  rating: number;
  comment: string | null;
  reviewerId: string;
  createdAt: string;
};

export function ReviewsPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [alert, setAlert] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const { data, isLoading } = useQuery<{ contracts: ContractListItem[] }>({
    queryKey: ["contracts", "all"],
    queryFn: async () => {
      const resp = await apiRequest<{ contracts: ContractListItem[] }>("/contracts?role=all");
      return resp;
    },
  });

  const reviewMutation = useMutation({
    mutationFn: async (input: { contractId: string; rating: number; comment?: string }) => {
      await apiRequest<{ review: ReviewResult }>(`/contracts/${input.contractId}/review`, {
        method: "POST",
        body: input,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contracts", "all"] });
      queryClient.invalidateQueries({ queryKey: ["contract-review"] });
      setComment("");
      setAlert({ type: "success", message: "Avaliação enviada com sucesso!" });
      setReviewingId(null);
    },
    onError: (error: Error) => {
      setAlert({ type: "error", message: error.message });
    },
  });

  function handleSubmit(contractId: string, e: React.FormEvent) {
    e.preventDefault();
    reviewMutation.mutate({ contractId, rating, comment: comment.trim() || undefined });
  }

  const completedContracts = data?.contracts.filter((c) => c.status === "COMPLETED") ?? [];

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Avaliações</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Avalie freelancers com quem você trabalhou em projetos concluídos.
        </p>
      </div>

      {alert && (
        <Alert variant={alert.type === "success" ? "success" : "error"}>
          {alert.message}
        </Alert>
      )}

      {isLoading ? (
        <div className="flex h-40 items-center justify-center text-muted-foreground">
          Carregando...
        </div>
      ) : completedContracts.length === 0 ? (
        <div className="rounded-xl border border-dashed p-12 text-center">
          <p className="text-muted-foreground">
            Você ainda não possui projetos concluídos. Conclua um projeto para poder avaliar.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {completedContracts.map((contract) => {
            const isMeClient = user?.id === contract.client.id;
            const isMeFreelancer = user?.id === contract.freelancer.id;
            const partnerName = isMeClient ? contract.freelancer.name : contract.client.name;
            const partnerAvatar = isMeClient ? contract.freelancer.avatarUrl : contract.client.avatarUrl;
            const partnerId = isMeClient ? contract.freelancer.id : contract.client.id;
            const hasExistingReview = contract.freelancer?.id === partnerId;

            return (
              <div key={contract.id} className="overflow-hidden rounded-xl border bg-card">
                {/* Contract header */}
                <div className="flex items-start justify-between gap-4 border-b p-5">
                  <div className="space-y-1">
                    <h2 className="font-semibold text-foreground">{contract.projectTitle}</h2>
                    <p className="text-sm text-muted-foreground">
                      Avaliar: {partnerName}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-success/20 px-3 py-1 text-xs font-medium text-success">
                    Concluído
                  </span>
                </div>

                {/* Review section */}
                <div className="p-5">
                  {/* Check if already reviewed */}
                  {hasExistingReview ? (
                    <p className="text-sm text-muted-foreground">
                      ✓ Você já avaliou este freelancer.
                    </p>
                  ) : reviewingId === contract.id ? (
                    /* Review form */
                    <form
                      onSubmit={(e) => handleSubmit(contract.id, e)}
                      className="space-y-4"
                    >
                      <div className="flex items-center gap-1">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() => setRating(i + 1)}
                            className="transition-colors hover:text-yellow-400"
                          >
                            <Star
                              className={cn(
                                "h-7 w-7",
                                i < rating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground/30",
                              )}
                            />
                          </button>
                        ))}
                      </div>
                      <p className="text-sm text-muted-foreground">{rating} estrela{rating !== 1 ? "s" : ""}</p>
                      <Textarea
                        label="Comentário (opcional)"
                        placeholder="Conte como foi trabalhar com este freelancer..."
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        rows={3}
                      />
                      <div className="flex gap-2">
                        <Button
                          type="submit"
                          variant="primary"
                          isLoading={reviewMutation.isPending}
                        >
                          Enviar avaliação
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          onClick={() => {
                            setReviewingId(null);
                            setRating(5);
                            setComment("");
                          }}
                        >
                          Cancelar
                        </Button>
                      </div>
                    </form>
                  ) : (
                    /* Write review button */
                    <Button
                      variant="primary"
                      onClick={() => {
                        setReviewingId(contract.id);
                        setRating(5);
                        setComment("");
                      }}
                    >
                      <Star className="mr-2 h-4 w-4" />
                      Avaliar freelancer
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
