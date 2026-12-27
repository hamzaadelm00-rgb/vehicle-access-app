"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import jsQR from "jsqr";
import { AlertTriangle, Camera, ImageUp, Loader2, X } from "lucide-react";

interface CameraQrModalProps {
  onDetected: (value: string) => void;
  onClose: () => void;
}

export function CameraQrModal({ onDetected, onClose }: CameraQrModalProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const detectedRef = useRef(false);

  const [status, setStatus] = useState<"starting" | "scanning" | "error">("starting");
  const [errorMsg, setErrorMsg] = useState("");
  const [imageError, setImageError] = useState("");
  const [decodingImage, setDecodingImage] = useState(false);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const handleClose = useCallback(() => {
    stopCamera();
    onClose();
  }, [stopCamera, onClose]);

  useEffect(() => {
    let active = true;
    let scanTimer: ReturnType<typeof setInterval> | null = null;

    const startCamera = async () => {
      if (
        typeof navigator === "undefined" ||
        !navigator.mediaDevices ||
        !navigator.mediaDevices.getUserMedia
      ) {
        if (!active) return;
        setStatus("error");
        setErrorMsg(
          "Live camera access is unavailable on this browser or device. Use the photo upload option below instead."
        );
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } },
          audio: false,
        });

        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = stream;
        const video = videoRef.current;
        if (video) {
          video.srcObject = stream;
          await video.play();
        }
        setStatus("scanning");

        scanTimer = setInterval(() => {
          if (detectedRef.current) return;
          const v = videoRef.current;
          const c = canvasRef.current;
          if (!v || !c || v.readyState < 2 || v.videoWidth === 0 || v.videoHeight === 0) return;

          const ctx = c.getContext("2d", { willReadFrequently: true });
          if (!ctx) return;

          c.width = v.videoWidth;
          c.height = v.videoHeight;
          ctx.drawImage(v, 0, 0, c.width, c.height);
          const imageData = ctx.getImageData(0, 0, c.width, c.height);
          const result = jsQR(imageData.data, imageData.width, imageData.height, {
            inversionAttempts: "dontInvert",
          });

          if (result && result.data) {
            detectedRef.current = true;
            if (scanTimer) clearInterval(scanTimer);
            stopCamera();
            onDetected(result.data.trim());
          }
        }, 180);
      } catch (err) {
        if (!active) return;
        setStatus("error");
        const message =
          err instanceof Error && err.name === "NotAllowedError"
            ? "Camera permission was denied. Allow camera access in your browser settings, or scan from a photo below."
            : "Could not access a camera on this device. You can still upload or snap a QR photo below.";
        setErrorMsg(message);
      }
    };

    void startCamera();

    return () => {
      active = false;
      if (scanTimer) clearInterval(scanTimer);
      stopCamera();
    };
  }, [onDetected, stopCamera]);

  const handleImageUpload = async (file: File | null) => {
    if (!file) return;
    setImageError("");
    setDecodingImage(true);
    try {
      const bitmap = await createImageBitmap(file);
      const canvas = document.createElement("canvas");
      const maxDim = 1280;
      const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        setImageError("Could not process image in this browser.");
        return;
      }
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const result = jsQR(imgData.data, imgData.width, imgData.height, {
        inversionAttempts: "attemptBoth",
      });
      bitmap.close();
      if (!result || !result.data) {
        setImageError("No QR code was detected in that image. Try a clearer, closer photo.");
        return;
      }
      stopCamera();
      onDetected(result.data.trim());
    } catch {
      setImageError("Failed to read that image file.");
    } finally {
      setDecodingImage(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-[1px] flex items-center justify-center p-4"
      onClick={handleClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#0F294A] text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-sm">
            <Camera className="w-4 h-4 text-blue-300" />
            Live Camera QR Scanner
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="text-slate-300 hover:text-white p-1"
            aria-label="Close camera scanner"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {status !== "error" ? (
            <div className="relative rounded-xl overflow-hidden bg-slate-950 aspect-square w-full max-h-[340px] flex items-center justify-center">
              <video
                ref={videoRef}
                playsInline
                muted
                autoPlay
                className="w-full h-full object-cover"
              />
              {/* Scanning reticle */}
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="w-52 h-52 relative">
                  <span className="absolute top-0 left-0 w-7 h-7 border-t-4 border-l-4 border-emerald-400 rounded-tl-lg" />
                  <span className="absolute top-0 right-0 w-7 h-7 border-t-4 border-r-4 border-emerald-400 rounded-tr-lg" />
                  <span className="absolute bottom-0 left-0 w-7 h-7 border-b-4 border-l-4 border-emerald-400 rounded-bl-lg" />
                  <span className="absolute bottom-0 right-0 w-7 h-7 border-b-4 border-r-4 border-emerald-400 rounded-br-lg" />
                </div>
              </div>
              {status === "starting" && (
                <div className="absolute inset-0 bg-slate-950/75 text-white flex flex-col items-center justify-center gap-2 text-xs">
                  <Loader2 className="w-6 h-6 animate-spin text-emerald-400" />
                  <span>Starting camera...</span>
                </div>
              )}
              <canvas ref={canvasRef} className="hidden" />
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {status === "scanning" && (
            <p className="text-xs text-center text-slate-500">
              Point your phone camera at a driver&apos;s VMS QR Pass to verify instantly.
            </p>
          )}

          <div className="pt-2 border-t border-slate-100 space-y-2">
            <label className="w-full py-2.5 px-4 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer flex items-center justify-center gap-2 transition-colors">
              {decodingImage ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <ImageUp className="w-4 h-4 text-[#0F294A]" />
              )}
              {decodingImage ? "Reading QR image..." : "Scan from Photo / Image"}
              <input
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0] ?? null;
                  void handleImageUpload(file);
                  e.target.value = "";
                }}
              />
            </label>
            {imageError && (
              <p className="text-xs text-red-600 text-center font-medium">{imageError}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
