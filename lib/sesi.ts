import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";

const kunci = () => new TextEncoder().encode(process.env.AUTH_SECRET!);

export async function buatSesi(userId: number) {
  const token = await new SignJWT({ userId })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("1d")
    .sign(kunci());

  (await cookies()).set("sesi", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24,
  });
}

export async function wajibPeran(peran: "MAHASISWA" | "ADMIN" | "TEKNISI") {
  const token = (await cookies()).get("sesi")?.value;
  let userId = 0;
  try {
    const { payload } = await jwtVerify(token ?? "", kunci());
    userId = Number(payload.userId);
  } catch {}

  const user = await prisma.user.findUnique({ where: { id: userId || 0 } });
  if (!user || user.peran !== peran) redirect("/login");
  return user;
}