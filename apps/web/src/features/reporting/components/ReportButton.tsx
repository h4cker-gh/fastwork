import { useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "../../../components/ui/Button";
import { AlertTriangle } from "lucide-react";
import { apiRequest } from "../../../lib/api";
import { showToast } from "../../../components/ui/Toast";

interface ReportButtonProps {
  type: "project" | "contract" | "proposal" | "profile";
  id: string;
  variant?: "ghost" | "secondary";
  size?: "sm" | "lg";
  onReported?: () => void;
}

export function ReportButton({ type, id, variant = "ghost", size = "sm", onReported }: ReportButtonProps) {
  const [showReportModal, setShowReportModal] = useState(false);
  const [selectedReason, setSelectedReason] = useState<string | null>(null);
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleReport = async () => {
    if (!selectedReason) return;

    setIsSubmitting(true);
    try {
      const reportData = {
        type,
        id,
        reason: selectedReason,
        description: description || undefined,
      };

      await apiRequest(`/reports`, { method: "POST", body: reportData });

      setShowReportModal(false);
      setSelectedReason(null);
      setDescription("");
      showToast({ variant: "success", title: "Denúncia enviada", description: "Nossa equipe vai analisar o conteúdo." });
      
      if (onReported) {
        onReported();
      }
    } catch (error: any) {
      console.error("Erro ao denunciar:", error);
      showToast({ variant: "error", title: "Não foi possível denunciar", description: error?.message || "Erro ao denunciar conteúdo." });
    } finally {
      setIsSubmitting(false);
    }
  };

  const reasons = {
    SPAM: { label: "Spam ou publicidade não solicitada", color: "bg-yellow-500" },
    INAPPROPRIATE: { label: "Conteúdo inapropriado ou ofensivo", color: "bg-red-500" },
    FRAUD: { label: "Fraude ou engano", color: "bg-red-600" },
    COPYRIGHT: { label: "Violação de direitos autorais", color: "bg-purple-500" },
    OTHER: { label: "Outro motivo", color: "bg-gray-500" },
  } as const;

  type ReasonKey = keyof typeof reasons;

  return (
    <>
      <Button variant={variant} size={size} onClick={() => setShowReportModal(true)}>
        <AlertTriangle className="h-4 w-4" aria-hidden="true" />
        Denunciar
      </Button>

      {showReportModal && typeof document !== "undefined" && createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4" onClick={(e) => { if (e.target === e.currentTarget) setShowReportModal(false); }}>
          <div className="w-full max-w-md rounded-2xl bg-card p-6 shadow-lg" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-semibold text-foreground">Denunciar conteúdo</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Selecione um motivo para sua denúncia. Nossa equipe irá analisar.
            </p>

            <div className="mt-4 space-y-3">
              {(Object.keys(reasons) as ReasonKey[]).map((reason) => (
                <button
                  key={reason}
                  type="button"
                  onClick={() => setSelectedReason(reason)}
                  className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-colors ${
                    selectedReason === reason
                      ? "border-primary bg-primary/5 ring-1 ring-primary"
                      : "border-border hover:bg-accent"
                  }`}
                >
                  <div className={`h-3 w-3 rounded-full ${reasons[reason].color}`} />
                  <span className="text-sm font-medium text-foreground">{reasons[reason].label}</span>
                </button>
              ))}
            </div>

            <div className="mt-4">
              <label className="block text-sm font-medium text-foreground">Detalhes adicionais (opcional)</label>
              <textarea
                className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                rows={3}
                placeholder="Descreva o problema..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <Button variant="secondary" size={size} onClick={() => setShowReportModal(false)}>
                Cancelar
              </Button>
              <Button
                size={size}
                onClick={handleReport}
                disabled={!selectedReason || isSubmitting}
              >
                {isSubmitting ? "Enviando..." : "Denunciar"}
              </Button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
