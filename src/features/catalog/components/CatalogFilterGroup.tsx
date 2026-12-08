import "@/components/common/filters/filter-controls.css";
import { useId, useMemo, useState } from "react";

import { Check, ChevronDown, Search, type LucideIcon } from "lucide-react";

import { Input } from "@/components/ui/input";

import { cn } from "@/lib/utils";
import { normalizeText } from "@/lib/normalizeText";

import type { CatalogFilterOption } from "../types/catalogFilters.types";

interface CatalogFilterGroupProps {
  title: string;
  icon: LucideIcon;

  options: CatalogFilterOption[];
  selectedIds: string[];

  onToggle: (id: string) => void;

  defaultOpen?: boolean;
  initialVisibleCount?: number;
}

export function CatalogFilterGroup({
  title,
  icon: Icon,

  options,
  selectedIds,

  onToggle,

  defaultOpen = true,
  initialVisibleCount = 5,
}: CatalogFilterGroupProps) {
  const contentId = useId();

  const [isOpen, setIsOpen] = useState(defaultOpen);

  const [showAll, setShowAll] = useState(false);

  const [search, setSearch] = useState("");

  const filteredOptions = useMemo(() => {
    const normalizedSearch = normalizeText(search);

    return options.filter((option) =>
      normalizeText(option.name).includes(normalizedSearch),
    );
  }, [options, search]);

  const visibleOptions =
    showAll || search.trim()
      ? filteredOptions
      : filteredOptions.slice(0, initialVisibleCount);

  const remainingCount = Math.max(
    0,
    filteredOptions.length - initialVisibleCount,
  );

  return (
    <section className="space-y-3">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={contentId}
        onClick={() => setIsOpen((previous) => !previous)}
        className="
          flex w-full cursor-pointer
          items-center justify-between
          gap-2 rounded-md text-left

          focus-visible:outline-none
          focus-visible:ring-2
          focus-visible:ring-brand/50
        "
      >
        <span className="flex items-center gap-2">
          <Icon className="size-4 text-brand-text" />

          <span className="text-sm font-semibold">{title}</span>

          {selectedIds.length > 0 && (
            <span
              className="
                rounded-full bg-brand-soft
                px-1.5 py-0.5 text-[10px]
                font-medium text-brand-text
              "
            >
              {selectedIds.length}
            </span>
          )}
        </span>

        <ChevronDown
          className={cn(
            "size-4 text-muted-foreground",
            "transition-transform duration-200",
            "motion-reduce:transition-none",
            isOpen && "rotate-180",
          )}
        />
      </button>

      <div id={contentId} hidden={!isOpen}>
        <div className="space-y-3">
          {options.length > 7 && (
            <div className="mf-filter-bar relative">
              <Search
                className="
                  pointer-events-none absolute
                  top-1/2 left-3 size-3.5
                  -translate-y-1/2
                  text-muted-foreground
                "
              />

              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                aria-label={`Buscar en ${title}`}
                placeholder="Buscar..."
                className="
                  h-9 rounded-lg pl-9
                  text-xs
                "
              />
            </div>
          )}

          <div className="space-y-0.5">
            {visibleOptions.map((option) => {
              const selected = selectedIds.includes(option.id);

              return (
                <label
                  key={option.id}
                  className="
                    group flex cursor-pointer
                    items-center gap-2.5
                    rounded-lg px-1 py-1.5

                    hover:bg-brand-soft/60

                    transition-colors duration-200
                  "
                >
                  <input
                    type="checkbox"
                    checked={selected}
                    onChange={() => onToggle(option.id)}
                    className="peer sr-only"
                  />

                  <span
                    aria-hidden="true"
                    className={cn(
                      "flex size-4 shrink-0",
                      "items-center justify-center",
                      "rounded border",
                      "transition-colors",
                      "peer-focus-visible:ring-2",
                      "peer-focus-visible:ring-brand/50",

                      selected
                        ? "border-brand bg-brand text-white"
                        : [
                            "border-slate-300",
                            "bg-white",
                            "dark:border-slate-600",
                            "dark:bg-slate-800",
                          ],
                    )}
                  >
                    {selected && <Check className="size-3" />}
                  </span>

                  <span
                    className={cn(
                      "min-w-0 flex-1 text-sm",

                      selected
                        ? "font-medium text-brand-text"
                        : "text-slate-600 dark:text-slate-300",
                    )}
                  >
                    {option.name}
                  </span>

                  <span
                    className="
                      shrink-0 text-xs
                      tabular-nums
                      text-muted-foreground
                    "
                  >
                    {option.count}
                  </span>
                </label>
              );
            })}

            {visibleOptions.length === 0 && (
              <p
                className="
                  py-2 text-xs
                  text-muted-foreground
                "
              >
                No encontramos opciones.
              </p>
            )}
          </div>

          {!search.trim() && remainingCount > 0 && (
            <button
              type="button"
              onClick={() => setShowAll((previous) => !previous)}
              className="
                  cursor-pointer text-xs
                  font-medium text-brand-text
                  hover:underline
                "
            >
              {showAll ? "Ver menos" : `Ver ${remainingCount} más`}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
