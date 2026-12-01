import { ProductImage } from "./ProductImage";

import { getProductName } from "../utils/getProductName";

import type { CatalogProduct } from "../catalogApi";

interface ProductDetailImageProps {
  product: CatalogProduct;
}

export function ProductDetailImage({ product }: ProductDetailImageProps) {
  return (
    <div className="min-w-0">
      <ProductImage
        image={product.image}
        name={getProductName(product)}
        loading="eager"
        className="
          h-72 w-full rounded-2xl p-8
          sm:h-96
          lg:h-112
        "
        imageClassName="
          transition-transform duration-500
          hover:scale-105
          motion-reduce:transform-none
        "
      />
    </div>
  );
}
