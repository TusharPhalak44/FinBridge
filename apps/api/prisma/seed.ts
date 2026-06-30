import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PrismaClient } from "@prisma/client";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, "../.env") });

const prisma = new PrismaClient();

const defaultTenant = {
  name: "Default Tenant",
  slug: "default",
  status: "ACTIVE" as const
};

const defaultAdmin = {
  email: "admin@finbridge.local",
  password: "Password123!",
  displayName: "Administrator",
  status: "ACTIVE" as const
};

const adminRole = {
  code: "admin",
  name: "Administrator"
};

const permissionCatalog = [
  { code: "auth.login", name: "Authenticate users" },
  { code: "auth.refresh", name: "Refresh access tokens" },
  { code: "auth.logout", name: "Logout active sessions" },
  { code: "auth.session.read", name: "Read session state" },
  { code: "auth.session.revoke", name: "Revoke active sessions" },
  { code: "customer.read", name: "Read customer records" },
  { code: "customer.create", name: "Create customer records" },
  { code: "customer.update", name: "Update customer records" },
  { code: "customer.export", name: "Export customer records" },
  { code: "customer.import", name: "Import customer records" },
  { code: "ai.assistant.read", name: "Read AI assistant insights" },
  { code: "ai.assistant.generate", name: "Generate AI assistant content" },
  { code: "ai.assistant.search", name: "Search with AI assistant" },
  { code: "ai.assistant.chat", name: "Chat with AI assistant" }
] as const;

async function main() {
  const passwordHash = await bcrypt.hash(defaultAdmin.password, 12);

  const tenant = await prisma.tenant.upsert({
    where: { slug: defaultTenant.slug },
    update: {
      name: defaultTenant.name,
      status: defaultTenant.status
    },
    create: defaultTenant
  });

  const user = await prisma.user.upsert({
    where: { email: defaultAdmin.email },
    update: {
      displayName: defaultAdmin.displayName,
      status: defaultAdmin.status,
      passwordHash
    },
    create: {
      email: defaultAdmin.email,
      displayName: defaultAdmin.displayName,
      status: defaultAdmin.status,
      passwordHash
    }
  });

  const role = await prisma.role.upsert({
    where: { code: adminRole.code },
    update: {
      name: adminRole.name
    },
    create: adminRole
  });

  for (const permission of permissionCatalog) {
    const createdPermission = await prisma.permission.upsert({
      where: { code: permission.code },
      update: {
        name: permission.name
      },
      create: permission
    });

    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: role.id,
          permissionId: createdPermission.id
        }
      },
      update: {},
      create: {
        roleId: role.id,
        permissionId: createdPermission.id
      }
    });
  }

  await prisma.membership.upsert({
    where: {
      tenantId_userId: {
        tenantId: tenant.id,
        userId: user.id
      }
    },
    update: {
      roleId: role.id,
      status: "ACTIVE"
    },
    create: {
      tenantId: tenant.id,
      userId: user.id,
      roleId: role.id,
      status: "ACTIVE"
    }
  });

  console.log("FinBridge MySQL seed completed successfully.");
  console.log(`Tenant slug: ${defaultTenant.slug}`);
  console.log(`Admin email: ${defaultAdmin.email}`);
  console.log(`Admin password: ${defaultAdmin.password}`);
}

main()
  .catch((error) => {
    console.error("FinBridge MySQL seed failed.");
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
