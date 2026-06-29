import { PrismaClient } from "@prisma/client";
import type { AuthMembership, AuthSessionRecord, AuthUser } from "../domain/auth.types.js";

export class AuthRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findUserByEmail(email: string): Promise<AuthUser | null> {
    return this.prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        displayName: true,
        status: true,
        passwordHash: true
      }
    });
  }

  async findMembershipForUser(userId: string, tenantSlug?: string): Promise<AuthMembership | null> {
    return this.prisma.membership.findFirst({
      where: {
        userId,
        status: "ACTIVE",
        tenant: tenantSlug
          ? {
              slug: tenantSlug,
              status: "ACTIVE"
            }
          : {
              status: "ACTIVE"
            }
      },
      include: {
        tenant: {
          select: {
            id: true,
            name: true,
            slug: true,
            status: true
          }
        },
        role: {
          include: {
            permissions: {
              include: {
                permission: true
              }
            }
          }
        }
      }
    }).then((membership) => {
      if (!membership) {
        return null;
      }

      return {
        id: membership.id,
        tenantId: membership.tenantId,
        role: membership.role.code,
        status: membership.status,
        permissions: membership.role.permissions.map((item) => item.permission.code),
        tenant: membership.tenant
      };
    });
  }

  async createSession(input: {
    tenantId: string;
    userId: string;
    membershipId: string;
    refreshTokenHash: string;
    userAgent?: string;
    ipAddress?: string;
    expiresAt: Date;
  }): Promise<AuthSessionRecord> {
    return this.prisma.session.create({
      data: input
    });
  }

  async findActiveSessionByHash(refreshTokenHash: string): Promise<AuthSessionRecord | null> {
    return this.prisma.session.findFirst({
      where: {
        refreshTokenHash,
        revokedAt: null
      }
    });
  }

  async revokeSession(sessionId: string): Promise<void> {
    await this.prisma.session.update({
      where: { id: sessionId },
      data: { revokedAt: new Date() }
    });
  }

  async touchUserLastLogin(userId: string): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data: { lastLoginAt: new Date() }
    });
  }
}
