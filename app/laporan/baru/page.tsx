import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function BuatLaporan() {
  const lokasi = await prisma.location.findMany({
    orderBy: { ruangan: "asc" },
  });
  return (
    <main className="max-w-md mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Buat Laporan</h1>

      <form className="flex flex-col gap-4">
        <label className="flex flex-col gap-1">
          Kategori
          <select className="border rounded p-2">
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
          <textarea className="border rounded p-2" rows={3} />
        </label>

        <label className="flex flex-col gap-1">
          Foto
          <input type="file" accept="image/*" className="file:border file:rounded file:px-3 file:py-1 file:mr-3" />
        </label>

        <button type="button" className="bg-blue-700 text-white rounded p-3">
          Kirim Laporan
        </button>
      </form>
    </main>
  );
}