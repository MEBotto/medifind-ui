import { useState } from "react";
import { Link } from "react-router-dom";

import {
  ArrowLeft,
  ArrowRight,
  ShoppingCart,
  ShoppingBag,
  Store,
  Package,
  CircleCheck,
  CircleAlert,
  Check,
  Info,
  ShieldCheck,
  CreditCard,
  LoaderCircle,
  RefreshCw,
  ClipboardList,
  Clock,
  WifiOff,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

import { useAppSelector } from "@/app/hooks";
import { store } from "@/app/store";

import { useCheckout } from "@/features/cart/useCheckout";

import { formatPriceFromCents } from "@/lib/formatters";

import type {
  CheckoutOrder,
  CheckoutPendingOperation,
} from "@/features/orders/orderTypes";

import type { CartItem } from "@/features/cart/cartSlice";

import { useOnlineStatus } from "@/hooks/useOnlineStatus";

// Checkout steps

interface CheckoutStepsProps {
  completed?: boolean;
}

function CheckoutSteps({ completed = false }: CheckoutStepsProps) {
  return (
    <div
      className="
        flex items-center gap-2
        rounded-2xl border border-slate-200
        bg-white p-4 sm:gap-4 sm:p-5

        dark:border-slate-800
        dark:bg-slate-900
      "
    >
      {/* Cart step */}
      <div className="flex items-center gap-2">
        <div
          className="
            flex size-8 shrink-0 items-center
            justify-center rounded-full
            bg-brand-soft text-brand-text
          "
        >
          <Check className="size-4" />
        </div>

        <span
          className="
            hidden text-sm font-medium
            text-brand-text sm:block
          "
        >
          Carrito
        </span>
      </div>

      <div className="h-0.5 flex-1 bg-brand" />

      {/* Checkout step */}
      <div className="flex items-center gap-2">
        <div
          className="
            flex size-8 shrink-0 items-center
            justify-center rounded-full
            bg-brand text-brand-foreground
          "
        >
          {completed ? (
            <Check className="size-4" />
          ) : (
            <span className="text-sm font-semibold">2</span>
          )}
        </div>

        <span className="text-xs font-semibold text-brand-text sm:text-sm">
          Confirmación
        </span>
      </div>

      <div
        className={`
          h-0.5 flex-1
          ${completed ? "bg-brand" : "bg-slate-200 dark:bg-slate-700"}
        `}
      />

      {/* Success step */}
      <div className="flex items-center gap-2">
        <div
          className={`
            flex size-8 shrink-0 items-center
            justify-center rounded-full

            ${
              completed
                ? "bg-brand text-brand-foreground"
                : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
            }
          `}
        >
          {completed ? (
            <Check className="size-4" />
          ) : (
            <span className="text-sm font-semibold">3</span>
          )}
        </div>

        <span
          className={`
            hidden text-sm font-medium sm:block
            ${completed ? "text-brand-text" : "text-muted-foreground"}
          `}
        >
          Reserva
        </span>
      </div>
    </div>
  );
}

// Checkout product

interface CheckoutProductProps {
  item: CartItem;
}

function CheckoutProduct({ item }: CheckoutProductProps) {
  const hasStockIssue =
    item.available === false ||
    item.sufficientStock === false ||
    (typeof item.stock === "number" && item.quantity > item.stock);

  const subtotal = item.unitPriceCents * item.quantity;

  return (
    <div
      className="
        flex items-start gap-3 py-4
        sm:items-center sm:gap-4
      "
    >
      {/* Product image */}
      <div
        className="
          flex size-16 shrink-0 items-center
          justify-center overflow-hidden rounded-xl
          border border-slate-200 bg-slate-50

          dark:border-slate-800
          dark:bg-slate-800/50
        "
      >
        {item.image ? (
          <img
            src={item.image}
            alt={item.name}
            className="size-full object-contain p-2"
          />
        ) : (
          <Package className="size-7 text-muted-foreground" />
        )}
      </div>

      {/* Product information */}
      <div className="min-w-0 flex-1 space-y-1">
        <p
          className="
            text-sm font-semibold leading-5
            text-slate-900 dark:text-slate-100
          "
        >
          {item.name}
        </p>

        {item.presentation && (
          <p className="text-xs text-muted-foreground">{item.presentation}</p>
        )}

        <p className="text-xs text-muted-foreground">
          {item.quantity} {item.quantity === 1 ? "unidad" : "unidades"}
        </p>

        {hasStockIssue && (
          <p
            className="
              flex items-center gap-1
              text-xs font-medium
              text-red-600 dark:text-red-400
            "
          >
            <CircleAlert className="size-3.5 shrink-0" />
            Disponibilidad insuficiente
          </p>
        )}
      </div>

      {/* Product price */}
      <div className="shrink-0 space-y-1 text-right">
        <p className="text-sm font-semibold tabular-nums sm:text-base">
          {item.hasUnknownPrice
            ? "A confirmar"
            : formatPriceFromCents(subtotal)}
        </p>

        {!item.hasUnknownPrice && (
          <p className="text-xs text-muted-foreground">
            {formatPriceFromCents(item.unitPriceCents)} c/u
          </p>
        )}
      </div>
    </div>
  );
}

// Checkout pharmacy group

interface CheckoutPharmacyGroupProps {
  items: CartItem[];
  totalCents: number;
  hasUnknownPrice: boolean;
}

function CheckoutPharmacyGroup({
  items,
  totalCents,
  hasUnknownPrice,
}: CheckoutPharmacyGroupProps) {
  const pharmacyName = items[0]?.pharmacyName ?? "Farmacia";

  const quantity = items.reduce((total, item) => total + item.quantity, 0);

  const hasKnownPrice = items.some((item) => item.hasUnknownPrice !== true);

  return (
    <Card
      className="
        gap-0 overflow-hidden rounded-2xl
        border-slate-200 bg-white p-0 shadow-sm

        dark:border-slate-800
        dark:bg-slate-900
      "
    >
      {/* Pharmacy header */}
      <div
        className="
          flex items-center gap-3
          border-b border-slate-100 p-4 sm:p-5

          dark:border-slate-800
        "
      >
        <div
          className="
            flex size-11 shrink-0 items-center
            justify-center rounded-xl
            bg-brand-soft text-brand-text
          "
        >
          <Store className="size-5" />
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="font-semibold">{pharmacyName}</h2>

          <p className="text-xs text-muted-foreground">
            {quantity} {quantity === 1 ? "unidad" : "unidades"}
          </p>
        </div>

        <span
          className="
            hidden items-center gap-1.5
            rounded-lg bg-brand-soft px-2.5 py-1.5
            text-xs font-medium text-brand-text
            sm:inline-flex
          "
        >
          <ShoppingBag className="size-3.5" />
          Retiro en farmacia
        </span>
      </div>

      {/* Products */}
      <CardContent
        className="
          divide-y divide-slate-100 px-4
          sm:px-5 dark:divide-slate-800
        "
      >
        {items.map((item) => (
          <CheckoutProduct key={item.listingId} item={item} />
        ))}
      </CardContent>

      {/* Pharmacy subtotal */}
      <div
        className="
          flex flex-wrap items-center
          justify-between gap-3
          border-t border-slate-100
          bg-slate-50/70 p-4 sm:px-5

          dark:border-slate-800
          dark:bg-slate-800/30
        "
      >
        <span className="text-sm text-muted-foreground">
          {hasUnknownPrice && hasKnownPrice
            ? "Subtotal informado"
            : "Subtotal estimado"}
        </span>

        <div className="space-y-0.5 text-right">
          <p className="font-semibold tabular-nums">
            {hasKnownPrice ? formatPriceFromCents(totalCents) : "A confirmar"}
          </p>

          {hasUnknownPrice && hasKnownPrice && (
            <p className="text-xs text-muted-foreground">
              + importe a confirmar
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}

// Pending checkout

interface PendingCheckoutCardProps {
  operation: CheckoutPendingOperation;
  items: CartItem[];
}

function PendingCheckoutCard({ operation, items }: PendingCheckoutCardProps) {
  const quantity = operation.groups.reduce(
    (total, group) =>
      total +
      group.items.reduce((subtotal, item) => subtotal + item.quantity, 0),
    0,
  );

  return (
    <Card
      className="
        gap-4 rounded-2xl
        border-amber-200 bg-amber-50/60
        p-4 shadow-none sm:p-5

        dark:border-amber-900
        dark:bg-amber-950/20
      "
    >
      <div className="flex items-start gap-3">
        <Clock
          className="
            mt-0.5 size-5 shrink-0
            text-amber-600 dark:text-amber-400
          "
        />

        <div className="space-y-2">
          <h2 className="font-semibold text-amber-900 dark:text-amber-300">
            Tenés una reserva pendiente de confirmación
          </h2>

          <p className="text-sm leading-relaxed text-amber-800 dark:text-amber-200">
            Esta solicitud todavía no tiene un resultado confirmado en este
            dispositivo. Podés recuperar la misma operación sin crear una nueva
            reserva.
          </p>

          <p className="text-xs font-medium text-amber-700 dark:text-amber-300">
            {operation.groups.length}{" "}
            {operation.groups.length === 1 ? "farmacia" : "farmacias"} ·{" "}
            {quantity} {quantity === 1 ? "unidad" : "unidades"}
          </p>
        </div>
      </div>

      {/* Original operation details */}
      <div className="space-y-3">
        {operation.groups.map((group) => {
          const pharmacyName =
            items.find((item) => item.pharmacyId === group.pharmacyId)
              ?.pharmacyName ?? `Farmacia ${group.pharmacyId.slice(0, 8)}`;

          return (
            <div
              key={group.pharmacyId}
              className="
                space-y-3 rounded-xl
                border border-amber-200/70
                bg-white/70 p-3

                dark:border-amber-900
                dark:bg-slate-900/50
              "
            >
              <div className="flex items-center gap-2">
                <Store className="size-4 text-muted-foreground" />

                <p className="text-sm font-semibold">{pharmacyName}</p>
              </div>

              {group.items.map((pendingItem) => {
                const product = items.find(
                  (item) => item.listingId === pendingItem.listingId,
                );

                return (
                  <div
                    key={pendingItem.listingId}
                    className="
                      flex items-center
                      justify-between gap-3
                      text-xs
                    "
                  >
                    <span className="min-w-0 wrap-break-word">
                      {product?.name ??
                        `Producto ${pendingItem.listingId.slice(0, 8)}`}
                    </span>

                    <span className="shrink-0 font-medium">
                      × {pendingItem.quantity}
                    </span>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      <p className="text-xs text-muted-foreground break-all">
        Referencia: {operation.idempotencyKey}
      </p>
      <p className="text-xs leading-relaxed text-muted-foreground">
        Se utilizarán las cantidades de la solicitud original, aunque tu carrito
        haya cambiado. Los nombres pueden no estar disponibles si los productos
        ya no están en el carrito.
      </p>
    </Card>
  );
}

// Checkout success

interface CheckoutSuccessProps {
  orders: CheckoutOrder[];
}

function CheckoutSuccess({ orders }: CheckoutSuccessProps) {
  const hasUnknownPrice = orders.some((order) => order.hasUnknownPrice);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <CheckoutSteps completed />

      <Card
        className="
          gap-6 rounded-3xl
          border-slate-200 bg-white
          p-6 shadow-sm sm:p-10

          dark:border-slate-800
          dark:bg-slate-900
        "
      >
        {/* Success message */}
        <div className="space-y-4 text-center">
          <div
            className="
              mx-auto flex size-20 items-center
              justify-center rounded-full
              bg-emerald-100 text-emerald-600

              dark:bg-emerald-950/50
              dark:text-emerald-400
            "
          >
            <CircleCheck className="size-10" />
          </div>

          <div className="space-y-2">
            <h1
              className="
                text-2xl font-bold tracking-tight
                sm:text-3xl
              "
            >
              {orders.length === 1
                ? "¡Reserva realizada!"
                : "¡Reservas realizadas!"}
            </h1>

            <p className="mx-auto max-w-md text-sm leading-relaxed text-muted-foreground">
              {orders.length === 1
                ? "Tu solicitud fue enviada correctamente a la farmacia."
                : `Tus solicitudes fueron enviadas correctamente a ${orders.length} farmacias.`}
            </p>
          </div>
        </div>

        {/* Generated orders */}
        <div className="space-y-3">
          <h2 className="text-sm font-semibold">
            {orders.length === 1 ? "Tu pedido" : "Tus pedidos"}
          </h2>

          {orders.map((order) => (
            <div
              key={order.id}
              className="
                flex items-center gap-3
                rounded-xl border border-slate-200
                bg-slate-50 p-4

                dark:border-slate-800
                dark:bg-slate-800/40
              "
            >
              <div
                className="
                  flex size-10 shrink-0
                  items-center justify-center
                  rounded-lg bg-brand-soft
                  text-brand-text
                "
              >
                <ClipboardList className="size-5" />
              </div>

              <div className="min-w-0 flex-1 space-y-1">
                <p className="font-semibold">Pedido #{order.number}</p>

                <p
                  className="
                    flex items-center gap-1.5
                    text-xs font-medium
                    text-amber-600
                    dark:text-amber-400
                  "
                >
                  <Clock className="size-3.5" />
                  Pendiente de preparación
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Next steps */}
        <div
          className="
            space-y-3 rounded-2xl
            bg-brand-soft p-4 sm:p-5
          "
        >
          <div className="flex items-center gap-2 text-brand-text">
            <Info className="size-5 shrink-0" />

            <h2 className="text-sm font-semibold">¿Qué sigue ahora?</h2>
          </div>

          <div className="space-y-3 text-sm leading-relaxed">
            <div className="flex items-start gap-2">
              <Check className="mt-0.5 size-4 shrink-0 text-brand-text" />

              <p>
                La farmacia recibirá tu solicitud y preparará los medicamentos.
              </p>
            </div>

            <div className="flex items-start gap-2">
              <Check className="mt-0.5 size-4 shrink-0 text-brand-text" />

              <p>
                Esperá a que tu pedido esté listo antes de acercarte a
                retirarlo.
              </p>
            </div>

            <div className="flex items-start gap-2">
              <Check className="mt-0.5 size-4 shrink-0 text-brand-text" />

              <p>
                El importe definitivo se determinará en la farmacia según tu
                cobertura médica y los precios vigentes.
              </p>
            </div>
          </div>

          {hasUnknownPrice && (
            <p className="border-t border-current/10 pt-3 text-xs text-muted-foreground">
              Algunos medicamentos tienen un precio pendiente de confirmación.
            </p>
          )}
        </div>

        {/* Success actions */}
        <div className="grid gap-3 sm:grid-cols-2">
          <Button asChild variant="outline" className="h-11 gap-2 rounded-xl">
            <Link to="/dashboard/cart">
              <ShoppingCart className="size-4" />
              Volver al carrito
            </Link>
          </Button>

          <Button
            asChild
            className="
              h-11 gap-2 rounded-xl
              bg-brand text-brand-foreground
              hover:bg-brand-hover
            "
          >
            <Link to="/dashboard/products">
              Seguir buscando
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </Card>
    </div>
  );
}

// Loading state

function CheckoutLoading() {
  return (
    <div className="space-y-6">
      <CheckoutSteps />

      <Card
        className="
          min-h-72 items-center justify-center
          gap-4 rounded-2xl p-8 text-center
        "
      >
        <LoaderCircle className="size-9 animate-spin text-brand-text motion-reduce:animate-none" />

        <div className="space-y-1">
          <h2 className="font-semibold">Preparando tu reserva</h2>

          <p className="text-sm text-muted-foreground">
            Estamos recuperando los datos de tu carrito.
          </p>
        </div>
      </Card>
    </div>
  );
}

// Empty state

function CheckoutEmpty() {
  return (
    <Card
      className="
        min-h-80 items-center justify-center
        gap-4 rounded-2xl p-8 text-center
      "
    >
      <div
        className="
          flex size-16 items-center
          justify-center rounded-full
          bg-brand-soft text-brand-text
        "
      >
        <ShoppingCart className="size-8" />
      </div>

      <div className="space-y-2">
        <h2 className="text-xl font-semibold">Tu carrito está vacío</h2>

        <p className="max-w-sm text-sm text-muted-foreground">
          Agregá los medicamentos que necesitás antes de realizar una reserva.
        </p>
      </div>

      <Button
        asChild
        className="
          mt-2 gap-2 rounded-xl
          bg-brand text-brand-foreground
          hover:bg-brand-hover
        "
      >
        <Link to="/dashboard/products">
          Explorar medicamentos
          <ArrowRight className="size-4" />
        </Link>
      </Button>
    </Card>
  );
}

// Checkout page

const CheckoutSessionPage = () => {
  const isOnline = useOnlineStatus();
  const generation = useAppSelector((state) => state.auth.generation);
  const userId = useAppSelector((state) => state.auth.session?.user.id);
  const {
    items,
    groups,

    empty,
    quantity,
    pharmacyCount,

    estimatedTotalCents,
    hasUnknownPrice,
    hasKnownPrice,
    hasStockIssues,

    initialized,
    isAuthenticated,
    isCustomer,

    isLoading,
    isSyncing,
    isBusy: cartBusy,
    isError,
    isSubmitting,

    checkoutError,
    checkoutErrorCode,
    pendingCheckoutError,

    pendingCheckout,
    hasPendingCheckout,

    canSubmit,
    canRetryCheckout,

    submit,
    retry,
  } = useCheckout();

  const [accepted, setAccepted] = useState(false);

  const [confirmedOrders, setConfirmedOrders] = useState<
    CheckoutOrder[] | null
  >(null);

  const isBusy = isSubmitting || cartBusy;
  const isDefinitiveRejection =
    !hasPendingCheckout &&
    !pendingCheckoutError &&
    [
      "CHECKOUT_CART_CHANGED",
      "CHECKOUT_LISTING_UNAVAILABLE",
      "CHECKOUT_PROFILE_CONFLICT",
    ].includes(checkoutErrorCode ?? "");

  const canConfirm =
    isOnline &&
    !isBusy &&
    (hasPendingCheckout ? canRetryCheckout : accepted && canSubmit);

  const handleConfirm = async () => {
    if (!canConfirm || !navigator.onLine) return;

    setAccepted(false);
    const orders = await submit();
    const auth = store.getState().auth;
    if (
      auth.generation !== generation ||
      auth.session?.user.id !== userId ||
      auth.session?.user.role !== "CUSTOMER"
    )
      return;

    if (orders && orders.length > 0) {
      setConfirmedOrders(orders);
      setAccepted(false);

      window.scrollTo({
        top: 0,
        behavior: "auto",
      });
    }
  };

  // Successful checkout
  if (initialized && isAuthenticated && isCustomer && confirmedOrders) {
    return (
      <div className="mx-auto w-full max-w-7xl space-y-6">
        <CheckoutSuccess orders={confirmedOrders} />
      </div>
    );
  }

  // Loading
  if (!initialized) {
    return <CheckoutLoading />;
  }

  // Authentication
  if (!isAuthenticated || !isCustomer) {
    return (
      <Card
        className="
          min-h-72 items-center justify-center
          gap-4 rounded-2xl p-8 text-center
        "
      >
        <ShieldCheck className="size-10 text-brand-text" />

        <h2 className="text-xl font-semibold">
          Necesitás una cuenta de cliente
        </h2>

        <p className="max-w-sm text-sm text-muted-foreground">
          Iniciá sesión con una cuenta de cliente para confirmar tu reserva.
        </p>

        <Button asChild variant="outline" className="gap-2 rounded-xl">
          <Link to="/dashboard/cart">
            <ArrowLeft className="size-4" />
            Volver al carrito
          </Link>
        </Button>
      </Card>
    );
  }

  // A damaged or inaccessible recovery record must never be discarded automatically.
  if (pendingCheckoutError) {
    return (
      <Card className="mx-auto max-w-xl gap-4 rounded-2xl p-6" role="alert">
        <CircleAlert className="size-8 text-amber-600" />
        <h2 className="text-xl font-semibold">
          No pudimos recuperar la reserva pendiente
        </h2>
        <p className="text-sm text-muted-foreground">{pendingCheckoutError}</p>
        <p className="text-sm text-muted-foreground">
          No confirmes otra reserva ni borres los datos del navegador. Recargá
          la página o contactá con soporte si el problema continúa.
        </p>
        <Button variant="outline" onClick={() => window.location.reload()}>
          <RefreshCw className="size-4" /> Recargar página
        </Button>
      </Card>
    );
  }

  if (!hasPendingCheckout && !checkoutError && (isLoading || isSyncing)) {
    return <CheckoutLoading />;
  }

  // Cart synchronization error
  if (isError && !hasPendingCheckout && !checkoutError) {
    return (
      <Card
        className="
          min-h-72 items-center justify-center
          gap-4 rounded-2xl p-8 text-center
        "
      >
        <CircleAlert className="size-10 text-red-500" />

        <h2 className="text-xl font-semibold">
          No pudimos recuperar tu carrito
        </h2>

        <p className="max-w-sm text-sm text-muted-foreground">
          Verificá tu conexión e intentá nuevamente.
        </p>

        <Button
          onClick={() => void retry()}
          className="
            gap-2 rounded-xl
            bg-brand text-brand-foreground
            hover:bg-brand-hover
          "
        >
          <RefreshCw className="size-4" />
          Reintentar
        </Button>
      </Card>
    );
  }

  // Empty cart
  if (empty && !hasPendingCheckout && !checkoutError) {
    return <CheckoutEmpty />;
  }

  const pendingQuantity =
    pendingCheckout?.groups.reduce(
      (total, group) =>
        total +
        group.items.reduce((subtotal, item) => subtotal + item.quantity, 0),
      0,
    ) ?? 0;

  return (
    <div
      className="mx-auto w-full max-w-7xl space-y-6"
      aria-busy={isSubmitting}
    >
      {/* Page heading */}
      <div className="space-y-3">
        <Link
          to="/dashboard/cart"
          className="
            inline-flex items-center gap-2
            text-sm font-medium text-brand-text
            hover:underline
          "
        >
          <ArrowLeft className="size-4" />
          Volver al carrito
        </Link>

        <div className="space-y-1">
          <h1
            className="
              text-2xl font-bold tracking-tight
              text-slate-900 sm:text-3xl
              dark:text-slate-100
            "
          >
            Confirmar reserva
          </h1>

          <p className="text-sm text-muted-foreground">
            {hasPendingCheckout
              ? "Recuperá la solicitud original sin crear una nueva reserva."
              : "Revisá tus medicamentos y confirmá tu solicitud de reserva."}
          </p>
        </div>
      </div>

      <CheckoutSteps />

      {/* Checkout layout */}
      <div
        className="
          grid items-start gap-6
          lg:grid-cols-[minmax(0,1fr)_360px]
          xl:grid-cols-[minmax(0,1fr)_390px]
        "
      >
        {/* Main content */}
        <div className="min-w-0 space-y-5">
          {/* Pending checkout */}
          {pendingCheckout ? (
            <PendingCheckoutCard operation={pendingCheckout} items={items} />
          ) : (
            <>
              <div className="flex items-center gap-2">
                <ShoppingBag className="size-5 text-brand-text" />

                <h2 className="text-lg font-semibold">
                  Medicamentos de tu reserva
                </h2>
              </div>

              {/* Stock warning */}
              {hasStockIssues && (
                <div
                  role="alert"
                  className="
                    flex items-start gap-3
                    rounded-xl border border-red-200
                    bg-red-50 p-4

                    dark:border-red-900
                    dark:bg-red-950/30
                  "
                >
                  <CircleAlert className="mt-0.5 size-5 shrink-0 text-red-600 dark:text-red-400" />

                  <div className="space-y-2">
                    <p className="text-sm font-semibold text-red-700 dark:text-red-400">
                      Algunos medicamentos no están disponibles
                    </p>

                    <p className="text-xs leading-relaxed text-muted-foreground">
                      Volvé al carrito para actualizar las cantidades o eliminar
                      los productos sin disponibilidad.
                    </p>

                    <Link
                      to="/dashboard/cart"
                      className="text-xs font-semibold text-brand-text hover:underline"
                    >
                      Revisar carrito
                    </Link>
                  </div>
                </div>
              )}

              {/* Pharmacy groups */}
              {groups.map((group) => (
                <CheckoutPharmacyGroup
                  key={group.pharmacyId}
                  items={group.items}
                  totalCents={group.totalCents}
                  hasUnknownPrice={group.hasUnknownPrice}
                />
              ))}
            </>
          )}

          {/* Pickup information */}
          <Card
            className="
              gap-4 rounded-2xl
              border-slate-200 bg-white
              p-4 shadow-sm sm:p-5

              dark:border-slate-800
              dark:bg-slate-900
            "
          >
            <div className="flex items-center gap-3">
              <div
                className="
                  flex size-11 shrink-0
                  items-center justify-center
                  rounded-xl bg-brand-soft
                  text-brand-text
                "
              >
                <Store className="size-5" />
              </div>

              <div className="space-y-1">
                <h2 className="font-semibold">Modalidad de retiro</h2>

                <p className="text-xs text-muted-foreground">
                  Retiro presencial en farmacia
                </p>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-muted-foreground">
              Podrás retirar tus medicamentos en cada una de las farmacias
              seleccionadas una vez que tu pedido esté listo.
            </p>
          </Card>
        </div>

        {/* Reservation summary */}
        <aside className="min-w-0 lg:sticky lg:top-24">
          <Card
            className="
              gap-5 rounded-2xl
              border-slate-200 bg-white
              p-5 shadow-sm sm:p-6

              dark:border-slate-800
              dark:bg-slate-900
            "
          >
            <div className="space-y-1">
              <h2 className="text-lg font-semibold">Resumen de reserva</h2>

              <p className="text-xs text-muted-foreground">
                {hasPendingCheckout
                  ? "Datos de la operación pendiente"
                  : "Verificá los datos antes de confirmar"}
              </p>
            </div>

            {/* Counts */}
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">Farmacias</span>

                <span className="font-medium tabular-nums">
                  {pendingCheckout
                    ? pendingCheckout.groups.length
                    : pharmacyCount}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">Unidades</span>

                <span className="font-medium tabular-nums">
                  {pendingCheckout ? pendingQuantity : quantity}
                </span>
              </div>
            </div>

            {/* Estimated total */}
            <div
              className="
                space-y-2 border-t
                border-slate-200 pt-5
                dark:border-slate-800
              "
            >
              <p className="text-sm font-medium text-muted-foreground">
                {hasUnknownPrice && hasKnownPrice && !hasPendingCheckout
                  ? "Subtotal estimado informado"
                  : "Total estimado"}
              </p>

              <p
                className="
                  text-3xl font-bold
                  tracking-tight tabular-nums
                "
              >
                {hasPendingCheckout
                  ? "A confirmar"
                  : hasKnownPrice
                    ? formatPriceFromCents(estimatedTotalCents)
                    : "A confirmar"}
              </p>

              {!hasPendingCheckout && hasUnknownPrice && hasKnownPrice && (
                <p className="text-xs text-muted-foreground">
                  + importe pendiente de confirmación
                </p>
              )}

              <p className="text-xs text-muted-foreground">
                Sin descuentos de obra social o prepaga.
              </p>
            </div>

            {/* Payment information */}
            <div
              className="
                flex items-start gap-3
                rounded-xl bg-brand-soft p-3.5
              "
            >
              <CreditCard className="mt-0.5 size-5 shrink-0 text-brand-text" />

              <div className="space-y-1.5">
                <p className="text-sm font-semibold text-brand-text">
                  Sin pago online
                </p>

                <p className="text-xs leading-relaxed text-muted-foreground">
                  No se realizará ningún cobro al confirmar esta reserva. El
                  precio definitivo se determinará en la farmacia según tu
                  cobertura médica.
                </p>
              </div>
            </div>

            {/* Price confirmation */}
            {!hasPendingCheckout && (
              <label
                className="
                  flex cursor-pointer items-start
                  gap-3 rounded-xl
                  border border-slate-200 p-3

                  dark:border-slate-800
                "
              >
                <input
                  type="checkbox"
                  checked={accepted}
                  disabled={isBusy}
                  onChange={(event) => setAccepted(event.target.checked)}
                  className="
                    mt-0.5 size-4 shrink-0
                    cursor-pointer accent-brand
                  "
                />

                <span className="text-xs leading-relaxed text-muted-foreground">
                  Entiendo que los precios son estimados y que el importe
                  definitivo será confirmado en la farmacia.
                </span>
              </label>
            )}

            {/* Checkout error */}
            {checkoutError && (
              <div
                role="alert"
                className={`flex items-start gap-2 rounded-xl border p-3 ${hasPendingCheckout ? "border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/30" : "border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950/30"}`}
              >
                <CircleAlert className="mt-0.5 size-4 shrink-0 text-red-600 dark:text-red-400" />

                <div className="space-y-2 text-xs leading-relaxed">
                  <p className="font-semibold">
                    {hasPendingCheckout
                      ? "Resultado pendiente de verificación"
                      : isDefinitiveRejection
                        ? "Reserva rechazada"
                        : "No se pudo completar la solicitud"}
                  </p>
                  <p>{checkoutError}</p>
                  {!hasPendingCheckout && (
                    <Link
                      to="/dashboard/cart"
                      className="font-semibold text-brand-text hover:underline"
                    >
                      Revisar carrito
                    </Link>
                  )}
                </div>
              </div>
            )}

            {!isOnline && (
              <div
                role="status"
                className="
                  flex items-start gap-3 rounded-xl
                  border border-amber-200
                  bg-amber-50 p-3
                  text-amber-800
                  dark:border-amber-900
                  dark:bg-amber-950/30
                  dark:text-amber-300
                "
              >
                <WifiOff className="mt-0.5 size-4 shrink-0" />

                <div className="space-y-1 text-xs leading-relaxed">
                  <p className="font-semibold">Sin conexión a Internet</p>

                  <p>
                    {hasPendingCheckout
                      ? "Necesitás recuperar la conexión para verificar el estado de tu reserva."
                      : "Necesitás conexión a Internet para confirmar tu reserva."}
                  </p>
                </div>
              </div>
            )}

            {/* Submit button */}
            <Button
              type="button"
              disabled={!canConfirm}
              onClick={handleConfirm}
              className="
                h-12 w-full cursor-pointer
                gap-2 rounded-xl font-semibold

                bg-brand text-brand-foreground
                hover:bg-brand-hover

                transition-all duration-200
                active:scale-[0.98]

                disabled:cursor-not-allowed
              "
            >
              {isSubmitting ? (
                <>
                  <LoaderCircle className="size-5 animate-spin motion-reduce:animate-none" />
                  Confirmando reserva...
                </>
              ) : hasPendingCheckout ? (
                <>
                  <RefreshCw className="size-4" />
                  Recuperar reserva
                </>
              ) : (
                <>
                  <ShieldCheck className="size-5" />
                  Confirmar reserva
                </>
              )}
            </Button>

            {/* Security information */}
            <div className="flex items-center justify-center gap-1.5">
              <ShieldCheck className="size-3.5 text-muted-foreground" />

              <span className="text-[11px] text-muted-foreground">
                Solicitud de reserva segura
              </span>
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
};

// Remount all local checkout state on session changes, including same-user relogin.
const CheckoutPage = () => {
  const generation = useAppSelector((state) => state.auth.generation);
  const userId = useAppSelector((state) => state.auth.session?.user.id);
  const role = useAppSelector((state) => state.auth.session?.user.role);
  return (
    <CheckoutSessionPage key={JSON.stringify([userId, role, generation])} />
  );
};

export default CheckoutPage;
