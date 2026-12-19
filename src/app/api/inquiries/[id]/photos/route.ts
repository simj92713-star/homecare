import { fromSupabaseError, jsonError } from "@/lib/api/http";
import { requireUser } from "@/lib/auth/session";
import {
  MAX_PHOTOS_PER_INQUIRY,
  contentTypeFor,
  photoRejectionReason,
} from "@/lib/uploads/photos";

type Context = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: Context) {
  const auth = await requireUser();
  if ("error" in auth && auth.error) return auth.error;
  const { id } = await context.params;

  const { data: inquiry, error: inquiryError } = await auth.supabase
    .from("inquiries")
    .select("id")
    .eq("id", id)
    .maybeSingle();
  if (inquiryError) return fromSupabaseError(inquiryError);
  if (!inquiry) return jsonError(404, "대상을 찾을 수 없습니다.");

  const form = await request.formData();
  const files = form
    .getAll("files")
    .filter((entry): entry is File => entry instanceof File);
  if (files.length === 0) return jsonError(400, "첨부할 사진을 선택해 주세요.");

  const { count } = await auth.supabase
    .from("inquiry_photos")
    .select("id", { count: "exact", head: true })
    .eq("inquiry_id", id);
  if ((count ?? 0) + files.length > MAX_PHOTOS_PER_INQUIRY) {
    return jsonError(400, "사진은 문의당 10장까지 첨부할 수 있습니다.");
  }

  const saved = [];
  for (const file of files) {
    const reason = photoRejectionReason(file);
    if (reason) return jsonError(400, reason);

    const photoId = crypto.randomUUID();
    const storagePath = `${auth.profile.organizationId}/${id}/${photoId}`;
    const bytes = Buffer.from(await file.arrayBuffer());
    const { error: uploadError } = await auth.supabase.storage
      .from("inquiry-photos")
      .upload(storagePath, bytes, {
        contentType: contentTypeFor(file),
        upsert: false,
      });
    if (uploadError) {
      return jsonError(400, "사진을 저장하지 못했습니다. 형식과 용량을 확인해 주세요.");
    }

    const { data, error } = await auth.supabase.rpc("register_inquiry_photo", {
      p_id: photoId,
      p_inquiry_id: id,
      p_storage_path: storagePath,
      p_filename: file.name,
    });
    if (error) {
      await auth.supabase.storage.from("inquiry-photos").remove([storagePath]);
      return fromSupabaseError(error);
    }
    saved.push(data);
  }

  return Response.json({ photos: saved }, { status: 201 });
}
