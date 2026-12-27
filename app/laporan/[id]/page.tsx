import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { wajibPeran } from "@/lib/sesi";

export default async function DetailLaporan({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const saya = await wajibPeran("MAHASISWA");
  const { id } = await params;
  const nomor = Number(id);
  if (!Number.isInteger(nomor)) notFound();

  const laporan = await prisma.report.findFirst({
    where: { id: nomor, pelaporId: saya.id }, // hanya laporan sendiri
    include: { location: true, riwayat: { orderBy: { waktu: "asc" } } },
  });
  if (!laporan) notFound();

  return (
    <main className="max-w-md mx-auto p-6">
      <Link href="/laporan" className="text-blue-700 underline">
        ← Laporan Saya
      </Link>
      <h1 className="text-2xl font-bold mt-4">{laporan.kategori}</h1>
      <p>{laporan.location.gedung} - {laporan.location.ruangan}</p>
      <p className="mt-2">{laporan.deskripsi}</p>
      {laporan.foto && <img src={laporan.foto} alt="Foto kerusakan" className="mt-3 rounded" />}
      {laporan.fotoBukti && (
        <>
          <h2 className="font-bold mt-4 mb-2">Bukti perbaikan</h2>
          <img src={laporan.fotoBukti} alt="Bukti perbaikan" className="rounded" />
        </>
      )}

      <h2 className="font-bold mt-6 mb-2">Riwayat status</h2>
      <ul className="flex flex-col gap-3">
        {laporan.riwayat.map((r) => (
          <li key={r.id} className="border-l-4 border-blue-700 pl-3">
            <p className="font-bold">{r.status}</p>
            <p className="text-sm">
              {r.waktu.toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })}
            </p>
            {r.catatan && <p>Catatan: {r.catatan}</p>}
          </li>
        ))}
      </ul>
    </main>
  );
}