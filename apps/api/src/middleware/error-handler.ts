// Made by Hexo
import type { ErrorRequestHandler } from "express";
import { Prisma } from "@prisma/client";
import { ZodError } from "zod";
import { AppError } from "../lib/errors";

type ErrorResponse = {
  error: {
    code: string;
    message: string;
    fields?: Record<string, string[] | undefined>;
  };
};

/** Reads the `type` marker that body-parser attaches to its errors. */
function getBodyParserType(error: unknown): string | undefined {
  if (typeof error !== "object" || error === null || !("type" in error)) {
    return undefined;
  }

  const type = (error as { type?: unknown }).type;

  return typeof type === "string" ? type : undefined;
}

/** Converts known errors into the API's standard error response. */
export const errorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
  if (error instanceof SyntaxError && "status" in error && error.status === 400) {
    response.status(400).json({
      error: { code: "INVALID_JSON", message: "O corpo da requisição não é um JSON válido." },
    });
    return;
  }

  if (error instanceof ZodError) {
    const body: ErrorResponse = {
      error: {
        code: "VALIDATION_ERROR",
        message: "Revise os campos informados.",
        fields: error.flatten().fieldErrors,
      },
    };

    response.status(400).json(body);
    return;
  }

  if (error instanceof AppError) {
    response.status(error.statusCode).json({
      error: { code: error.code, message: error.message },
    });
    return;
  }

  // Body-parser errors must be handled before the generic overflow check: its
  // "request entity too large" message would otherwise be mistaken for a number.
  const bodyParserType = getBodyParserType(error);

  if (bodyParserType === "entity.too.large") {
    response.status(413).json({
      error: { code: "IMAGE_TOO_LARGE", message: "A imagem deve ter no máximo 2 MB." },
    });
    return;
  }

  if (bodyParserType === "encoding.unsupported" || bodyParserType === "charset.unsupported") {
    response.status(415).json({
      error: {
        code: "UNSUPPORTED_MEDIA_TYPE",
        message: "Envie uma imagem PNG, JPEG ou WebP.",
      },
    });
    return;
  }

  // Turns common database problems into safe, user-facing responses instead of a 500.
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2025") {
      response.status(404).json({
        error: { code: "NOT_FOUND", message: "Registro não encontrado." },
      });
      return;
    }

    if (error.code === "P2002") {
      response.status(409).json({
        error: { code: "CONFLICT", message: "Este registro já existe." },
      });
      return;
    }

    const valueLimitCodes = new Set(["P2000", "P2003", "P2004", "P2020", "P2033"]);

    if (valueLimitCodes.has(error.code)) {
      response.status(400).json({
        error: {
          code: "INVALID_INPUT",
          message: "Um dos valores informados está fora do limite permitido.",
        },
      });
      return;
    }
  }

  // Prisma can surface numeric overflow as an unknown request error on SQLite.
  if (
    error instanceof Error &&
    /out of range|too large|overflow|does not fit/i.test(error.message)
  ) {
    response.status(400).json({
      error: {
        code: "INVALID_INPUT",
        message: "Um dos valores informados é grande demais para ser processado.",
      },
    });
    return;
  }

  console.error(error);
  response.status(500).json({
    error: { code: "INTERNAL_ERROR", message: "Erro interno do servidor." },
  });
};
