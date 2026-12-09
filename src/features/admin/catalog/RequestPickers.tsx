import { useCallback } from "react";
import { useAppDispatch } from "@/app/hooks";
import { AsyncCombobox } from "@/components/common/AsyncCombobox";
import { adminApi, type AdminOwner } from "@/features/admin/adminApi";
import { adminCatalogApi, type CatalogProduct } from "./adminCatalogApi";

export type NamedOption = { id: string; name: string };
const key = (option: NamedOption) => option.id;
const label = (option: NamedOption) => option.name;
const productKey = (option: CatalogProduct) => option.id;
const productLabel = (p: CatalogProduct) =>
  [
    p.name,
    p.dose == null ? null : `${p.dose} ${p.unit ?? ""}`.trim(),
    p.presentation,
    p.laboratory?.name,
    p.barcode,
  ]
    .filter(Boolean)
    .join(" · ");

export function RequestPharmacyPicker({
  owner,
  value,
  onChange,
}: {
  owner: AdminOwner;
  value: NamedOption | null;
  onChange: (v: NamedOption | null) => void;
}) {
  const dispatch = useAppDispatch();
  const { userId, role, generation } = owner;
  const loadPage = useCallback(
    (search: string, page: number) => {
      const operation = dispatch(
        adminApi.endpoints.adminPharmacies.initiate(
          {
            owner: { userId, role, generation },
            page,
            limit: 20,
            ...(search ? { search } : {}),
          },
          { subscribe: false, forceRefetch: true },
        ),
      );
      return {
        promise: operation
          .unwrap()
          .then((result) => ({
            items: result.data.map((p) => ({
              id: p.id,
              name: p.name ?? "Sin nombre",
            })),
            hasMore: page < result.totalPages,
          })),
        abort: () => operation.abort(),
      };
    },
    [dispatch, userId, role, generation],
  );
  return (
    <AsyncCombobox<NamedOption>
      label="Farmacia"
      value={value}
      onChange={onChange}
      getKey={key}
      getLabel={label}
      loadPage={loadPage}
      minChars={0}
      debounceMs={350}
      placeholder="Todas las farmacias"
    />
  );
}

export function ExistingProductPicker({
  owner,
  value,
  onChange,
  disabled,
}: {
  owner: AdminOwner;
  value: CatalogProduct | null;
  onChange: (v: CatalogProduct | null) => void;
  disabled: boolean;
}) {
  const dispatch = useAppDispatch();
  const { userId, role, generation } = owner;
  const loadPage = useCallback(
    (search: string, page: number) => {
      const operation = dispatch(
        adminCatalogApi.endpoints.adminCatalogProducts.initiate(
          {
            owner: { userId, role, generation },
            page,
            limit: 20,
            ...(search ? { search } : {}),
          },
          { subscribe: false, forceRefetch: true },
        ),
      );
      return {
        promise: operation
          .unwrap()
          .then((result) => ({
            items: result.data,
            hasMore: result.pagination.page < result.pagination.pages,
          })),
        abort: () => operation.abort(),
      };
    },
    [dispatch, userId, role, generation],
  );
  return (
    <AsyncCombobox<CatalogProduct>
      label="Producto existente"
      value={value}
      onChange={onChange}
      getKey={productKey}
      getLabel={productLabel}
      loadPage={loadPage}
      minChars={2}
      debounceMs={350}
      placeholder="Buscar por nombre o código..."
      disabled={disabled}
      required
    />
  );
}
