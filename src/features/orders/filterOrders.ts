import type { Order, OrderState } from "./orderTypes";

export type OrderStatusFilter = OrderState | "all";
export type OrderSort = "newest" | "oldest";

export function filterOrders(
  orders: readonly Order[],
  search: string,
  status: OrderStatusFilter,
  sort: OrderSort = "newest",
): Order[] {
  const normalize = (value: string) =>
    value
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .toLowerCase()
      .trim();
  const term = normalize(search).replace(/^#/, "");
  return orders
    .filter(
      (order) =>
        (status === "all" || order.state === status) &&
        (!term ||
          [
            order.id,
            String(order.number),
            order.pharmacy?.name ?? "",
            order.pharmacy?.address ?? "",
          ].some((value) => normalize(value).includes(term))),
    )
    .sort((a, b) => {
      const difference = Date.parse(a.date) - Date.parse(b.date);
      return (
        (sort === "newest" ? -difference : difference) ||
        a.id.localeCompare(b.id)
      );
    });
}
