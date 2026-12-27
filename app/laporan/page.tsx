import Link from "next/link";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { wajibPeran } from "@/lib/sesi";
import { keluar } from "@/lib/keluar";

export default async function LaporanSaya() {
  await connection();
  const saya = await wajibPeran("MAHASISWA");

  const daftar = await prisma.report.findMany({
    where: { pelaporId: saya.id },
    include: { location: true },
    orderBy: { dibuatPada: "desc" },
  });

  return (
    <main className="max-w-md mx-auto p-6">
      <h1 className="text-2xl font-bold mb-2">Laporan Saya</h1>
      <form action={keluar}>
        <button className="underline mb-3">Keluar</button>
      </form>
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