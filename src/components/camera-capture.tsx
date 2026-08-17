"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Camera, ImagePlus, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface CameraCaptureProps {
  onCapture: (file: File, previewUrl: string) => void;
  disabled?: boolean;
}

export function CameraCapture({ onCapture, disabled }: CameraCaptureProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!cameraActive || !stream || !video) return;

    video.srcObject = stream;
    void video.play().catch((err) => {
      console.error(err);
      setError("Camera preview could not start. You can still upload a photo.");
    });
  }, [cameraActive, stream]);

  const startCamera = useCallback(async () => {
    setError(null);
    setStarting(true);
    try {
      const media = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 1280 } },
        audio: false,
      });
      setCameraActive(true);
      setStream(media);
    } catch (err) {
      console.error(err);
      setError("Camera access denied or unavailable. You can still upload a photo.");
    } finally {
      setStarting(false);
    }
  }, []);

  const stopCamera = useCallback(() => {
    stream?.getTracks().forEach((t) => t.stop());
    setStream(null);
    setCameraActive(false);
  }, [stream]);

  const takePhoto = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (!video.videoWidth || !video.videoHeight) {
      setError("Camera is still warming up. Try again in a moment.");
      return;
    }

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0);

    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const file = new File([blob], `moss-${Date.now()}.jpg`, { type: "image/jpeg" });
        const url = URL.createObjectURL(blob);
        stopCamera();
        onCapture(file, url);
      },
      "image/jpeg",
      0.92
    );
  }, [onCapture, stopCamera]);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    onCapture(file, url);
  };

  return (
    <div className="space-y-4">
      {/* Live camera view */}
      {cameraActive && (
        <div className="relative overflow-hidden rounded-2xl border border-emerald-700/40 bg-black aspect-square">
          <video
            ref={videoRef}
            playsInline
            muted
            className="h-full w-full object-cover"
            aria-label="Live camera preview"
          />
          {/* Guidance overlay */}
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <div className="h-48 w-48 rounded-full border-2 border-dashed border-emerald-400/60" />
            <p className="mt-3 rounded-full bg-black/60 px-3 py-1 text-xs text-emerald-100">
              Fill the frame with the moss or lichen
            </p>
          </div>
          <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-3">
            <Button
              type="button"
              size="lg"
              onClick={takePhoto}
              className="rounded-full shadow-lg"
              aria-label="Take photo"
            >
              <Camera className="h-5 w-5" />
              Capture
            </Button>
            <Button
              type="button"
              size="icon"
              variant="secondary"
              onClick={stopCamera}
              aria-label="Close camera"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
        </div>
      )}

      {!cameraActive && (
        <div
          className={cn(
            "flex flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed border-emerald-700/50 bg-emerald-950/30 px-6 py-12 text-center",
            disabled && "opacity-60"
          )}
        >
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-800/40 text-emerald-300">
            <Camera className="h-8 w-8" />
          </div>
          <div>
            <p className="font-medium text-emerald-100">Photograph a moss or lichen</p>
            <p className="mt-1 text-sm text-emerald-300/70">
              Best results in natural light, fill the frame
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            <Button
              type="button"
              onClick={startCamera}
              disabled={disabled || starting}
              size="lg"
            >
              {starting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Starting…
                </>
              ) : (
                <>
                  <Camera className="h-4 w-4" />
                  Open Camera
                </>
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="lg"
              disabled={disabled}
              onClick={() => inputRef.current?.click()}
            >
              <ImagePlus className="h-4 w-4" />
              Upload Photo
            </Button>
          </div>

          {error && (
            <p className="text-sm text-amber-300" role="alert">
              {error}
            </p>
          )}
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={handleFile}
        aria-label="Upload photo of moss or lichen"
      />
    </div>
  );
}
