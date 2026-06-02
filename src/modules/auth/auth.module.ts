import { Module } from "@nestjs/common";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { KeycloakModule } from "../keycloak/keycloak.module";
import { UsersModule } from "../users/users.module";

@Module({
  imports: [KeycloakModule, UsersModule],
  controllers: [AuthController],
  providers: [AuthService],
  exports: [AuthService],
})
export class AuthModule {}
