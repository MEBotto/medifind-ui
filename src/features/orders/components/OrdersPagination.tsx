import { ChevronLeft, ChevronRight, LayoutGrid } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  ORDER_PAGE_SIZES,
  getOrderPaginationItems,
  getOrderPageRange,
  type OrderPageSize,
} from "../orderPagination";
import { OrdersSelect } from "./OrdersSelect";

interface Props {
  page: number;
  total: number;
  pageSize: OrderPageSize;
  fetching: boolean;
  onPageChange: (value: number) => void;
  onPageSizeChange: (value: OrderPageSize) => void;
}
const PAGE_OPTIONS = ORDER_PAGE_SIZES.map((value) => ({
  value,
  label: String(value),
}));
const buttonClass =
  "size-9 shrink-0 cursor-pointer rounded-xl shadow-sm transition-all duration-200 hover:border-brand/30 hover:bg-brand-soft hover:text-brand-text active:scale-95 disabled:cursor-not-allowed motion-reduce:transition-none";
export function OrdersPagination({
  page,
  total,
  pageSize,
  fetching,
  onPageChange,
  onPageSizeChange,
}: Props) {
  if (total <= ORDER_PAGE_SIZES[0]) return null;
  const totalPages = Math.ceil(total / pageSize);
  const range = getOrderPageRange(page, pageSize, total);
  if (!range) return null;
  const { first, last } = range;
  return (
    <div className="flex min-w-0 flex-col gap-4 border-t border-border pt-5 xl:flex-row xl:flex-wrap xl:items-center xl:justify-between">
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <p className="text-sm text-muted-foreground">
          Mostrando{" "}
          <strong className="font-semibold text-foreground">
            {first}-{last}
          </strong>{" "}
          de {total} pedidos
        </p>
        <div className="flex items-center gap-2">
          <LayoutGrid className="size-4 text-muted-foreground" />
          <OrdersSelect
            label="Mostrar"
            value={pageSize}
            options={PAGE_OPTIONS}
            onChange={onPageSizeChange}
            disabled={fetching}
          />
        </div>
      </div>
      {totalPages > 1 && (
        <nav
          aria-label="Paginación de pedidos"
          className="@container w-full min-w-0 xl:w-100 xl:shrink-0"
        >
          <div className="flex items-center justify-between gap-2 @min-[400px]:justify-center @min-[400px]:gap-1.5 xl:justify-end">
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Página anterior"
              disabled={fetching || page <= 1}
              onClick={() => onPageChange(page - 1)}
              className={buttonClass}
            >
              <ChevronLeft className="size-4" />
            </Button>
            <span
              className="flex flex-1 justify-center gap-1 whitespace-nowrap text-sm @min-[400px]:hidden"
              aria-live="polite"
            >
              <span className="text-muted-foreground">Página</span>
              <strong>{page}</strong>
              <span className="text-muted-foreground">de {totalPages}</span>
            </span>
            <div className="hidden items-center gap-1.5 @min-[400px]:flex">
              {getOrderPaginationItems(page, totalPages).map((item) =>
                typeof item !== "number" ? (
                  <span
                    key={item}
                    aria-hidden="true"
                    className="flex size-8 shrink-0 items-center justify-center text-sm text-muted-foreground"
                  >
                    ...
                  </span>
                ) : (
                  <Button
                    key={item}
                    type="button"
                    variant={item === page ? "default" : "outline"}
                    size="icon"
                    aria-label={`Página ${item}`}
                    aria-current={item === page ? "page" : undefined}
                    disabled={fetching}
                    onClick={() => onPageChange(item)}
                    className={cn(
                      buttonClass,
                      item === page &&
                        "border-brand bg-brand text-brand-foreground hover:bg-brand-hover hover:text-brand-foreground",
                    )}
                  >
                    {item}
                  </Button>
                ),
              )}
            </div>
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Página siguiente"
              disabled={fetching || page >= totalPages}
              onClick={() => onPageChange(page + 1)}
              className={buttonClass}
            >
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </nav>
      )}
    </div>
  );
}
