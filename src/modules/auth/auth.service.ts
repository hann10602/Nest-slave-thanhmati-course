import { ExchangeUserTokenResponse } from "@/common";
import { AuthorizeResponse } from "@/common/interfaces/authorizer/authorizer.response.interface";
import { LoginDto } from "@/database";
import { Injectable, Logger, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as jwt from "jsonwebtoken";
import { JwtPayload } from "jsonwebtoken";
import * as jwksRsa from "jwks-rsa";
import { KeycloakService } from "../keycloak/keycloak-http.service";
import { UsersService } from "../users/users.service";
import { Role } from "../users/entities/role.schema";

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private jwksClient: jwksRsa.JwksClient;

  constructor(
    private readonly keycloakService: KeycloakService,
    private readonly configService: ConfigService,
    private readonly userService: UsersService,
  ) {
    const url = this.configService.get<string>("KEYCLOAK_URL");
    const realm = this.configService.get<string>("KEYCLOAK_REALM");

    this.jwksClient = jwksRsa({
      jwksUri: `${url}/realms/${realm}/protocol/openid-connect/certs`,
      cache: true,
      rateLimit: true,
    });
  }

  async login(data: LoginDto): Promise<Partial<ExchangeUserTokenResponse>> {
    const { access_token, refresh_token } =
      await this.keycloakService.exchangeUserToken(data);
    return {
      access_token,
      refresh_token,
    };
  }

  private async validateUser(userId: string): Promise<any> {
    const user = await this.userService.findById(userId);

    if (!user) {
      throw new UnauthorizedException("Invalid user");
    }

    return user;
  }

  async verifyUserToken(
    token: string,
    processId: string,
  ): Promise<AuthorizeResponse> {
    const decoded = jwt.decode(token, { complete: true }) as any;

    if (!decoded || !decoded.header || !decoded?.header.kid) {
      throw new UnauthorizedException("Invalid token structure");
    }

    try {
      const key = await this.jwksClient.getSigningKey(decoded.header.kid);
      const publicKey = key.getPublicKey();
      const payload = jwt.verify(token, publicKey, {
        algorithms: ["RS256"],
      }) as JwtPayload;

      this.logger.debug({ payload });

      const user = await this.validateUser(payload.sub);

      return {
        valid: true,
        metadata: {
          userId: user.id,
          user: user,
          permissions: (user.role as unknown as Role[])
            .map((role) => role.permissions)
            .flat(),
          jwt: payload as JwtPayload,
        },
      };
    } catch (error) {
      this.logger.error(error);
      throw new UnauthorizedException("Invalid token");
    }
  }
}
