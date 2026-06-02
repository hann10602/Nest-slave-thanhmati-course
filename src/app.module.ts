import { Logger, Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { APP_GUARD } from "@nestjs/core";
import { MongooseModule } from "@nestjs/mongoose";
import { ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler";
import { Connection } from "mongoose";
import { AuthModule } from "./modules/auth/auth.module";
import { KeycloakModule } from "./modules/keycloak/keycloak.module";
import { OrderModule } from "./modules/order/order.module";
import { PaymentModule } from "./modules/payment/payment.module";
import { RedisModule } from "./modules/redis/redis.module";
import { UsersModule } from "./modules/users/users.module";
import { PermissionGuard } from "./common/guards/permission.guard";
import { UserGuard } from "./common/guards/user.guard";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: ".env" }),
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        return {
          uri: configService.get("MONGODB_URI"),
          maxPoolSize: configService.get("POOL_SIZE"),
          connectTimeoutMS: configService.get("MONGO_CONNECT_TIMEOUT_MS"),
          socketTimeoutMS: configService.get("MONGO_SOCKET_TIMEOUT_MS"),
          onConnectionCreate: (connection: Connection) => {
            connection.on("connected", () =>
              Logger.log(" 🟢   🟢   🟢   >>  connected"),
            );
            connection.on("open", () => Logger.log(" 🟢   🟢   🟢   >>  open"));
            connection.on("disconnected", () =>
              Logger.log(" 🪓   🪓   🪓   >>  disconnected"),
            );
            connection.on("reconnected", () =>
              Logger.log(" 🧡   🧡   🧡   >>  reconnected"),
            );
            connection.on("disconnecting", () =>
              Logger.log(" 🪓   🪓   🪓   >>  disconnecting"),
            );

            return connection;
          },
        };
      },
    }),
    ThrottlerModule.forRoot({
      throttlers: [{ ttl: 60, limit: 100 }],
    }),
    RedisModule,
    KeycloakModule,
    AuthModule,
    UsersModule,
    OrderModule,
    PaymentModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    {
      provide: APP_GUARD,
      useClass: UserGuard,
    },
  ],
})
export class AppModule {}
