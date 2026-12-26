import { connection } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

async function ubahStatus(data: FormData) {
  "use server";

  const teknisi = await prisma.user.findUniqueOrThrow({
    where: { email: "teknisi@kampus.test" },
  });
  const selesai = data.get("aksi") === "selesai";
  const status = selesai ? "SELESAI" : "DIKERJAKAN";

  await prisma.report.update({
    where: {
      id: Number(data.get("id")),
      teknisiId: teknisi.id,
      status: selesai ? "DIKERJAKAN" : "DIVERIFIKASI",
    },
    data: {
      status,
      riwayat: { create: { status, userId: teknisi.id } },
    },
  });

  revalidatePath("/teknisi");
}

export default async function Teknisi() {
  await connection();
  const tugas = await prisma.report.findMany({
    where: { teknisi: { email: "teknisi@kampus.test" } },
    include: { location: true },
    orderBy: { dibuatPada: "desc" },
  });

  return (
    <main className="max-w-md mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Tugas Teknisi</h1>
      {tugas.length === 0 && <p>Belum ada tugas.</p>}

      <ul className="flex flex-col gap-3">
        {tugas.map((l) => (
          <li key={l.id} className="border rounded p-3">
            <p className="font-bold">{l.kategori} - {l.location.ruangan}</p>
            <p>{l.deskripsi}</p>
            <p className="text-sm text-blue-700">{l.status}</p>

            {l.status !== "SELESAI" && (
              <form action={ubahStatus} className="mt-2">
                <input type="hidden" name="id" value={l.id} />
                <button
                  name="aksi"
                  value={l.status === "DIKERJAKAN" ? "selesai" : "mulai"}
                  className="w-full bg-blue-700 text-white rounded p-2"
                >
                  {l.status === "DIKERJAKAN" ? "Tandai Selesai" : "Mulai Kerjakan"}
                </button>
              </form>
            )}
          </li>
        ))}
      </ul>
    </main>
  );
}