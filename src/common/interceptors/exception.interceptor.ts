import { CallHandler, ExecutionContext, NestInterceptor } from "@nestjs/common";
import { map, Observable } from "rxjs";
import { MetadataKeys } from "../constants/common.constant";
import { ResponseDto } from "./dtos/response-dto";

/**
 * Enriches every successful response with `processId` and `duration`
 * that were stamped on the request by LoggerMiddleware.
 *
 * Error handling is intentionally NOT done here — use AllExceptionsFilter
 * alongside this interceptor for proper error formatting.
 */
export class ExceptionInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const ctx = context.switchToHttp();
    const req = ctx.getRequest<
      Request & {
        [MetadataKeys.PROCESS_ID]?: string;
        [MetadataKeys.START_TIME]?: number;
      }
    >();

    const processId = req[MetadataKeys.PROCESS_ID];
    const startDate = req[MetadataKeys.START_TIME] ?? Date.now();

    return next.handle().pipe(
      map((data: unknown) => {
        console.log("data ne`", data);
        const duration = `${startDate ? Date.now() - startDate : 0}ms`;
        // Strings/numbers/booleans cannot have properties assigned. Microservice handlers
        // often return a raw string (e.g. "Order created successfully!") — wrap those.
        if (data === null || data === undefined) {
          return new ResponseDto({
            data: data as null | undefined,
            processId: processId as string,
            duration,
          });
        }
        if (typeof data !== "object") {
          return new ResponseDto({
            data: data as unknown,
            processId: processId as string,
            duration,
          });
        }
        if (Array.isArray(data)) {
          return new ResponseDto({
            data: data as unknown,
            processId: processId as string,
            duration,
          });
        }
        (data as Record<string, unknown>).processId = processId;
        (data as Record<string, unknown>).duration = duration;
        return data;
      }),
    );
  }
}
