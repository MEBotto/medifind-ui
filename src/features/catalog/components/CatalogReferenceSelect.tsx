import { useCallback } from "react";
import { useAppDispatch } from "@/app/hooks";
import { AsyncCombobox } from "@/components/common/AsyncCombobox";
import type { InventoryOwner } from "@/features/inventory/inventoryApi";
import type { NamedReference } from "../catalogApi";
import { catalogRequestsApi, type ReferenceType } from "../catalogRequestsApi";
const getKey = (value: NamedReference) => value.id;
const getLabel = (value: NamedReference) => value.name;
const validateSearch = (term: string) => /[\p{L}\p{N}]{2}/u.test(term);
export function CatalogReferenceSelect({
  owner,
  type,
  value,
  onChange,
  disabled,
}: {
  owner: InventoryOwner;
  type: ReferenceType;
  value: NamedReference | null;
  onChange: (value: NamedReference | null) => void;
  disabled: boolean;
}) {
  const dispatch = useAppDispatch();
  const { userId, generation, pharmacyId } = owner;
  const loadPage = useCallback(
    (search: string, page: number) => {
      const request = dispatch(
        catalogRequestsApi.endpoints.searchCatalogReferences.initiate(
          { userId, generation, pharmacyId, type, search, page, limit: 20 },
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
    [dispatch, userId, generation, pharmacyId, type],
  );
  const label = type === "LABORATORY" ? "Laboratorio" : "Categoría";
  return (
    <AsyncCombobox<NamedReference>
      label={label}
      value={value}
      onChange={onChange}
      getKey={getKey}
      getLabel={getLabel}
      loadPage={loadPage}
      validateSearch={validateSearch}
      debounceMs={700}
      maxResults={200}
      disabled={disabled}
      placeholder={`Buscar ${label.toLowerCase()}...`}
      searchHint="Ingresá al menos 2 letras o números consecutivos."
    />
  );
}
