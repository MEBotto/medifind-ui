import { useState } from "react";
import { Store, ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { pharmacyMediaUrl } from "../utils/pharmacyMediaUrl";
function ImageContent({
  src,
  alt,
  className,
  fallback,
}: {
  src: string;
  alt: string;
  className?: string;
  fallback: "logo" | "cover";
}) {
  const [failed, setFailed] = useState(false);
  return failed ? (
    <Placeholder type={fallback} />
  ) : (
    <img
      src={src}
      alt={alt}
      className={cn("h-full w-full object-contain", className)}
      onError={() => setFailed(true)}
      decoding="async"
      loading="lazy"
    />
  );
}
function Placeholder({ type }: { type: "logo" | "cover" }) {
  const Icon = type === "logo" ? Store : ImageIcon;
  return (
    <div className="flex h-full w-full items-center justify-center bg-brand-soft text-brand-text">
      <Icon
        className={type === "logo" ? "size-7" : "size-10"}
        strokeWidth={1.5}
        aria-hidden="true"
      />
    </div>
  );
}
export function PharmacyBrandImage({
  path,
  alt,
  type = "logo",
  className,
  imageClassName,
}: {
  path?: string | null;
  alt: string;
  type?: "logo" | "cover";
  className?: string;
  imageClassName?: string;
}) {
  const src = pharmacyMediaUrl(path);
  return (
    <div
      className={cn(
        "relative shrink-0 overflow-hidden rounded-xl bg-white",
        className,
      )}
    >
      {src ? (
        <ImageContent
          key={src}
          src={src}
          alt={alt}
          fallback={type}
          className={imageClassName}
        />
      ) : (
        <Placeholder type={type} />
      )}
    </div>
  );
}
