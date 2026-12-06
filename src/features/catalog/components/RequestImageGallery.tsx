import { usePrivateImage } from "@/features/media/usePrivateImage";
import type { InventoryOwner } from "@/features/inventory/inventoryApi";
import { useGetRequestImagesQuery } from "../catalogRequestsApi";
function PrivateProductImage({
  path,
  position,
}: {
  path: string;
  position: number;
}) {
  const url = usePrivateImage(path);
  return (
    <div className="min-w-0 space-y-1">
      <div className="aspect-square rounded-xl border border-border bg-white">
        {url ? (
          <img
            src={url}
            alt={`Imagen propuesta ${position + 1}`}
            className="size-full rounded-xl object-contain"
          />
        ) : (
          <div className="flex size-full items-center justify-center p-2 text-center text-xs text-slate-500">
            Imagen pendiente de carga
          </div>
        )}
      </div>
      <p className="text-xs text-muted-foreground">
        {position === 0 ? "Primera imagen" : `Imagen ${position + 1}`}
      </p>
    </div>
  );
}
export function RequestImageGallery({
  owner,
  id,
}: {
  owner: InventoryOwner;
  id: string;
}) {
  const query = useGetRequestImagesQuery(
    { owner, id },
    { refetchOnMountOrArgChange: true },
  );
  if (query.isError)
    return (
      <p role="status" className="text-xs text-muted-foreground">
        No pudimos consultar las imágenes.{" "}
        <button
          type="button"
          className="cursor-pointer text-brand-text underline"
          onClick={() => void query.refetch()}
        >
          Reintentar
        </button>
      </p>
    );
  if (!query.currentData)
    return (
      <p className="text-xs text-muted-foreground">Consultando imágenes...</p>
    );
  if (!query.currentData.length)
    return (
      <p className="text-xs text-muted-foreground">
        No se adjuntaron imágenes.
      </p>
    );
  return (
    <section className="space-y-2">
      <h4 className="text-sm font-semibold">Imágenes propuestas</h4>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {query.currentData.map((image) => (
          <PrivateProductImage
            key={image.id}
            path={image.imageUrl}
            position={image.position}
          />
        ))}
      </div>
    </section>
  );
}
