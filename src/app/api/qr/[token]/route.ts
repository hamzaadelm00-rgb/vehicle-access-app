import { NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/auth";
import { renderQrSvg } from "@/lib/qr";

export async function GET(
  _request: Request,
  context: { params: Promise<{ token: string }> }
) {
  const auth = await requireApiAuth();
  if (auth.errorResponse) return auth.errorResponse;

  const { token } = await context.params;
  const decoded = decodeURIComponent(token || "").trim();
  if (!decoded || decoded.length > 200) {
    return NextResponse.json({ error: "Invalid QR token." }, { status: 400 });
  }

  const svg = await renderQrSvg(decoded);
  return new NextResponse(svg, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "private, max-age=3600",
    },
  });
}
