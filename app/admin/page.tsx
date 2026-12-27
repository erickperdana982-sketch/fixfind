import { connection } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { wajibPeran } from "@/lib/sesi";
import { keluar } from "@/lib/keluar";

async function prosesLaporan(data: FormData) {
  "use server";

  const admin = await wajibPeran("ADMIN"); // cek saat tombol diklik
  const tolak = data.get("aksi") === "tolak";
  const status = tolak ? "DITOLAK" : "DIVERIFIKASI";
  const catatan = String(data.get("catatan") ?? "").trim();
  if (tolak && !catatan) return;

  await prisma.report.update({
    where: { id: Number(data.get("id")), status: "DILAPORKAN" },
    data: {
      status,
      teknisiId: tolak ? null : Number(data.get("teknisiId")),
      riwayat: { create: { status, userId: admin.id, catatan: catatan || null } },
    },
  });

  revalidatePath("/admin");
}

export default async function Admin() {
  await connection();
  await wajibPeran("ADMIN"); // cek saat halaman dibuka

  const daftar = await prisma.report.findMany({
    include: { location: true },
    orderBy: { dibuatPada: "desc" },
  });
  const teknisi = await prisma.user.findMany({ where: { peran: "TEKNISI" } });

  return (
    <main className="max-w-md mx-auto p-6">
      <h1 className="text-2xl font-bold mb-2">Admin</h1>
      <form action={keluar}>
        <button className="underline mb-3">Keluar</button>
      </form>

      <ul className="flex flex-col gap-3">
        {daftar.map((l) => (
          <li key={l.id} className="border rounded p-3">
            <p className="font-bold">{l.kategori} - {l.location.ruangan}</p>
            <p>{l.deskripsi}</p>
            <p className="text-sm text-blue-700">{l.status}</p>
            {l.foto && <img src={l.foto} alt="Foto kerusakan" className="mt-2 rounded" />}

            {l.status === "DILAPORKAN" && (
              <form action={prosesLaporan} className="mt-2 flex flex-col gap-2">
                <input type="hidden" name="id" value={l.id} />
                <select name="teknisiId" className="border rounded p-2">
                  {teknisi.map((t) => (
                    <option key={t.id} value={t.id}>{t.nama}</option>
                  ))}
                </select>
                <button name="aksi" value="verifikasi" className="bg-blue-700 text-white rounded p-2">
                  Verifikasi
                </button>
                <input name="catatan" placeholder="Alasan jika ditolak" className="border rounded p-2" />
                <button name="aksi" value="tolak" className="border rounded p-2">
                  Tolak
                </button>
              </form>
            )}
          </li>
        ))}
      </ul>
    </main>
  );
}