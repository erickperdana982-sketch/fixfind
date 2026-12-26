import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/app/generated/prisma/client";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const simpanan = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = simpanan.prisma ?? new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") simpanan.prisma = prisma;