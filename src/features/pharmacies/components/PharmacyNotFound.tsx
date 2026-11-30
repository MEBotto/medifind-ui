import { useNavigate } from "react-router-dom";

import { Store, ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";

export function PharmacyNotFound() {
  const navigate = useNavigate();

  return (
    <section
      className="
        flex min-h-96 flex-col
        items-center justify-center gap-5
        rounded-3xl border border-dashed
        border-slate-200 bg-white
        p-6 text-center

        dark:border-slate-800
        dark:bg-slate-900
      "
    >
      <div className="flex size-20 items-center justify-center rounded-2xl bg-brand-soft text-brand-text">
        <Store className="size-10" strokeWidth={1.5} />
      </div>

      <div className="max-w-md space-y-2">
        <h1 className="text-xl font-semibold sm:text-2xl">
          No encontramos esta farmacia
        </h1>

        <p className="text-sm leading-relaxed text-muted-foreground">
          Es posible que la farmacia no exista o que ya no esté disponible en
          MediFind.
        </p>
      </div>

      <Button
        type="button"
        onClick={() => navigate("/dashboard/pharmacies")}
        className="
          h-11 cursor-pointer gap-2
          rounded-xl bg-brand px-5
          text-brand-foreground
          hover:bg-brand-hover
        "
      >
        <ArrowLeft className="size-4" />
        Volver a farmacias
      </Button>
    </section>
  );
}
