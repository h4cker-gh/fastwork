import type { AuthUser } from "@fastwork/shared";
import { useRef, useState, type ChangeEvent } from "react";
import { ApiError, apiRequest } from "../../lib/api";

const ALLOWED_AVATAR_TYPES = ["image/png", "image/jpeg", "image/webp"];
const MAX_AVATAR_BYTES = 2 * 1024 * 1024;

/** Avatar upload/removal state machine shared by the profile identity card. */
export function useAvatarActions(updateUser: (user: AuthUser) => void) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);

  async function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) {
      return;
    }

    setError(null);
    setSuccess(null);

    if (!ALLOWED_AVATAR_TYPES.includes(file.type)) {
      setError("Selecione uma imagem PNG, JPEG ou WebP.");
      return;
    }

    if (file.size > MAX_AVATAR_BYTES) {
      setError("A imagem deve ter no máximo 2 MB.");
      return;
    }

    setIsUploading(true);

    try {
      const result = await apiRequest<{ user: AuthUser }>("/users/me/avatar", {
        method: "POST",
        body: file,
      });
      updateUser(result.user);
      setSuccess("Foto de perfil atualizada.");
    } catch (uploadError) {
      setError(
        uploadError instanceof ApiError
          ? uploadError.message
          : "Não foi possível enviar a imagem.",
      );
    } finally {
      setIsUploading(false);
    }
  }

  async function handleRemove() {
    setError(null);
    setSuccess(null);
    setIsRemoving(true);

    try {
      const result = await apiRequest<{ user: AuthUser }>("/users/me/avatar", {
        method: "DELETE",
      });
      updateUser(result.user);
      setSuccess("Foto de perfil removida.");
    } catch (removeError) {
      setError(
        removeError instanceof ApiError
          ? removeError.message
          : "Não foi possível remover a imagem.",
      );
    } finally {
      setIsRemoving(false);
    }
  }

  return {
    fileInputRef,
    error,
    success,
    isUploading,
    isRemoving,
    handleChange,
    handleRemove,
    openFilePicker: () => fileInputRef.current?.click(),
  };
}
