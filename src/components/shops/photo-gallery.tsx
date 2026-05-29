"use client";

import Image from "next/image";
import { useState } from "react";

import {
  ShopPhotoGrid,
  shopPhotoTileClass,
} from "@/components/shops/shop-photo-grid";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export type GalleryPhoto = {
  id: string;
  url: string;
};

type PhotoGalleryProps = {
  photos: GalleryPhoto[];
};

export function PhotoGallery({ photos }: PhotoGalleryProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const active = activeIndex != null ? photos[activeIndex] : null;

  if (photos.length === 0) {
    return <p className="text-sm text-muted-foreground">No photos uploaded.</p>;
  }

  return (
    <>
      {photos.length === 1 ? (
        <button
          type="button"
          onClick={() => setActiveIndex(0)}
          className={cn(shopPhotoTileClass, "aspect-[4/3] max-h-64 w-full sm:max-h-80")}
        >
          <Image
            src={photos[0].url}
            alt="Shop photo"
            fill
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 66vw"
          />
        </button>
      ) : (
        <ShopPhotoGrid>
          {photos.map((photo, index) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => setActiveIndex(index)}
              className={cn(
                shopPhotoTileClass,
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              )}
            >
              <Image
                src={photo.url}
                alt={`Shop photo ${index + 1}`}
                fill
                className="object-cover"
                sizes="(max-width: 640px) 33vw, 20vw"
              />
            </button>
          ))}
        </ShopPhotoGrid>
      )}

      <Dialog
        open={activeIndex != null}
        onOpenChange={(open) => !open && setActiveIndex(null)}
      >
        <DialogContent className="max-w-[min(100vw-2rem,42rem)] border-0 bg-black/95 p-2 sm:p-4">
          <DialogTitle className="sr-only">Shop photo</DialogTitle>
          {active && (
            <div className="relative mx-auto aspect-[4/3] w-full max-h-[70vh] min-h-[12rem]">
              <Image
                src={active.url}
                alt="Shop photo full size"
                fill
                className="object-contain"
                sizes="(max-width: 42rem) 100vw"
                priority
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
