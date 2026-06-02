import { Reflector } from "@nestjs/core";
import { EPermission } from "../constants";

export const Permissions = Reflector.createDecorator<EPermission[]>();
