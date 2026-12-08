import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import {
  AlertCircle,
  Check,
  ChevronDown,
  LoaderCircle,
  Search,
  SearchX,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useFloatingCombobox } from "./useFloatingCombobox";

export interface AsyncComboboxPage<T> {
  items: T[];
  hasMore: boolean;
}

export interface AsyncComboboxRequest<T> {
  promise: Promise<AsyncComboboxPage<T>>;
  abort: () => void;
}

interface Props<T> {
  label: string;
  value: T | null;
  onChange: (value: T | null) => void;
  getKey: (value: T) => string;
  getLabel: (value: T) => string;
  renderOption?: (value: T) => ReactNode;
  loadPage: (search: string, page: number) => AsyncComboboxRequest<T>;
  validateSearch?: (search: string) => boolean;
  disabled?: boolean;
  required?: boolean;
  placeholder?: string;
  searchPlaceholder?: string;
  searchHint?: string;
  minChars?: number;
  debounceMs?: number;
  maxResults?: number;
}

interface Results<T> {
  term: string;
  items: T[];
  page: number;
  hasMore: boolean;
  loading: boolean;
  error?: string;
}

function searchError(error: unknown) {
  if (
    typeof error === "object" &&
    error !== null &&
    "status" in error &&
    error.status === 429
  ) {
    return "Demasiadas búsquedas. Esperá un momento antes de reintentar.";
  }
  return "No pudimos consultar los resultados. Intentá nuevamente.";
}

