"use client";

import Image from "next/image";
import { Camera, User, X } from "lucide-react";
import { useRef, useState } from "react";

import { cn } from "@/lib/utils";

type ProfilePhotoUploadProps = {
  photoUrl: string | null;
  file: File | null;
  onFileChange: (file: File | null) => void;
  removeExisting: boolean;
  onRemoveExistingChange: (remove: boolean) => void;
  label?: string;
  className?: string;
};

export function ProfilePhotoUpload({
  photoUrl,
  file,
  onFileChange,
  removeExisting,
  onRemoveExistingChange,
  label = "Profile photo",
  className,
}: ProfilePhotoUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const displayUrl =
    file && previewUrl
      ? previewUrl
      : !removeExisting && photoUrl
        ? photoUrl
        : null;

  function handleFile(fileList: FileList | null) {
    if (!fileList?.length) return;
    setError(null);
    const picked = fileList[0];
    if (!picked.type.startsWith("image/")) {
      setError("Please choose an image file.");
      return;
    }
    if (previewUrl?.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrl);
    }
    onFileChange(picked);
    onRemoveExistingChange(false);
    setPreviewUrl(URL.createObjectURL(picked));
    if (inputRef.current) inputRef.current.value = "";
  }

  function clearPhoto() {
    if (previewUrl?.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
    onFileChange(null);
    if (photoUrl) {
      onRemoveExistingChange(true);
    }
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <div className={cn("space-y-3", className)}>
      <p className="text-[0.8125rem] font-semibold text-foreground/90">{label}</p>
      <div className="flex items-center gap-4">
        <div className="relative size-24 shrink-0 overflow-hidden rounded-2xl border border-border/70 bg-muted">
          {displayUrl ? (
            <Image
              src={displayUrl}
              alt="Profile"
              fill
              className="object-cover"
              unoptimized
            />
          ) : (
            <div className="flex size-full items-center justify-center text-muted-foreground">
              <User className="size-10" aria-hidden />
            </div>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted"
          >
            <Camera className="size-4" aria-hidden />
            {displayUrl ? "Change photo" : "Add photo"}
          </button>
          {displayUrl && (
            <button
              type="button"
              onClick={clearPhoto}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl px-2 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10"
            >
              <X className="size-4" aria-hidden />
              Remove
            </button>
          )}
          <p className="text-xs text-muted-foreground">Optional · JPG, PNG or WebP</p>
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        onChange={(e) => handleFile(e.target.files)}
      />
      {error && (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export function buildPhotoFormData(file: File | null): FormData | null {
  if (!file) return null;
  const formData = new FormData();
  formData.append("photo", file);
  return formData;
}
