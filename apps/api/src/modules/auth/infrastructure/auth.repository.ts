import { PrismaClient } from "@prisma/client";
import type {
  AuthMembership,
  AuthSessionRecord,
  AuthUser,
  SessionAuthContext
} from "../domain/auth.types.js";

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
    sessionVersion: number;
    roleCodeSnapshot: string;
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

  async findSessionById(sessionId: string): Promise<AuthSessionRecord | null> {
    return this.prisma.session.findUnique({
      where: { id: sessionId }
    });
  }

  async resolveSessionAuthContext(sessionId: string): Promise<SessionAuthContext | null> {
    const session = await this.prisma.session.findUnique({
      where: { id: sessionId },
      include: {
        tenant: {
          select: {
            id: true,
            name: true,
            slug: true,
            status: true
          }
        },
        user: {
          select: {
            id: true,
            email: true,
            displayName: true,
            status: true
          }
        },
        membership: {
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
        }
      }
    });

    if (!session) {
      return null;
    }

    const membership: AuthMembership = {
      id: session.membership.id,
      tenantId: session.membership.tenantId,
      role: session.membership.role.code,
      status: session.membership.status,
      permissions: session.membership.role.permissions.map((item) => item.permission.code),
      tenant: session.membership.tenant
    };

    return {
      sessionId: session.id,
      sessionVersion: session.sessionVersion,
      roleCodeSnapshot: session.roleCodeSnapshot,
      tenantId: session.tenantId,
      user: session.user,
      membership
    };
  }

  async revokeSession(sessionId: string): Promise<void> {
    await this.prisma.session.update({
      where: { id: sessionId },
      data: { revokedAt: new Date() }
    });
  }

  async rotateSession(input: {
    sessionId: string;
    refreshTokenHash: string;
    expiresAt: Date;
    roleCodeSnapshot: string;
    userAgent?: string;
    ipAddress?: string;
  }): Promise<AuthSessionRecord> {
    return this.prisma.session.update({
      where: { id: input.sessionId },
      data: {
        refreshTokenHash: input.refreshTokenHash,
        expiresAt: input.expiresAt,
        roleCodeSnapshot: input.roleCodeSnapshot,
        userAgent: input.userAgent,
        ipAddress: input.ipAddress,
        sessionVersion: {
          increment: 1
        },
        revokedAt: null
      }
    });
  }

  async touchUserLastLogin(userId: string): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data: { lastLoginAt: new Date() }
    });
  }
}
