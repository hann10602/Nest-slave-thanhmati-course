import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from "@nestjs/common";
import { Response } from "express";
import { MetadataKeys } from "@/common/constants/common.constant";
import { ResponseDto } from "@/common/interceptors/dtos/response-dto";

/** Accepts 400, "400", 400.0 — rejects invalid ranges. */
function coerceHttpStatus(value: unknown): number | undefined {
  if (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 100 &&
    value < 600
  ) {
    return value;
  }
  if (typeof value === "string") {
    const n = Number.parseInt(value, 10);
    if (Number.isInteger(n) && n >= 100 && n < 600) {
      return n;
    }
  }
  return undefined;
}

/**
 * Nest v10+ `RpcException` extends `Error` (not `HttpException`). Status lives on
 * the inner payload: `err.error` or `err.getError()` → `{ statusCode, message }`.
 */
function getRpcStyleInnerPayload(
  error: unknown,
): Record<string, unknown> | null {
  if (error === null || typeof error !== "object") {
    return null;
  }
  const ex = error as {
    error?: unknown;
    getError?: () => unknown;
  };
  if (typeof ex.getError === "function") {
    const inner = ex.getError();
    if (inner !== null && typeof inner === "object" && !Array.isArray(inner)) {
      return inner as Record<string, unknown>;
    }
  }
  if (
    ex.error !== undefined &&
    typeof ex.error === "object" &&
    ex.error !== null &&
    !Array.isArray(ex.error)
  ) {
    return ex.error as Record<string, unknown>;
  }
  return null;
}

function resolveStatus(error: unknown): number {
  if (error instanceof HttpException) {
    return error.getStatus();
  }
  const inner = getRpcStyleInnerPayload(error);
  const fromInner = inner
    ? (coerceHttpStatus(inner.statusCode) ?? coerceHttpStatus(inner.status))
    : undefined;
  if (fromInner !== undefined) {
    return fromInner;
  }

  const e = error as Record<string, unknown> & {
    response?: Record<string, unknown>;
  };
  const candidates: unknown[] = [
    e?.status,
    e?.statusCode,
    e?.response?.statusCode,
    (e?.response as { status?: unknown } | undefined)?.status,
  ];
  for (const c of candidates) {
    const n = coerceHttpStatus(c);
    if (n !== undefined) {
      return n;
    }
  }
  return HttpStatus.INTERNAL_SERVER_ERROR;
}

function resolveMessage(error: unknown): string {
  if (error instanceof HttpException) {
    const res = error.getResponse();
    if (typeof res === "string") return res;
    if (typeof res === "object" && res !== null) {
      const m = (res as { message?: unknown }).message;
      if (Array.isArray(m)) return m.join(", ");
      if (typeof m === "string") return m;
    }
  }
  const inner = getRpcStyleInnerPayload(error);
  if (inner) {
    const m = inner.message;
    if (Array.isArray(m)) return m.map(String).join(", ");
    if (typeof m === "string") return m;
  }
  const e = error as { response?: { message?: unknown }; message?: unknown };
  const m = e?.response?.message ?? e?.message;
  if (Array.isArray(m)) return m.join(", ");
  if (typeof m === "string") return m;
  return "Internal Server Error";
}

/**
 * Catches every error (HttpException and unknown errors alike)
 * and formats the response as ResponseDto.
 *
 * Register as APP_FILTER in the AppModule providers array.
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(error: unknown, host: ArgumentsHost) {
    this.logger.error({ error });

    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const req = ctx.getRequest<
      Request & {
        [MetadataKeys.PROCESS_ID]?: string;
        [MetadataKeys.START_TIME]?: number;
      }
    >();

    const processId = req[MetadataKeys.PROCESS_ID];
    const startDate = req[MetadataKeys.START_TIME] ?? Date.now();
    const status = resolveStatus(error);
    const message = resolveMessage(error);

    const durationNum = startDate ? Date.now() - Number(startDate) : 0;

    response.status(status).json(
      new ResponseDto({
        data: null,
        message,
        statusCode: status,
        duration: `${durationNum}ms`,
        processId: String(processId),
      }),
    );
  }
}
