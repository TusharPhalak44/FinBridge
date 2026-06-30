import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import { env } from "../../config/env.js";

export interface SessionTokenContext {
  userId: string;
  tenantId: string;
  membershipId: string;
  sessionId: string;
  sessionVersion: number;
}

export interface RefreshTokenPayload extends SessionTokenContext {
  tokenType: "refresh";
}

export interface AccessTokenPayload extends SessionTokenContext {
  tokenType: "access";
}

class TokenService {
  issueAccessToken(context: SessionTokenContext): string {
    const payload: AccessTokenPayload = {
      ...context,
      tokenType: "access"
    };

    return jwt.sign(payload, env.JWT_ACCESS_SECRET, {
      expiresIn: env.JWT_ACCESS_TTL as jwt.SignOptions["expiresIn"]
    });
  }

  issueRefreshToken(context: SessionTokenContext): string {
    const payload: RefreshTokenPayload = {
      ...context,
      tokenType: "refresh"
    };

    return jwt.sign(payload, env.JWT_REFRESH_SECRET, {
      expiresIn: env.JWT_REFRESH_TTL as jwt.SignOptions["expiresIn"]
    });
  }

  verifyAccessToken(token: string): AccessTokenPayload {
    const payload = jwt.verify(token, env.JWT_ACCESS_SECRET) as AccessTokenPayload;
    if (payload.tokenType !== "access") {
      throw new Error("Invalid token type");
    }

    return payload;
  }

  verifyRefreshToken(token: string): RefreshTokenPayload {
    const payload = jwt.verify(token, env.JWT_REFRESH_SECRET) as RefreshTokenPayload;
    if (payload.tokenType !== "refresh") {
      throw new Error("Invalid token type");
    }

    return payload;
  }

  hashRefreshToken(token: string): string {
    return crypto.createHash("sha256").update(token).digest("hex");
  }
}

export const tokenService = new TokenService();
