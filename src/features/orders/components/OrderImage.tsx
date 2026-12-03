import { useState } from "react";
import { Package, Store } from "lucide-react";
import { cn } from "@/lib/utils";

function Image({
  src,
  name,
  pharmacy,
}: {
  src: string;
  name: string;
  pharmacy: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const Icon = pharmacy ? Store : Package;
  return failed ? (
    <Icon className="size-6 text-brand-text" aria-hidden="true" />
  ) : (
    <img
      src={src}
      alt={name}
      className="size-full object-contain p-1"
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}
export function OrderImage({
  src,
  name,
  pharmacy = false,
  className,
}: {
  src?: string | null;
  name: string;
  pharmacy?: boolean;
  className?: string;
}) {
  const Icon = pharmacy ? Store : Package;
  // Only accept public media paths returned by the backend; avoid private or external URLs.
  const valid = src && /^\/api\/media\/public\/[0-9a-f-]{36}$/i.test(src);
  const base = (import.meta.env.VITE_API_URL || "/api").replace(/\/$/, "");
  const url = valid ? base + src.slice("/api".length) : null;
  return (
    <div
      className={cn(
        "flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-sky-100 bg-brand-soft dark:border-sky-900",
        className,
      )}
    >
      {url ? (
        <Image key={url} src={url} name={name} pharmacy={pharmacy} />
      ) : (
        <Icon className="size-6 text-brand-text" aria-hidden="true" />
      )}
    </div>
  );
}