/** Floating, bounded async listbox in the native browser top layer. */
export function AsyncCombobox<T>({
  label,
  value,
  onChange,
  getKey,
  getLabel,
  renderOption,
  loadPage,
  validateSearch,
  disabled = false,
  required = false,
  placeholder = "Seleccionar opción",
  searchPlaceholder,
  searchHint,
  minChars = 2,
  debounceMs = 700,
  maxResults = 200,
}: Props<T>) {
  const id = useId();
  const inputId = `${id}-input`;
  const listId = `${id}-list`;
  const labelId = `${id}-label`;
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const anchorRef = useRef<HTMLDivElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  const requestRef = useRef<AsyncComboboxRequest<T> | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [open, setOpen] = useState(false);
  const [composing, setComposing] = useState(false);
  const [search, setSearch] = useState("");
  const [results, setResults] = useState<Results<T> | null>(null);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [retry, setRetry] = useState(0);
  const term = search.trim();
  const eligible =
    !value &&
    !composing &&
    term.length >= minChars &&
    (validateSearch?.(term) ?? true);
  const visible = open && !disabled;
  const current = eligible && results?.term === term ? results : null;
  const items = current?.items ?? [];
  const loading = visible && eligible && (!current || current.loading);
  const debouncing = visible && eligible && !current;
  const limitReached = items.length >= maxResults;

  const cancelPending = useCallback(() => {
    if (timeoutRef.current !== null) clearTimeout(timeoutRef.current);
    timeoutRef.current = null;
    const previous = requestRef.current;
    requestRef.current = null;
    previous?.abort();
  }, []);

  // Fetch on open when minChars is zero, otherwise only after typing.
  useEffect(() => {
    if (!visible || !eligible) return;
    let cancelled = false;
    timeoutRef.current = setTimeout(() => {
      timeoutRef.current = null;
      setResults({ term, items: [], page: 1, hasMore: false, loading: true });
      const request = loadPage(term, 1);
      requestRef.current = request;
      void request.promise
        .then((response) => {
          if (cancelled || requestRef.current !== request) return;
          requestRef.current = null;
          setResults({
            term,
            items: response.items.slice(0, maxResults),
            page: 1,
            hasMore: response.hasMore,
            loading: false,
          });
        })
        .catch((error: unknown) => {
          if (cancelled || requestRef.current !== request) return;
          requestRef.current = null;
          setResults({
            term,
            items: [],
            page: 1,
            hasMore: false,
            loading: false,
            error: searchError(error),
          });
        });
    }, debounceMs);
    return () => {
      cancelled = true;
      if (timeoutRef.current !== null) clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
      const previous = requestRef.current;
      requestRef.current = null;
      previous?.abort();
    };
  }, [visible, eligible, term, loadPage, debounceMs, maxResults, retry]);

  const resetSearch = useCallback(() => {
    cancelPending();
    setSearch("");
    setResults(null);
    setActiveIndex(-1);
  }, [cancelPending]);

  const close = useCallback(() => {
    resetSearch();
    setOpen(false);
  }, [resetSearch]);

  useFloatingCombobox(visible, anchorRef, popupRef, close);

  function choose(item: T) {
    if (disabled) return;
    onChange(item);
    close();
  }

  function changeSearch(text: string) {
    if (value) onChange(null);
    setOpen(true);
    if (value || text.trim() !== term) {
      cancelPending();
      setResults(null);
      setActiveIndex(-1);
      listRef.current?.scrollTo({ top: 0 });
    }
    setSearch(text);
  }

  function loadMore() {
    if (
      !visible ||
      !current ||
      current.loading ||
      !current.hasMore ||
      limitReached ||
      requestRef.current
    )
      return;
    const snapshot = current;
    const page = snapshot.page + 1;
    setResults({ ...snapshot, loading: true, error: undefined });
    const request = loadPage(term, page);
    requestRef.current = request;
    void request.promise
      .then((response) => {
        if (requestRef.current !== request) return;
        requestRef.current = null;
        const seen = new Set(snapshot.items.map(getKey));
        const combined = [...snapshot.items];
        for (const item of response.items) {
          const key = getKey(item);
          if (!seen.has(key)) {
            seen.add(key);
            combined.push(item);
          }
        }
        setResults({
          term,
          items: combined.slice(0, maxResults),
          page,
          hasMore: response.hasMore,
          loading: false,
        });
      })
      .catch((error: unknown) => {
        if (requestRef.current !== request) return;
        requestRef.current = null;
        setResults({ ...snapshot, loading: false, error: searchError(error) });
      });
  }

  function retrySearch() {
    if (current?.items.length && current.hasMore) {
      loadMore();
      return;
    }
    cancelPending();
    setResults(null);
    setActiveIndex(-1);
    setRetry((previous) => previous + 1);
  }

  function moveActive(index: number) {
    setActiveIndex(index);
    listRef.current
      ?.querySelector<HTMLElement>(`[data-option-index="${index}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing || composing) return;
    if (event.key === "Escape" && visible) {
      event.preventDefault();
      event.stopPropagation();
      close();
      return;
    }
    if (event.key === "Enter") {
      // Never submit the surrounding inventory form from the search field.
      event.preventDefault();
      if (activeIndex >= 0 && items[activeIndex]) choose(items[activeIndex]);
      return;
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!visible) {
        setOpen(true);
        return;
      }
      if (!items.length) return;
      if (event.key === "ArrowDown" && activeIndex === items.length - 1) {
        loadMore();
        return;
      }
      moveActive(
        event.key === "ArrowDown"
          ? Math.min(items.length - 1, activeIndex + 1)
          : Math.max(0, activeIndex < 0 ? items.length - 1 : activeIndex - 1),
      );
    }
  }

  return (
    <div
      className="min-w-0 space-y-2"
      onBlur={(event) => {
        const next = event.relatedTarget;
        if (
          visible &&
          !(next instanceof Node && event.currentTarget.contains(next))
        )
          close();
      }}
    >
      <label id={labelId} htmlFor={inputId} className="text-sm font-medium">
        {label} {required && <span className="text-destructive">*</span>}
      </label>
      {/* The input itself is the selection control. No second search field. */}
      <div
        ref={anchorRef}
        className={cn(
          "relative flex min-w-0 items-center gap-1 rounded-xl border border-input bg-white px-3 shadow-sm transition-colors focus-within:border-brand/60 focus-within:ring-2 focus-within:ring-brand/20 dark:bg-slate-900",
          disabled && "opacity-60",
        )}
      >
        <Search
          className="size-4 shrink-0 text-muted-foreground"
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          id={inputId}
          type="text"
          role="combobox"
          aria-required={required}
          aria-autocomplete="list"
          aria-expanded={visible}
          aria-controls={visible ? listId : undefined}
          aria-labelledby={labelId}
          aria-activedescendant={
            visible && activeIndex >= 0 && items[activeIndex]
              ? `${id}-option-${activeIndex}`
              : undefined
          }
          value={value ? getLabel(value) : search}
          disabled={disabled}
          onFocus={() => {
            if (!value) setOpen(true);
          }}
          onClick={() => setOpen(true)}
          onChange={(event) => changeSearch(event.target.value)}
          onCompositionStart={() => {
            cancelPending();
            setResults(null);
            setActiveIndex(-1);
            setComposing(true);
          }}
          onCompositionEnd={(event) => {
            changeSearch(event.currentTarget.value);
            setComposing(false);
          }}
          onKeyDown={handleKeyDown}
          autoComplete="off"
          maxLength={120}
          placeholder={searchPlaceholder || placeholder}
          className="h-12 min-w-0 flex-1 bg-transparent px-1 text-sm outline-none placeholder:text-slate-400! placeholder:opacity-100 dark:placeholder:text-slate-500! disabled:cursor-not-allowed"
        />
        {current?.loading && (
          <LoaderCircle
            className="size-4 shrink-0 animate-spin text-brand-text"
            aria-hidden="true"
          />
        )}
        {(value || search) && (
          <button
            type="button"
            aria-label={value ? "Quitar selección" : "Limpiar búsqueda"}
            disabled={disabled}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => {
              onChange(null);
              resetSearch();
              inputRef.current?.focus();
              setOpen(true);
            }}
            className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted-foreground hover:bg-brand-soft hover:text-brand-text disabled:cursor-not-allowed"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        )}
        <button
          type="button"
          tabIndex={-1}
          aria-label={visible ? "Cerrar opciones" : "Abrir opciones"}
          disabled={disabled}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => {
            if (visible) close();
            else {
              inputRef.current?.focus();
              setOpen(true);
            }
          }}
          className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted-foreground hover:bg-brand-soft disabled:cursor-not-allowed"
        >
          <ChevronDown
            className={cn(
              "size-4 transition-transform",
              visible && "rotate-180",
            )}
            aria-hidden="true"
          />
        </button>
      </div>
      {visible && (
        <div
          ref={popupRef}
          popover="manual"
          data-async-combobox-popup
          className="fixed z-100 min-w-0 overflow-x-hidden overflow-y-auto overscroll-contain rounded-xl border border-border bg-popover text-popover-foreground shadow-xl"
          style={{ position: "fixed", inset: "auto", margin: 0, padding: 0 }}
        >
          <div
            ref={listRef}
            id={listId}
            role="listbox"
            aria-labelledby={labelId}
            aria-busy={Boolean(current?.loading)}
            className="catalog-scrollbar overscroll-contain"
            style={{ maxHeight: 240, overflowY: "auto", overflowX: "hidden" }}
            onScroll={(event) => {
              const element = event.currentTarget;
              if (
                !current?.error &&
                element.scrollHeight -
                  element.scrollTop -
                  element.clientHeight <
                  32
              )
                loadMore();
            }}
          >
            {items.map((item, index) => (
              <div
                id={`${id}-option-${index}`}
                key={getKey(item)}
                data-option-index={index}
                role="option"
                aria-selected={value !== null && getKey(value) === getKey(item)}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => choose(item)}
                className={cn(
                  "flex min-w-0 cursor-pointer items-center gap-2 border-b border-border/40 px-3 py-3 text-sm last:border-b-0 hover:bg-brand-soft",
                  index === activeIndex &&
                    "bg-brand-soft ring-1 ring-inset ring-brand/30",
                )}
              >
                <div className="min-w-0 flex-1">
                  {renderOption ? renderOption(item) : getLabel(item)}
                </div>
                {value && getKey(value) === getKey(item) && (
                  <Check
                    className="size-4 shrink-0 text-brand-text"
                    aria-hidden="true"
                  />
                )}
              </div>
            ))}
          </div>
          <div
            className="min-w-0 text-xs text-muted-foreground"
            aria-live="polite"
          >
            {!eligible ? (
              <p className="p-4 text-center">
                {searchHint ??
                  `Ingresá al menos ${minChars} caracteres para buscar.`}
              </p>
            ) : current?.error ? (
              <div className="space-y-2 p-3 text-center">
                <p
                  role="alert"
                  className="flex items-center justify-center gap-2 text-destructive"
                >
                  <AlertCircle className="size-4 shrink-0" />
                  {current.error}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={retrySearch}
                  className="cursor-pointer rounded-lg"
                >
                  Reintentar
                </Button>
              </div>
            ) : loading ? (
              <p className="flex items-center justify-center gap-2 p-3">
                <LoaderCircle className="size-4 animate-spin" />
                {items.length
                  ? "Cargando más resultados..."
                  : debouncing
                    ? "Esperando que termines de escribir..."
                    : "Buscando..."}
              </p>
            ) : !items.length ? (
              <p className="flex items-center justify-center gap-2 p-4">
                <SearchX className="size-4" />
                No encontramos resultados.
              </p>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 p-2.5">
                <span>{items.length} resultados cargados</span>
                {limitReached && current?.hasMore ? (
                  <span>Refiná la búsqueda para ver otros resultados.</span>
                ) : current?.hasMore ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={loadMore}
                    className="h-8 cursor-pointer text-brand-text"
                  >
                    Cargar más
                  </Button>
                ) : null}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
