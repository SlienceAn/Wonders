import { NextResponse } from "next/server";
import { civs } from "@/lib/civs";
import { writeCivDescOverride } from "@/lib/civOverrides";

export async function POST(request: Request) {
  // 僅限本機開發模式使用，正式建置／部署一律回 404
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const body = await request.json().catch(() => null);
  const nameEn = body?.nameEn;
  const desc = body?.desc;

  if (typeof nameEn !== "string" || !civs.some((c) => c.nameEn === nameEn)) {
    return NextResponse.json({ error: "無效的文明" }, { status: 400 });
  }
  if (typeof desc !== "string" || !desc.trim()) {
    return NextResponse.json({ error: "簡介不能是空白" }, { status: 400 });
  }

  writeCivDescOverride(nameEn, desc.trim());

  return NextResponse.json({ ok: true });
}
