import type { OrderItem } from "../orderTypes";
import { formatOrderMoney } from "../orderPresentation";
import { OrderImage } from "./OrderImage";
export function OrderItems({ items }: { items: OrderItem[] }) {
  return (
    <section className="space-y-3">
      <h3 className="text-sm font-semibold">Productos del pedido</h3>
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No hay información de productos disponible.
        </p>
      ) : (
        <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
          {items.map((item) => {
            const name = item.productName || "Producto sin nombre registrado";
            const price = item.listingId ? item.estimatedUnitPrice : item.price;
            return (
              <li
                key={item.id}
                className="flex flex-wrap items-center gap-3 p-3"
              >
                <OrderImage src={item.imageUrl} name={name} />
                <div className="min-w-0 flex-1">
                  <p className="wrap-anywhere text-sm font-medium">{name}</p>
                  <p className="text-xs text-muted-foreground">
                    Cantidad: {item.amount ?? "No informada"}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold tabular-nums">
                    {formatOrderMoney(price) ?? "A confirmar"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {item.listingId
                      ? "Estimado por unidad"
                      : "Precio registrado"}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
