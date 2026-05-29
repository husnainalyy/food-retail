import Image from "next/image";
import { User } from "lucide-react";

import { cn } from "@/lib/utils";

type ProfileAvatarProps = {
  name: string;
  photoUrl: string | null;
  size?: "md" | "lg";
  className?: string;
};

export function ProfileAvatar({ name, photoUrl, size = "lg", className }: ProfileAvatarProps) {
  const dim = size === "lg" ? "size-24" : "size-14";
  const icon = size === "lg" ? "size-10" : "size-6";

  return (
    <div
      className={cn(
        "relative shrink-0 overflow-hidden rounded-2xl border border-border/70 bg-muted",
        dim,
        className
      )}
    >
      {photoUrl ? (
        <Image src={photoUrl} alt={name} fill className="object-cover" unoptimized />
      ) : (
        <div className="flex size-full items-center justify-center text-muted-foreground">
          <User className={icon} aria-hidden />
        </div>
      )}
    </div>
  );
}
