"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function keluar() {
  (await cookies()).delete("sesi"); // hapus tanda login
  redirect("/login");               // pindah ke halaman login
}