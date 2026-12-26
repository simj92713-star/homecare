import { NextResponse } from "next/server";
import type { ZodError } from "zod";

export function jsonError(
  status: number,
  message: string,
  fields?: Record<string, string>,
) {
  return NextResponse.json({ error: message, fields }, { status });
}

export function zodError(error: ZodError) {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    if (!fields[key]) fields[key] = issue.message;
  }
  return jsonError(400, "입력값을 확인해 주세요.", fields);
}

export function fromSupabaseError(error: { message?: string; code?: string }) {
  const message = error.message ?? "";
  const appMessage = message.match(/app:([^\n]+)/)?.[1];
  const text = appMessage ?? "요청을 처리하지 못했습니다.";

  if (error.code === "28000" || text.includes("로그인")) {
    return jsonError(401, appMessage ?? "로그인이 필요합니다.");
  }
  if (error.code === "42501" || text.includes("권한")) {
    return jsonError(403, appMessage ?? "이 작업을 할 권한이 없습니다.");
  }
  if (error.code === "P0002" || text.includes("찾을 수 없습니다")) {
    return jsonError(404, appMessage ?? "대상을 찾을 수 없습니다.");
  }
  if (appMessage?.includes("구독해 주세요") || appMessage?.includes("한도")) {
    return jsonError(402, appMessage);
  }
  if (appMessage) return jsonError(400, appMessage);
  return jsonError(400, "요청을 처리하지 못했습니다.");
}
