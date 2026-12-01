import { Link } from "react-router-dom";

import { ChevronRight, House } from "lucide-react";

import { catalogRoutes } from "../utils/catalogRoutes";
import { getProductName } from "../utils/getProductName";

import type { CatalogProduct } from "../catalogApi";
import type { PharmacyCardData } from "@/features/pharmacies/types/pharmacy.types";

interface ProductDetailBreadcrumbProps {
  product: CatalogProduct;
  pharmacy?: PharmacyCardData;
}

export function ProductDetailBreadcrumb({
  product,
  pharmacy,
}: ProductDetailBreadcrumbProps) {
  const productName = getProductName(product);

  const linkClassName = `
    shrink-0 transition-colors
    hover:text-brand-text hover:underline
  `;

  return (
    <nav aria-label="Ruta de navegación">
      <ol
        className="
          flex flex-wrap items-center gap-x-2 gap-y-1
          text-xs text-muted-foreground sm:text-sm
        "
      >
        <li>
          <Link to="/dashboard" aria-label="Inicio" className={linkClassName}>
            <House className="size-4" />
          </Link>
        </li>

        <li aria-hidden="true">
          <ChevronRight className="size-3.5" />
        </li>

        <li>
          <Link to={catalogRoutes.products} className={linkClassName}>
            Productos
          </Link>
        </li>

        <li aria-hidden="true">
          <ChevronRight className="size-3.5" />
        </li>

        {pharmacy ? (
          <>
            <li>
              <Link
                to={catalogRoutes.product(product.id)}
                className={linkClassName}
              >
                {productName}
              </Link>
            </li>

            <li aria-hidden="true">
              <ChevronRight className="size-3.5" />
            </li>

            <li aria-current="page" className="font-medium text-foreground">
              {pharmacy.name}
            </li>
          </>
        ) : (
          <li aria-current="page" className="font-medium text-foreground">
            {productName}
          </li>
        )}
      </ol>
    </nav>
  );
}
