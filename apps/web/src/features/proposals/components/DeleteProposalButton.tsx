import { useState } from "react";
import { Button } from "../../../components/ui/Button";
import { AlertCircle, Trash2 } from "lucide-react";
import { apiRequest } from "../../../lib/api";

interface DeleteProposalButtonProps {
  proposalId: string;
  onDeleted: (proposalId: string) => void;
  variant?: "ghost" | "secondary";
  size?: "sm" | "lg";
}

export function DeleteProposalButton({ proposalId, onDeleted, variant = "ghost", size = "sm" }: DeleteProposalButtonProps) {
  const [showConfirm, setShowConfirm] = useState(false);

  const handleDelete = async () => {
    try {
      await apiRequest(`/proposals/${proposalId}`, { method: "DELETE" });
      onDeleted(proposalId);
      setShowConfirm(false);
    } catch (error: any) {
      console.error("Erro ao remover proposta:", error);
      alert(error.message || "Erro ao remover proposta.");
    }
  };

  return (
    <>
      <Button
        variant={variant}
        size={size}
        onClick={() => setShowConfirm(true)}
        className="text-red-600 hover:bg-red-50 hover:text-red-700 dark:text-red-400 dark:hover:bg-red-900/20"
      >
        <Trash2 className="h-4 w-4" aria-hidden="true" />
        Remover
      </Button>

      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-card p-6 shadow-lg">
            <div className="flex items-center gap-3">
              <AlertCircle className="h-6 w-6 text-amber-500" />
              <h3 className="text-lg font-semibold text-foreground">Remover proposta?</h3>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              Tem certeza que deseja remover esta proposta? Esta ação não pode ser desfeita.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <Button variant="secondary" size={size} onClick={() => setShowConfirm(false)}>
                Cancelar
              </Button>
              <Button
                size={size}
                onClick={handleDelete}
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                Remover proposta
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
