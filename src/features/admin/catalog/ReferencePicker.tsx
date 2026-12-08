import { useCallback } from "react";
import { useAppDispatch } from "@/app/hooks";
import { AsyncCombobox } from "@/components/common/AsyncCombobox";
import type { AdminOwner } from "@/features/admin/adminApi";
import {
  adminCatalogApi,
  type CatalogReference,
  type ReferenceKind,
} from "./adminCatalogApi";

const getKey = (value: CatalogReference) => value.id;
const getLabel = (value: CatalogReference) => value.name ?? "Sin nombre";

export function ReferencePicker({
  owner,
  kind,
  value,
  onChange,
  disabled = false,
}: {
  owner: AdminOwner;
  kind: ReferenceKind;
  value: CatalogReference | null;
  onChange: (value: CatalogReference | null) => void;
  disabled?: boolean;
}) {
  const dispatch = useAppDispatch();
  const { userId, generation, role } = owner;
  const label = kind === "categories" ? "Categoría" : "Laboratorio";
  const loadPage = useCallback(
    (search: string, page: number) => {
      const request = dispatch(
        adminCatalogApi.endpoints.adminCatalogReferences.initiate(
          {
            owner: { userId, generation, role },
            kind,
            page,
            limit: 20,
            ...(search ? { search } : {}),
          },
          { subscribe: false, forceRefetch: true },
        ),
      );
      return {
        promise: request.unwrap().then((result) => ({
          items: result.data,
          hasMore: result.pagination.page < result.pagination.pages,
        })),
        abort: () => request.abort(),
      };
    },
    [dispatch, userId, generation, role, kind],
  );

  return (
    <AsyncCombobox<CatalogReference>
      label={label}
      value={value}
      onChange={onChange}
      getKey={getKey}
      getLabel={getLabel}
      loadPage={loadPage}
      minChars={0}
      debounceMs={350}
      maxResults={200}
      disabled={disabled}
      placeholder={`Buscar ${label.toLowerCase()}...`}
      searchHint="Escribí para cambiar la selección o quitála con la X."
    />
  );
}
