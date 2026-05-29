"use client";

import Image from "next/image";
import { ImagePlus, X } from "lucide-react";
import { useRef, useState } from "react";

import {
  ShopPhotoGrid,
  shopPhotoTileClass,
} from "@/components/shops/shop-photo-grid";
import { cn } from "@/lib/utils";

const MAX_PHOTOS = 5;

export type PhotoPreview = {
  id: string;
  file?: File;
  url: string;
  isExisting?: boolean;
  storagePath?: string;
};

type PhotoUploadProps = {
  photos: PhotoPreview[];
  onChange: (photos: PhotoPreview[]) => void;
  className?: string;
};

export function PhotoUpload({ photos, onChange, className }: PhotoUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  function handleFiles(fileList: FileList | null) {
    if (!fileList?.length) return;
    setError(null);

    const incoming = Array.from(fileList);
    if (photos.length + incoming.length > MAX_PHOTOS) {
      setError(`Maximum ${MAX_PHOTOS} photos allowed.`);
      return;
    }

    const newPreviews: PhotoPreview[] = incoming.map((file) => ({
      id: `new-${crypto.randomUUID()}`,
      file,
      url: URL.createObjectURL(file),
    }));

    onChange([...photos, ...newPreviews]);
    if (inputRef.current) inputRef.current.value = "";
  }

  function removePhoto(id: string) {
    const target = photos.find((p) => p.id === id);
    if (target?.file && target.url.startsWith("blob:")) {
      URL.revokeObjectURL(target.url);
    }
    onChange(photos.filter((p) => p.id !== id));
  }

  const atLimit = photos.length >= MAX_PHOTOS;

  return (
    <div className={cn("min-w-0 w-full max-w-full space-y-3", className)}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-[0.8125rem] font-semibold text-foreground/90">Photos</p>
        <span className="shrink-0 text-xs text-muted-foreground">
          {photos.length}/{MAX_PHOTOS}
        </span>
      </div>

      <ShopPhotoGrid>
        {photos.map((photo) => (
          <div key={photo.id} className={shopPhotoTileClass}>
            <Image
              src={photo.url}
              alt="Shop photo preview"
              fill
              className="object-cover"
              sizes="(max-width: 640px) 33vw, 20vw"
              unoptimized
            />
            <button
              type="button"
              onClick={() => removePhoto(photo.id)}
              className="absolute right-1 top-1 flex size-7 items-center justify-center rounded-full bg-black/60 text-white sm:size-6"
              aria-label="Remove photo"
            >
              <X className="size-3.5" aria-hidden />
            </button>
          </div>
        ))}

        {!atLimit && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className={cn(
              shopPhotoTileClass,
              "flex flex-col items-center justify-center gap-1 border-dashed bg-muted/40 text-muted-foreground transition-colors hover:border-primary/40 hover:bg-muted"
            )}
          >
            <ImagePlus className="size-5 sm:size-6" aria-hidden />
            <span className="text-[0.625rem] font-medium sm:text-xs">Add</span>
          </button>
        )}
      </ShopPhotoGrid>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        className="sr-only"
        onChange={(e) => handleFiles(e.target.files)}
        disabled={atLimit}
      />

      {error && (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export function getNewPhotoFiles(photos: PhotoPreview[]): File[] {
  return photos.filter((p) => p.file).map((p) => p.file!);
}
