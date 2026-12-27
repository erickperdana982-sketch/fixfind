import { connection } from "next/server";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { unggahFoto } from "@/lib/foto";
import { wajibPeran } from "@/lib/sesi";

async function kirimLaporan(data: FormData) {
  "use server";

  const pelapor = await wajibPeran("MAHASISWA");

  await prisma.report.create({
    data: {
      pelaporId: pelapor.id,
      locationId: Number(data.get("locationId")),
      kategori: String(data.get("kategori")),
      deskripsi: String(data.get("deskripsi")),
      foto: await unggahFoto(data.get("foto") as File),
      riwayat: { create: { status: "DILAPORKAN", userId: pelapor.id } },
    },
  });

  redirect("/laporan");
}

export default async function BuatLaporan() {
  await connection();
  await wajibPeran("MAHASISWA");
  const lokasi = await prisma.location.findMany({ orderBy: { ruangan: "asc" } });

  return (
    <main className="max-w-md mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Buat Laporan</h1>
      <form action={kirimLaporan} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1">
          Kategori
          <select name="kategori" className="border rounded p-2">
            <option>Listrik & AC</option>
            <option>Elektronik</option>
            <option>Furnitur</option>
            <option>Lainnya</option>
          </select>
        </label>
        <label className="flex flex-col gap-1">
          Ruangan
          <select name="locationId" className="border rounded p-2">
            {lokasi.map((l) => (
              <option key={l.id} value={l.id}>
                {l.gedung} - Lantai {l.lantai} - {l.ruangan}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1">
          Deskripsi
          <textarea name="deskripsi" required className="border rounded p-2" rows={3} />
        </label>
        <label className="flex flex-col gap-1">
          Foto
          <input type="file" name="foto" accept="image/jpeg,image/png"
            className="file:border file:rounded file:px-3 file:py-1 file:mr-3" />
        </label>
        <button type="submit" className="bg-blue-700 text-white rounded p-3">
          Kirim Laporan
        </button>
      </form>
    </main>
  );
}