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
    const body = data as ApiErrorBody | null;

    throw new ApiError(
      response.status,
      body?.error?.code ?? "UNKNOWN_ERROR",
      body?.error?.message ?? "Não foi possível concluir a solicitação.",
      body?.error?.fields,
    );
  }

  return data as T;
}
