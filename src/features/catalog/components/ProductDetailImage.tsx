import { useState } from "react";
import { cn } from "@/lib/utils";
import { ProductImage } from "./ProductImage";
import { getProductName } from "../utils/getProductName";
import type { CatalogProduct } from "../catalogApi";

type GalleryProduct = CatalogProduct & {
  imageUrl?: string | null;
  images?: { id: string; position: number; imageUrl: string }[];
};

function ProductGallery({ product }: { product: GalleryProduct }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const images = [...(product.images ?? [])].sort(
    (a, b) => a.position - b.position,
  );
  const current = images.find((image) => image.id === selectedId) ?? images[0];
  const name = getProductName(product);
  return (
    <div className="min-w-0 space-y-3">
      <ProductImage
        image={current?.imageUrl ?? product.imageUrl ?? product.image}
        name={name}
        loading="eager"
        className="h-72 w-full rounded-2xl p-8 sm:h-96 lg:h-112"
        imageClassName="transition-transform duration-500 hover:scale-105 motion-reduce:transform-none"
      />
      {images.length > 1 && (
        <div
          role="group"
          aria-label="Galería de fotografías del producto"
          className="catalog-scrollbar flex gap-2 overflow-x-auto pb-1"
        >
          {images.map((image, index) => (
            <button
              type="button"
              key={image.id}
              aria-label={`Ver imagen ${index + 1} de ${images.length}`}
              aria-pressed={current?.id === image.id}
              onClick={() => setSelectedId(image.id)}
              className={cn(
                "relative size-18 shrink-0 cursor-pointer overflow-hidden rounded-xl border-2 bg-white p-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 sm:size-20",
                current?.id === image.id
                  ? "border-brand"
                  : "border-border hover:border-brand/50",
              )}
            >
              <img
                src={image.imageUrl}
                alt=""
                loading="lazy"
                decoding="async"
                className="size-full object-contain"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
export function ProductDetailImage({ product }: { product: GalleryProduct }) {
  return <ProductGallery key={product.id} product={product} />;
}
