import { connection } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { unggahFoto } from "@/lib/foto";
import { wajibPeran } from "@/lib/sesi";
import { keluar } from "@/lib/keluar";

async function ubahStatus(data: FormData) {
  "use server";

  const teknisi = await wajibPeran("TEKNISI"); // cek saat tombol diklik
  const selesai = data.get("aksi") === "selesai";
  const status = selesai ? "SELESAI" : "DIKERJAKAN";
  const fotoBukti = selesai ? await unggahFoto(data.get("bukti") as File) : null;
  if (selesai && !fotoBukti) return;

  await prisma.report.update({
    where: {
      id: Number(data.get("id")),
      teknisiId: teknisi.id, // hanya tugas miliknya
      status: selesai ? "DIKERJAKAN" : "DIVERIFIKASI",
    },
    data: {
      status,
      fotoBukti,
      riwayat: { create: { status, userId: teknisi.id } },
    },
  });

  revalidatePath("/teknisi");
}

export default async function Teknisi() {
  await connection();
  const saya = await wajibPeran("TEKNISI"); // cek saat halaman dibuka

  const tugas = await prisma.report.findMany({
    where: { teknisiId: saya.id },
    include: { location: true },
    orderBy: { dibuatPada: "desc" },
  });

  return (
    <main className="max-w-md mx-auto p-6">
      <h1 className="text-2xl font-bold mb-2">Tugas Teknisi</h1>
      <form action={keluar}>
        <button className="underline mb-3">Keluar</button>
      </form>
      {tugas.length === 0 && <p>Belum ada tugas.</p>}

      <ul className="flex flex-col gap-3">
        {tugas.map((l) => (
          <li key={l.id} className="border rounded p-3">
            <p className="font-bold">{l.kategori} - {l.location.ruangan}</p>
            <p>{l.deskripsi}</p>
            <p className="text-sm text-blue-700">{l.status}</p>
            {l.foto && <img src={l.foto} alt="Foto kerusakan" className="mt-2 rounded" />}

            {l.status !== "SELESAI" && (
              <form action={ubahStatus} className="mt-2 flex flex-col gap-2">
                <input type="hidden" name="id" value={l.id} />
                {l.status === "DIKERJAKAN" && (
                  <label className="flex flex-col gap-1">
                    Foto bukti
                    <input type="file" name="bukti" required accept="image/jpeg,image/png"
                      className="file:border file:rounded file:px-3 file:py-1 file:mr-3" />
                  </label>
                )}
                <button
                  name="aksi"
                  value={l.status === "DIKERJAKAN" ? "selesai" : "mulai"}
                  className="bg-blue-700 text-white rounded p-2"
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