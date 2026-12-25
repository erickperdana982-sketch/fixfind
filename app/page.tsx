import Link from "next/link";

export default function Home() {
  return (
    <main className="p-8">
      <h1 className="text-3xl font-bold">FixFind</h1>
      <p className="mt-2">Lapor dan pantau perbaikan fasilitas kampus.</p>
      <Link href="/laporan/baru" className="inline-block mt-4 bg-blue-700 text-white rounded px-4 py-2">
        Buat Laporan
      </Link>
    </main>
  );
}