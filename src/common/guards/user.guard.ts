import { MetadataKeys } from "@/common/constants/common.constant";
import { AuthService } from "@/modules/auth/auth.service";
import {
  CanActivate,
  ExecutionContext,
  Injectable,
  Logger,
  UnauthorizedException,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { Observable } from "rxjs";
import { AuthorizeResponse } from "../interfaces/authorizer/authorizer.response.interface";
import { getAccessToken } from "../utils/request.util";

@Injectable()
export class UserGuard implements CanActivate {
  private readonly logger = new Logger(UserGuard.name);

  constructor(
    private readonly reflector: Reflector,
    private readonly authService: AuthService,
  ) {}

  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const authOptions = this.reflector.get<{
      secured: boolean;
    }>(MetadataKeys.SECURED, context.getHandler());

    const req = context.switchToHttp().getRequest();

    if (!authOptions?.secured) {
      return true;
    }

    return this.verifyToken(req);
  }

  private async verifyToken(req: any): Promise<boolean> {
    try {
      const token = getAccessToken(req);
      const processId = req[MetadataKeys.PROCESS_ID];

      const result = await this.verifyUserToken(token, processId);

      if (!result?.valid) {
        throw new UnauthorizedException("Invalid token");
      }

      req[MetadataKeys.USER_DATA] = result.metadata.user;

      return true;
    } catch (error) {
      this.logger.error(error);
      throw new UnauthorizedException("Invalid token");
    }
  }

  private async verifyUserToken(
    token: string,
    processId: string,
  ): Promise<AuthorizeResponse> {
    return this.authService.verifyUserToken(token, processId);
  }
}
