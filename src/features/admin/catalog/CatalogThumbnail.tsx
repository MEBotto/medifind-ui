import { useState } from "react";
import { Package } from "lucide-react";
import { cn } from "@/lib/utils";
function imageSource(path?: string | null) {
  if (!path || !/^\/api\/media\/public\/[0-9a-f-]{36}$/i.test(path))
    return null;
  const base = (import.meta.env.VITE_API_URL || "/api").replace(/\/+$/, "");
  return base + path.slice(4);
}
export function CatalogThumbnail({
  path,
  className,
}: {
  path?: string | null;
  className?: string;
}) {
  const source = imageSource(path);
  return (
    <Thumbnail key={source ?? "empty"} source={source} className={className} />
  );
}
function Thumbnail({
  source,
  className,
}: {
  source: string | null;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  return (
    <span
      className={cn(
        "grid size-14 shrink-0 place-items-center overflow-hidden rounded-xl bg-brand-soft text-brand-text",
        className,
      )}
    >
      {source && !failed ? (
        <img
          src={source}
          alt=""
          loading="lazy"
          className="size-full object-contain"
          onError={() => setFailed(true)}
        />
      ) : (
        <Package className="size-6" aria-hidden />
      )}
    </span>
  );
}
