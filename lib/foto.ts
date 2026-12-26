import { createClient } from "@supabase/supabase-js";

export async function unggahFoto(file: File) {
  if (file.size === 0) return null;

  const jenis: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png" };
  const ekstensi = jenis[file.type];
  if (!ekstensi || file.size > 2_000_000) {
    throw new Error("Foto harus JPG/PNG, maksimal 2 MB");
  }

  const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!);
  const nama = `${crypto.randomUUID()}.${ekstensi}`;
  const { error } = await supabase.storage.from("foto").upload(nama, file);
  if (error) throw error;

  return supabase.storage.from("foto").getPublicUrl(nama).data.publicUrl;
}