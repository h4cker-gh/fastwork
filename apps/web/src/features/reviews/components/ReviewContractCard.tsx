import type { ContractListItem } from "@fastwork/shared";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Star } from "lucide-react";
import { useState } from "react";
import { Alert } from "../../../components/ui/Alert";
import { Avatar } from "../../../components/ui/Avatar";
import { Button } from "../../../components/ui/Button";
import { Textarea } from "../../../components/ui/Textarea";
import { showToast } from "../../../components/ui/Toast";
import { useAuth } from "../../auth/AuthContext";
import { ApiError, apiRequest } from "../../../lib/api";
import { formatDate } from "../../../lib/formatters";
import { StarRating } from "./StarRating";
import type { ContractReview } from "../types";

type ReviewContractCardProps = {
  contract: ContractListItem;
};

/** Completed contract card that reads or writes the signed-in user's review. */
export function ReviewContractCard({ contract }: ReviewContractCardProps) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [feedback, setFeedback] = useState<{ type: "error" | "success"; message: string } | null>(
    null,
  );

  const reviewQuery = useQuery({
    queryKey: ["contract-review", contract.id],
    queryFn: async () => {
      const response = await apiRequest<{ reviews: ContractReview[] }>(
        `/contracts/${contract.id}/review`,
      );
      return response.reviews;
    },
  });

  const submitReview = useMutation({
    mutationFn: async () =>
      apiRequest<{ review: ContractReview }>(`/contracts/${contract.id}/review`, {
        method: "POST",
        body: { rating, comment: comment.trim() || undefined },
      }),
    onSuccess: () => {
      setComment("");
      setFeedback({ type: "success", message: "Avaliação enviada com sucesso." });
      void queryClient.invalidateQueries({ queryKey: ["contract-review", contract.id] });
      showToast({ variant: "success", title: "Avaliação enviada" });
    },
    onError: (error) => {
      const message =
        error instanceof ApiError ? error.message : "Não foi possível enviar a avaliação.";
      setFeedback({ type: "error", message });
      showToast({ variant: "error", title: "Falha ao avaliar", description: message });
    },
  });

  const reviews = reviewQuery.data ?? [];
  const myReview = reviews.find((review) => review.authorId === user?.id);
  const partnerReview = reviews.find((review) => review.authorId !== user?.id);
  const isLoading = reviewQuery.isLoading;

  return (
    <article className="rounded-2xl border border-border bg-card">
      <header className="flex flex-col gap-3 border-b border-border p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar name={contract.partner.name} src={contract.partner.avatarUrl} size="md" />
          <div className="min-w-0">
            <h2 className="truncate font-semibold text-foreground">{contract.projectTitle}</h2>
            <p className="truncate text-sm text-muted-foreground">
              Avaliar {contract.partner.name}
            </p>
          </div>
        </div>
        <span className="shrink-0 self-start rounded-full bg-success/15 px-2.5 py-1 text-xs font-medium text-success ring-1 ring-inset ring-success/25 sm:self-auto">
          Concluído em {formatDate(contract.createdAt)}
        </span>
      </header>

      <div className="p-5">
        {isLoading ? (
          <div className="h-16 animate-pulse rounded-xl bg-surface" aria-hidden="true" />
        ) : (
          <div className="space-y-5">
            {partnerReview && (
              <div className="rounded-xl bg-surface p-4 ring-1 ring-inset ring-border">
                <p className="text-sm font-medium text-foreground">
                  Avaliação de {contract.partner.name}
                </p>
                <div className="mt-2">
                  <StarRating rating={partnerReview.rating} readOnly label="Nota recebida" />
                </div>
                {partnerReview.comment && (
                  <p className="mt-2 break-words text-sm leading-6 text-muted-foreground">
                    {partnerReview.comment}
                  </p>
                )}
                <p className="mt-2 text-xs text-muted-foreground">
                  Avaliado em {formatDate(partnerReview.createdAt)}
                </p>
              </div>
            )}

            {myReview ? (
              <div className="space-y-2">
                <p className="text-sm font-medium text-foreground">Sua avaliação</p>
                <StarRating rating={myReview.rating} readOnly label="Sua avaliação" />
                {myReview.comment ? (
                  <p className="break-words text-sm leading-6 text-muted-foreground">
                    {myReview.comment}
                  </p>
                ) : (
                  <p className="text-sm text-muted-foreground">Sem comentário.</p>
                )}
                <p className="text-xs text-muted-foreground">
                  Avaliado em {formatDate(myReview.createdAt)}
                </p>
              </div>
            ) : (
              <form
                noValidate
                className="space-y-4"
                onSubmit={(event) => {
                  event.preventDefault();
                  setFeedback(null);
                  submitReview.mutate();
                }}
              >
                <div className="flex flex-wrap items-center gap-3">
                  <StarRating
                    rating={rating}
                    onChange={setRating}
                    label={`Nota para ${contract.partner.name}`}
                  />
                  <span className="text-sm tabular-nums text-muted-foreground">
                    {rating} {rating === 1 ? "estrela" : "estrelas"}
                  </span>
                </div>

                <Textarea
                  label="Comentário (opcional)"
                  placeholder="Conte como foi trabalhar com esta pessoa."
                  rows={3}
                  value={comment}
                  onChange={(event) => setComment(event.target.value)}
                  maxLength={2000}
                />

                {feedback && (
                  <Alert variant={feedback.type === "success" ? "success" : "error"}>
                    {feedback.message}
                  </Alert>
                )}

                <Button type="submit" isLoading={submitReview.isPending}>
                  <Star className="h-4 w-4" aria-hidden="true" />
                  Enviar avaliação
                </Button>
              </form>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
