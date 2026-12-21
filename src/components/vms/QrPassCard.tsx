"use client";

export function QrPassCard({ value, size = 136 }: { value: string; size?: number }) {
  const src = `/api/qr/${encodeURIComponent(value || "VMS-DEFAULT")}`;

  return (
    <div className="inline-flex flex-col items-center p-3 bg-white border border-slate-200 rounded-xl shadow-sm">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={`QR Code for ${value}`}
        width={size}
        height={size}
        className="block rounded"
        style={{ width: size, height: size }}
      />
      <span className="mt-2 font-mono text-[10px] tracking-wider text-slate-500 uppercase">
        {value}
      </span>
    </div>
  );
}
