import { useState } from "react";
import { Package } from "lucide-react";

import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

interface ProductImageProps {
  image?: string | null;
  name: string;
  className?: string;
  imageClassName?: string;
  loading?: "lazy" | "eager";
}

interface ImageContentProps {
  src: string;
  name: string;
  imageClassName?: string;
  loading: "lazy" | "eager";
}

function ImagePlaceholder() {
  return (
    <div
      className="
        flex h-full w-full flex-col
        items-center justify-center gap-3 p-4
      "
    >
      <div
        className="
          flex size-20 items-center justify-center
          rounded-2xl bg-brand-soft
          text-brand-text
        "
      >
        <Package className="size-10" strokeWidth={1.4} aria-hidden="true" />
      </div>

      <span
        className="
          text-center text-xs
          text-slate-500 dark:text-slate-400
        "
      >
        Imagen no disponible
      </span>
    </div>
  );
}

function ImageContent({
  src,
  name,
  imageClassName,
  loading,
}: ImageContentProps) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  if (failed) {
    return <ImagePlaceholder />;
  }

  return (
    <>
      {!loaded && <Skeleton className="absolute inset-4 rounded-xl" />}

      <img
        src={src}
        alt={name}
        loading={loading}
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className={cn(
          "h-full w-full object-contain",
          "transition-opacity duration-300",
          loaded ? "opacity-100" : "opacity-0",
          imageClassName,
        )}
      />
    </>
  );
}

export function ProductImage({
  image,
  name,
  className,
  imageClassName,
  loading = "lazy",
}: ProductImageProps) {
  const src = image?.trim();

  return (
    <div
      className={cn(
        "relative flex h-48 w-full items-center",
        "justify-center overflow-hidden rounded-xl",
        "bg-slate-50 dark:bg-slate-800/60",
        className,
      )}
    >
      {src ? (
        <ImageContent
          key={src}
          src={src}
          name={name}
          loading={loading}
          imageClassName={imageClassName}
        />
      ) : (
        <ImagePlaceholder />
      )}
    </div>
  );
}
