// Made by Hexo
type ApiErrorBody = {
  error?: {
    code?: string;
    message?: string;
    fields?: Record<string, string[] | undefined>;
  };
};

type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
};

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly fields?: Record<string, string[] | undefined>,
  ) {
    super(message);
    this.name = "ApiError";
  }

  getHumanReadableMessage(): string {
    switch (this.status) {
      case 401:
        return "Autenticação falhou. Verifique seu e-mail e senha.";
      case 403:
        return "Acesso negado. Você não tem permissão para fazer isso.";
      case 404:
        return "Recurso não encontrado.";
      case 429:
        return "Muitas tentativas. Tente novamente mais tarde.";
      case 500:
        return "Erro interno do servidor. Tente novamente mais tarde.";
      case 502:
        return "Erro de gateway. O servidor está indisponível.";
      case 503:
        return "Serviço indisponível. Tente novamente mais tarde.";
      default:
        // Se não houver mensagem, retorna uma mensagem padrão amigável
        return this.message && this.message.length > 0 ? this.message : "Ocorreu um erro desconhecido.";
    }
  }
}

/**
 * Sends a request to the Fastwork API and throws ApiError on failure.
 * JSON bodies are serialized; a Blob body is sent as raw binary so fetch sets the Content-Type.
 */
export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers = new Headers();
  const isBinaryBody = options.body instanceof Blob;

  if (options.body !== undefined && !isBinaryBody) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`/api${path}`, {
    method: options.method ?? "GET",
    headers,
    body:
      options.body === undefined
        ? undefined
        : isBinaryBody
          ? (options.body as Blob)
          : JSON.stringify(options.body),
    credentials: "include",
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const data = (await response.json().catch(() => null)) as ApiErrorBody | T | null;

  if (!response.ok) {
    const body = data as (ApiErrorBody & { message?: string }) | null;

    const nestedMessage = body?.error?.message;
    const flatMessage = typeof body?.message === "string" ? body.message : undefined;
    const errorMessage = nestedMessage ?? flatMessage ?? "Não foi possível concluir a solicitação.";

    const finalMessage = errorMessage && errorMessage.length > 0
      ? errorMessage
      : "Ocorreu um erro ao processar sua solicitação.";

    const code = body?.error?.code
      ?? (typeof (body as { error?: unknown } | null)?.error === "string"
        ? String((body as { error?: unknown }).error)
        : "UNKNOWN_ERROR");

    throw new ApiError(
      response.status,
      code,
      finalMessage,
      body?.error?.fields,
    );
  }

  return data as T;
}
