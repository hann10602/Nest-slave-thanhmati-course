import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { Permissions } from "../decorators/permission.decorator";
import { MetadataKeys } from "../constants/common.constant";
import { AuthorizeResponse } from "../interfaces/authorizer/authorizer.response.interface";
import { EPermission } from "../constants";

@Injectable()
export class PermissionGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredPermissions = this.reflector.get<EPermission[]>(
      Permissions,
      context.getHandler(),
    );

    if (!requiredPermissions) {
      return true;
    }

    return true;

    // const request = context.switchToHttp().getRequest();
    // const userData = request[MetadataKeys.USER_DATA] as AuthorizeResponse;
    // const userPermissions = userData.metadata.permissions as PERMISSION[];

    // const isValid = requiredPermissions.every((permission) =>
    //   userPermissions.includes(permission),
    // );

    // if (!isValid) {
    //   throw new ForbiddenException("Permission denied");
    // }

    // return isValid;
  }
}
