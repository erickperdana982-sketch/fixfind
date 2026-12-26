import Link from "next/link";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";

export default async function LaporanSaya() {
  await connection();

  const daftar = await prisma.report.findMany({
    where: { pelapor: { email: "demo@kampus.test" } },
    include: { location: true },
    orderBy: { dibuatPada: "desc" },
  });

  return (
    <main className="max-w-md mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Laporan Saya</h1>
      <Link href="/laporan/baru" className="text-blue-700 underline">
        + Buat Laporan
      </Link>

      {daftar.length === 0 && <p className="mt-4">Belum ada laporan.</p>}

      <ul className="mt-4 flex flex-col gap-3">
        {daftar.map((l) => (
          <li key={l.id} className="border rounded p-3">
           <Link href={`/laporan/${l.id}`} className="font-bold underline">
  {l.kategori}
</Link>
            <p>{l.location.gedung} - {l.location.ruangan}</p>
            <p>{l.deskripsi}</p>
            <p className="text-sm text-blue-700">{l.status}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}