import "server-only";
import crypto from "node:crypto";
import QRCode from "qrcode";

function getQrSecret(): string {
  const secret = process.env.QR_SIGNING_SECRET;
  if (!secret || secret.length < 16) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "QR_SIGNING_SECRET environment variable must be set (min 16 characters)."
      );
    }
    return "dev-only-insecure-qr-signing-secret";
  }
  return secret;
}

export function buildQrToken(appId: number, plateLettersEn: string, plateNumbers: string): string {
  const cleanEn = (plateLettersEn || "").toUpperCase().replace(/[^A-Z0-9]/g, "") || "PLT";
  const cleanNum = (plateNumbers || "").replace(/[^0-9]/g, "");
  return `VMS-QR-${String(appId).padStart(4, "0")}-${cleanEn}${cleanNum}`;
}

export function signQrToken(qrToken: string): string {
  const sig = crypto
    .createHmac("sha256", getQrSecret())
    .update(qrToken)
    .digest("hex")
    .slice(0, 12)
    .toUpperCase();
  return `${qrToken}.${sig}`;
}

export function extractAndVerifyQrToken(rawInput: string): {
  token: string;
  signed: boolean;
  validSignature: boolean;
} {
  const trimmed = rawInput.trim();
  const dotIdx = trimmed.lastIndexOf(".");
  if (dotIdx > 0 && trimmed.startsWith("VMS-QR-")) {
    const token = trimmed.slice(0, dotIdx);
    const providedSig = trimmed.slice(dotIdx + 1).toUpperCase();
    const expectedFull = signQrToken(token);
    const expectedSig = expectedFull.slice(expectedFull.lastIndexOf(".") + 1);
    const a = Buffer.from(providedSig);
    const b = Buffer.from(expectedSig);
    const valid = a.length === b.length && crypto.timingSafeEqual(a, b);
    return { token, signed: true, validSignature: valid };
  }
  return { token: trimmed, signed: false, validSignature: true };
}

export async function renderQrSvg(qrToken: string): Promise<string> {
  const payload = signQrToken(qrToken);
  return QRCode.toString(payload, {
    type: "svg",
    errorCorrectionLevel: "M",
    margin: 1,
    width: 180,
    color: {
      dark: "#0F294A",
      light: "#FFFFFF",
    },
  });
}
