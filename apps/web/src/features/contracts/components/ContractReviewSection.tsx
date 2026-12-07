import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Star } from "lucide-react";
import { useState } from "react";
import { Alert } from "../../../components/ui/Alert";
import { Button } from "../../../components/ui/Button";
import { Textarea } from "../../../components/ui/Textarea";
import { showToast } from "../../../components/ui/Toast";
import { ApiError, apiRequest } from "../../../lib/api";
import { formatDate } from "../../../lib/formatters";
import type { ContractReview } from "../../reviews/types";
import { StarRating } from "../../reviews/components/StarRating";

type ContractReviewSectionProps = {
  contractId: string;
  currentUserId?: string;
  canWrite: boolean;
  partnerName: string;
};

/** Completed-contract reviews: both sides can read and write their own review. */
export function ContractReviewSection({
  contractId,
  currentUserId,
  canWrite,
  partnerName,
}: ContractReviewSectionProps) {
  const queryClient = useQueryClient();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [feedback, setFeedback] = useState<{ type: "error" | "success"; message: string } | null>(
    null,
  );

  const reviewQuery = useQuery({
    queryKey: ["contract-review", contractId],
    queryFn: async () => {
      const response = await apiRequest<{ reviews: ContractReview[] }>(
        `/contracts/${contractId}/review`,
      );
      return response.reviews;
    },
  });

  const submitReview = useMutation({
    mutationFn: async (input: { rating: number; comment?: string }) =>
      apiRequest<{ review: ContractReview }>(`/contracts/${contractId}/review`, {
        method: "POST",
        body: input,
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["contract-review", contractId] });
      setComment("");
      setFeedback({ type: "success", message: "Avaliação enviada com sucesso." });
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
  const myReview = reviews.find((review) => review.authorId === currentUserId);
  const partnerReviews = reviews.filter((review) => review.authorId !== currentUserId);

  return (
    <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
      <div className="flex items-center gap-2">
        <Star className="h-5 w-5 text-brand" aria-hidden="true" />
        <h2 className="text-lg font-semibold text-foreground">Avaliações</h2>
      </div>

      {reviewQuery.isLoading ? (
        <div className="mt-4 h-16 animate-pulse rounded-xl bg-surface" aria-hidden="true" />
      ) : (
        <div className="mt-4 space-y-5">
          {partnerReviews.map((review) => (
            <div key={review.id} className="rounded-xl bg-surface p-4 ring-1 ring-inset ring-border">
              <p className="text-sm font-medium text-foreground">
                Avaliação de {partnerName}
              </p>
              <div className="mt-2">
                <StarRating rating={review.rating} readOnly size="md" label="Nota recebida" />
              </div>
              {review.comment && (
                <p className="mt-2 break-words text-sm leading-6 text-muted-foreground">
                  {review.comment}
                </p>
              )}
              <p className="mt-2 text-xs text-muted-foreground">
                Avaliado em {formatDate(review.createdAt)}
              </p>
            </div>
          ))}

          {myReview ? (
            <div className="rounded-xl bg-surface p-4 ring-1 ring-inset ring-border">
              <p className="text-sm font-medium text-foreground">Sua avaliação</p>
              <div className="mt-2">
                <StarRating rating={myReview.rating} readOnly size="md" label="Sua nota" />
              </div>
              {myReview.comment && (
                <p className="mt-2 break-words text-sm leading-6 text-muted-foreground">
                  {myReview.comment}
                </p>
              )}
              <p className="mt-2 text-xs text-muted-foreground">
                Avaliado em {formatDate(myReview.createdAt)}
              </p>
            </div>
          ) : canWrite ? (
            <form
              noValidate
              className="space-y-4"
              onSubmit={(event) => {
                event.preventDefault();
                submitReview.mutate({
                  rating,
                  comment: comment.trim() || undefined,
                });
              }}
            >
              <p className="text-sm text-muted-foreground">
                Como foi trabalhar com {partnerName}? Sua avaliação ajuda outras pessoas.
              </p>
              <StarRating
                rating={rating}
                onChange={setRating}
                size="lg"
                label={`Nota para ${partnerName}`}
              />
              <Textarea
                label="Comentário (opcional)"
                placeholder="Conte como foi a comunicação, a entrega e o resultado."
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
                Enviar avaliação
              </Button>
            </form>
          ) : (
            <p className="text-sm text-muted-foreground">
              Nenhuma avaliação registrada para este contrato.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
