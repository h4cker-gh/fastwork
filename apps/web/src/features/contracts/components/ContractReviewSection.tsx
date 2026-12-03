import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Star } from "lucide-react";
import { useState } from "react";
import { Alert } from "../../../components/ui/Alert";
import { Button } from "../../../components/ui/Button";
import { Textarea } from "../../../components/ui/Textarea";
import { ApiError, apiRequest } from "../../../lib/api";
import { formatDate } from "../../../lib/formatters";
import type { ContractReview } from "../../reviews/types";
import { StarRating } from "../../reviews/components/StarRating";

type ContractReviewSectionProps = {
  contractId: string;
  canWrite: boolean;
  partnerName: string;
};

/** Completed-contract review: reads the existing review or lets the client write one. */
export function ContractReviewSection({
  contractId,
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
      const response = await apiRequest<{ review: ContractReview | null }>(
        `/contracts/${contractId}/review`,
      );
      return response.review;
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
    },
    onError: (error) => {
      if (error instanceof ApiError && error.status === 409) {
        void reviewQuery.refetch();
        setFeedback({ type: "success", message: "Este contrato já foi avaliado." });
        return;
      }

      setFeedback({
        type: "error",
        message:
          error instanceof ApiError ? error.message : "Não foi possível enviar a avaliação.",
      });
    },
  });

  const review = reviewQuery.data;

  return (
    <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
      <div className="flex items-center gap-2">
        <Star className="h-5 w-5 text-brand" aria-hidden="true" />
        <h2 className="text-lg font-semibold text-foreground">Avaliação</h2>
      </div>

      {reviewQuery.isLoading ? (
        <div className="mt-4 h-16 animate-pulse rounded-xl bg-surface" aria-hidden="true" />
      ) : review ? (
        <div className="mt-4 space-y-3">
          <StarRating rating={review.rating} readOnly size="md" label="Nota do contrato" />
          {review.comment && (
            <p className="break-words text-sm leading-6 text-muted-foreground">{review.comment}</p>
          )}
          <p className="text-xs text-muted-foreground">
            Avaliado em {formatDate(review.createdAt)}
          </p>
        </div>
      ) : canWrite ? (
        <form
          noValidate
          className="mt-4 space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            submitReview.mutate({
              rating,
              comment: comment.trim() || undefined,
            });
          }}
        >
          <p className="text-sm text-muted-foreground">
            Como foi trabalhar com {partnerName}? Sua avaliação ajuda outros clientes.
          </p>
          <StarRating rating={rating} onChange={setRating} size="lg" label="Nota para o freelancer" />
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
        <p className="mt-4 text-sm text-muted-foreground">
          As avaliações de contratos concluídos são feitas pelo cliente.
        </p>
      )}

      {feedback && !canWrite && (
        <div className="mt-4">
          <Alert variant={feedback.type === "success" ? "success" : "error"}>
            {feedback.message}
          </Alert>
        </div>
      )}
    </section>
  );
}
