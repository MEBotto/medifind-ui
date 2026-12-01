import { Link } from "react-router-dom";

import {
  ShoppingCart,
  CircleCheck,
  CircleX,
  MapPin,
  LoaderCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

import { ProductImage } from "./ProductImage";
import { PharmacyBadge } from "./PharmacyBadge";

import { formatPrice, formatDistance } from "@/lib/formatters";

import { getProductName } from "../utils/getProductName";
import { catalogRoutes } from "../utils/catalogRoutes";

import type { CatalogProduct, ProductAvailability } from "../catalogApi";

interface ProductListingCardProps {
  product: CatalogProduct;
  availability: ProductAvailability;

  onAddToCart: (
    product: CatalogProduct,
    availability: ProductAvailability,
  ) => void;

  isAddingToCart?: boolean;
  showPharmacy?: boolean;
}

export function ProductListingCard({
  product,
  availability,
  onAddToCart,
  isAddingToCart = false,
  showPharmacy = true,
}: ProductListingCardProps) {
  const productName = getProductName(product);

  const available = availability.available;

  const hasPrice =
    availability.price !== null &&
    availability.price.trim() !== "" &&
    Number.isFinite(Number(availability.price)) &&
    Number(availability.price) >= 0;

  const canAddToCart = available && hasPrice && !isAddingToCart;

  const distance = formatDistance(availability.distanceKm);

  const productUrl = catalogRoutes.pharmacyProduct(
    product.id,
    availability.pharmacy.id,
  );

  const handleAddToCart = () => {
    if (!canAddToCart) return;

    onAddToCart(product, availability);
  };

  const buttonLabel = !available
    ? "No disponible"
    : !hasPrice
      ? "Consultar precio"
      : isAddingToCart
        ? "Agregando..."
        : "Agregar al carrito";

  return (
    <Card
      className="
        group relative h-full min-w-0
        gap-0 overflow-hidden rounded-2xl p-2.5

        border-slate-200 bg-white shadow-sm

        transition-all duration-300
        hover:-translate-y-0.5
        hover:border-sky-300
        hover:shadow-md
        hover:shadow-sky-900/5

        dark:border-slate-800
        dark:bg-slate-900
        dark:hover:border-sky-800
        dark:hover:shadow-black/20

        motion-reduce:transform-none
        motion-reduce:transition-none
      "
    >
      {/* Product image */}
      <div className="relative">
        <ProductImage
          image={product.image}
          name={productName}
          className="h-44 px-4 pb-3 pt-10"
          imageClassName="
            transition-transform duration-300
            group-hover:scale-105
            motion-reduce:transform-none
          "
        />

        {/* Category and availability */}
        <div
          className="
            pointer-events-none absolute inset-x-0
            top-0 z-10 flex flex-wrap items-center
            justify-between gap-1.5 p-2
          "
        >
          {product.category && (
            <Badge
              variant="outline"
              className="
                max-w-full border-slate-200
                bg-white/90 px-2 py-0.5
                text-[10px] font-medium
                text-slate-600 backdrop-blur-sm

                dark:border-slate-700
                dark:bg-slate-900/90
                dark:text-slate-300
              "
            >
              <span className="truncate">{product.category.name}</span>
            </Badge>
          )}

          <span
            className={`
              ml-auto inline-flex shrink-0
              items-center gap-1
              text-[11px] font-medium

              ${
                available
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-slate-500 dark:text-slate-400"
              }
            `}
          >
            {available ? (
              <CircleCheck className="size-3" />
            ) : (
              <CircleX className="size-3" />
            )}

            {available ? "Disponible" : "Sin stock"}
          </span>
        </div>
      </div>

      <CardContent
        className="
          flex flex-1 flex-col
          gap-2.5 px-1.5 pb-1.5 pt-3
        "
      >
        {/* Product information */}
        <div className="space-y-1">
          <p
            className="
              truncate text-[11px] font-medium
              uppercase tracking-wider
              text-slate-500 dark:text-slate-400
            "
          >
            {product.laboratory?.name ?? "Laboratorio no informado"}
          </p>

          <h3
            className="
              line-clamp-2 min-h-10
              text-base font-semibold leading-5
              text-slate-900 dark:text-slate-100

              transition-colors
              group-hover:text-brand-text
            "
          >
            <Link
              to={productUrl}
              className="
                after:absolute after:inset-0
                after:rounded-2xl

                focus-visible:outline-none
                focus-visible:after:ring-2
                focus-visible:after:ring-brand
              "
            >
              {productName}
            </Link>
          </h3>

          <p
            className="
              truncate text-xs leading-5
              text-slate-500 dark:text-slate-400
            "
            title={product.presentation ?? undefined}
          >
            {product.presentation ?? "Presentación no informada"}
          </p>
        </div>

        {/* Pharmacy information */}
        {showPharmacy && (
          <div
            className="
              flex min-h-6 flex-wrap
              items-center gap-x-2 gap-y-1
            "
          >
            <PharmacyBadge
              name={availability.pharmacy.name}
              className="px-2 py-0.5 text-[11px]"
            />

            {distance && (
              <span
                className="
                  inline-flex shrink-0 items-center gap-1
                  text-[11px] font-medium
                  text-slate-500 dark:text-slate-400
                "
              >
                <MapPin className="size-3" />

                {distance}
              </span>
            )}
          </div>
        )}

        {/* Price and actions */}
        <div
          className="
            mt-auto space-y-3
            border-t border-slate-100 pt-3
            dark:border-slate-800
          "
        >
          <div className="space-y-0.5">
            <p
              className="
                text-[11px] font-medium
                text-slate-500 dark:text-slate-400
              "
            >
              Precio sin cobertura
            </p>

            <p
              className="
                text-[22px] font-bold
                leading-7 tracking-tight
                text-slate-900 dark:text-slate-100
              "
            >
              {formatPrice(availability.price)}
            </p>

            <p
              className="
                text-[11px] leading-4
                text-slate-500 dark:text-slate-400
              "
            >
              Sin descuentos de obra social o prepaga.
            </p>
          </div>

          <Button
            type="button"
            disabled={!canAddToCart}
            onClick={handleAddToCart}
            className="
              relative z-10 h-10 w-full
              cursor-pointer gap-2 rounded-xl
              px-2 text-xs font-medium

              bg-brand text-brand-foreground
              hover:bg-brand-hover

              transition-all duration-200
              active:scale-[0.98]

              disabled:cursor-not-allowed
              disabled:opacity-50
            "
          >
            {isAddingToCart ? (
              <LoaderCircle
                className="
                  size-4 shrink-0 animate-spin
                  motion-reduce:animate-none
                "
              />
            ) : (
              <ShoppingCart className="size-4 shrink-0" />
            )}

            {buttonLabel}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
