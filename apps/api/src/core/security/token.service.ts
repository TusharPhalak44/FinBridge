import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import { env } from "../../config/env.js";
import type { AuthContext } from "../http/request-context.js";

export interface RefreshTokenPayload extends AuthContext {
  tokenType: "refresh";
}

export interface AccessTokenPayload extends AuthContext {
  tokenType: "access";
}

class TokenService {
  issueAccessToken(context: AuthContext): string {
    const payload: AccessTokenPayload = {
      ...context,
      tokenType: "access"
    };

    return jwt.sign(payload, env.JWT_ACCESS_SECRET, {
      expiresIn: env.JWT_ACCESS_TTL as jwt.SignOptions["expiresIn"]
    });
  }

  issueRefreshToken(context: AuthContext): string {
    const payload: RefreshTokenPayload = {
      ...context,
      tokenType: "refresh"
    };

    return jwt.sign(payload, env.JWT_REFRESH_SECRET, {
      expiresIn: env.JWT_REFRESH_TTL as jwt.SignOptions["expiresIn"]
    });
  }

  verifyAccessToken(token: string): AccessTokenPayload {
    return jwt.verify(token, env.JWT_ACCESS_SECRET) as AccessTokenPayload;
  }

  verifyRefreshToken(token: string): RefreshTokenPayload {
    return jwt.verify(token, env.JWT_REFRESH_SECRET) as RefreshTokenPayload;
  }

  hashRefreshToken(token: string): string {
    return crypto.createHash("sha256").update(token).digest("hex");
  }
}

export const tokenService = new TokenService();
