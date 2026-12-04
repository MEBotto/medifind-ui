import { useCallback, useState } from "react";
import { useAppDispatch } from "@/app/hooks";
import { Package, CheckCircle2 } from "lucide-react";
import { AsyncCombobox } from "@/components/common/AsyncCombobox";
import { getProductName } from "@/features/catalog/utils/getProductName";
import {
  inventoryApi,
  type InventoryOwner,
  type InventoryProduct,
} from "../inventoryApi";

interface Props {
  owner: InventoryOwner;
  value: InventoryProduct | null;
  onChange: (product: InventoryProduct | null) => void;
  disabled?: boolean;
}

// A dedicated thumbnail avoids inheriting the large product-detail image layout.
function InventoryPreviewThumbnail({
  src,
  name,
}: {
  src?: string | null;
  name: string;
}) {
  const [failed, setFailed] = useState(false);
  return (
    <div
      className="relative flex items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900"
      style={{
        width: 96,
        height: 96,
        minWidth: 96,
        maxWidth: 96,
        flex: "0 0 96px",
      }}
    >
      {src && !failed ? (
        <img
          src={src}
          alt={name}
          onError={() => setFailed(true)}
          className="p-2"
          style={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
            display: "block",
          }}
        />
      ) : (
        <div
          className="flex size-12 items-center justify-center rounded-xl bg-brand-soft text-brand-text"
          role="img"
          aria-label="Imagen no disponible"
        >
          <Package className="size-6" aria-hidden="true" />
        </div>
      )}
    </div>
  );
}

export function InventoryProductPreview({
  product,
}: {
  product: InventoryProduct;
}) {
  const image = product.imageUrl ?? product.image;
  const name = getProductName(product);

  return (
    <div
      className="rounded-2xl border border-slate-200 bg-slate-50 p-3 sm:p-4 dark:border-slate-800 dark:bg-slate-800/40"
      style={{
        display: "grid",
        gridTemplateColumns: "96px minmax(0, 1fr)",
        alignItems: "start",
        gap: 12,
        width: "100%",
        minWidth: 0,
      }}
    >
      <InventoryPreviewThumbnail
        key={image ?? product.id}
        src={image}
        name={name}
      />
      <div
        className="min-w-0 space-y-1.5"
        style={{ minWidth: 0, overflowWrap: "anywhere" }}
      >
        <span className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-brand-soft px-2 py-1 text-[11px] font-medium text-brand-text">
          <CheckCircle2 className="size-3.5 shrink-0" /> Producto del catálogo
        </span>
        <h3 className="text-sm font-semibold leading-snug sm:text-base">
          {name}
        </h3>
        <div className="space-y-1 text-xs leading-relaxed text-muted-foreground">
          <p>
            {[product.laboratory?.name, product.presentation]
              .filter(Boolean)
              .join(" · ") || "Sin información adicional"}
          </p>
          <p>{product.category?.name ?? "Sin categoría"}</p>
          {product.barcode && <p>Código: {product.barcode}</p>}
        </div>
      </div>
    </div>
  );
}

const productKey = (product: InventoryProduct) => product.id;
const validSearch = (search: string) => /[\p{L}\p{N}]{2}/u.test(search);

export function InventoryProductSelect({
  owner,
  value,
  onChange,
  disabled = false,
}: Props) {
  const dispatch = useAppDispatch();
  const { userId, generation, pharmacyId } = owner;
  const loadPage = useCallback(
    (search: string, page: number) => {
      // One-shot query: cache results but do not keep an active subscription
      // that can refetch automatically on unrelated inventory invalidation.
      const request = dispatch(
        inventoryApi.endpoints.searchAvailableInventoryCatalog.initiate(
          { userId, generation, pharmacyId, search, page, limit: 20 },
          { subscribe: false, forceRefetch: false },
        ),
      );
      return {
        promise: request
          .unwrap()
          .then((result) => ({
            items: result.data,
            hasMore: result.pagination.hasMore,
          })),
        abort: () => request.abort(),
      };
    },
    [dispatch, userId, generation, pharmacyId],
  );

  return (
    <div className="min-w-0 space-y-3">
      <AsyncCombobox<InventoryProduct>
        label="Producto del catálogo"
        required
        value={value}
        onChange={onChange}
        getKey={productKey}
        getLabel={getProductName}
        loadPage={loadPage}
        validateSearch={validSearch}
        disabled={disabled}
        placeholder="Buscar y seleccionar un producto..."
        searchHint="Ingresá al menos 2 letras o números consecutivos."
        minChars={2}
        debounceMs={700}
        maxResults={200}
        renderOption={(product) => (
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand-text">
              <Package className="size-4" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1 space-y-0.5">
              <p className="wrap-anywhere text-sm font-semibold">
                {getProductName(product)}
              </p>
              <p className="wrap-anywhere text-xs text-muted-foreground">
                {[product.laboratory?.name, product.presentation]
                  .filter(Boolean)
                  .join(" · ") || "Producto del catálogo"}
              </p>
              {product.barcode && (
                <p className="wrap-anywhere text-[11px] text-muted-foreground">
                  {product.barcode}
                </p>
              )}
            </div>
          </div>
        )}
      />
      <p className="text-xs text-muted-foreground">
        Solo aparecen productos que todavía no están en el inventario de tu
        farmacia. Si ya está asociado, editalo desde Mis productos.
      </p>
      {value && <InventoryProductPreview product={value} />}
    </div>
  );
}
