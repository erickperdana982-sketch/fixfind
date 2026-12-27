import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { buatSesi } from "@/lib/sesi";

async function masuk(data: FormData) {
  "use server";

  const user = await prisma.user.findUnique({
    where: { email: String(data.get("email")) },
  });
  const cocok = user && (await bcrypt.compare(String(data.get("password")), user.passwordHash));
  if (!user || !cocok) redirect("/login?gagal=1");

  await buatSesi(user.id);
  redirect({ MAHASISWA: "/laporan", ADMIN: "/admin", TEKNISI: "/teknisi" }[user.peran]);
}

export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ gagal?: string }>;
}) {
  const { gagal } = await searchParams;

  return (
    <main className="max-w-md mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Masuk</h1>
      {gagal && <p className="mb-3 text-red-600">Email atau password salah.</p>}
      <form action={masuk} className="flex flex-col gap-4">
        <input name="email" type="email" required placeholder="Email" className="border rounded p-2" />
        <input name="password" type="password" required placeholder="Password" className="border rounded p-2" />
        <button className="bg-blue-700 text-white rounded p-3">Masuk</button>
      </form>
    </main>
  );
}