import { Injectable, Logger, NestMiddleware } from "@nestjs/common";
import { NextFunction } from "express";
import { MetadataKeys } from "../constants/common.constant";
import { formatDate } from "../utils/date.util";
import { getProcessId } from "../utils/string.util";

@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const startDate = Date.now();
    const { method, url, body } = req;
    const processId = getProcessId("payment-service");
    const now = new Date(Date.now());

    (req as any)[MetadataKeys.PROCESS_ID] = processId;
    (req as any)[MetadataKeys.START_TIME] = startDate;

    Logger.log(
      `HTTP >> Start process ${processId} >> path ${url} >> method ${method} >> at ${formatDate(now)} >> Input ${JSON.stringify(body)}`,
    );

    const originalSend = (res as any).send.bind(res);

    (res as any).send = (body: any) => {
      const durationMS = Date.now() - startDate;
      Logger.log(
        `HTTP >> End process ${processId} >> path ${url} >> method ${method} >> at ${formatDate(now)} >> Output ${JSON.stringify(body)} >> Duration ${durationMS}ms`,
      );
      return originalSend(body);
    };

    next();
  }
}
