import { MetadataKeys } from "../constants";
import { AuthorizeResponse } from "../interfaces/authorizer/authorizer.response.interface";
import { parseToken } from "./string.util";

export function getAccessToken(req: any, keepBearer = false): string {
  const token = req.headers["authorization"];

  return keepBearer ? token : parseToken(token);
}

export function setUserData(req: any, userData?: AuthorizeResponse) {
  req[MetadataKeys.USER_DATA] = userData;
}
