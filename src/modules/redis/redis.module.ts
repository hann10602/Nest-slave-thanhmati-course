import { Global, Module } from "@nestjs/common";
import Redis from "ioredis";

export const REDIS_CLIENT = "REDIS_CLIENT";
export const REDIS_HOST = process.env.REDIS_HOST ?? "";
export const REDIS_PORT = Number(process.env.REDIS_PORT ?? 6379);

@Global()
@Module({
  providers: [
    {
      provide: REDIS_CLIENT,
      useFactory: (): Redis =>
        new Redis({
          host: REDIS_HOST,
          port: REDIS_PORT,
          maxRetriesPerRequest: null,
        }),
    },
  ],
  exports: [REDIS_CLIENT],
})
export class RedisModule {}
