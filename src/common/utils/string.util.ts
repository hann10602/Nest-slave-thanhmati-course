import { UnauthorizedException } from "@nestjs/common";
import { randomUUID } from "node:crypto";

export const getProcessId = (prefix?: string) => {
  const id = randomUUID();
  return prefix ? `${prefix}-${id}` : id;
};

export const parseToken = (token: string) => {
  if (!token.trim()) {
    throw new UnauthorizedException("Token is required");
  }

  if (token.includes(" ")) {
    return token.split(" ")[1];
  }

  return token;
};
