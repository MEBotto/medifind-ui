import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useState,
  type Key,
  type ReactNode,
  type KeyboardEvent,
  type CSSProperties,
} from "react";

import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";

import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface HorizontalCarouselProps<T> {
  items: readonly T[];

  renderItem: (item: T, index: number) => ReactNode;
  getKey: (item: T, index: number) => Key;

  ariaLabel: string;

  loop?: boolean;
  autoplay?: boolean;
  autoplayDelay?: number;

  showControls?: boolean;
  showIndicators?: boolean;
  animateEntrance?: boolean;

  className?: string;
  itemClassName?: string;
  trackClassName?: string;
}

const navigationButtonStyles = cn(
  "absolute top-1/2 z-20",
  "-translate-y-1/2",

  "hidden size-10 items-center justify-center sm:flex",
  "cursor-pointer rounded-full",

  "border border-slate-200",
  "bg-white text-brand-text",
  "shadow-md shadow-slate-900/15",

  "hover:scale-110",
  "hover:border-sky-300",
  "hover:bg-brand-soft",
  "hover:text-brand-text",
  "hover:shadow-lg",

  "active:scale-95",

  "dark:border-slate-700",
  "dark:bg-slate-800",
  "dark:text-brand-text",
  "dark:shadow-black/30",
  "dark:hover:bg-slate-700",

  "focus-visible:ring-2",
  "focus-visible:ring-brand/50",

  "disabled:cursor-not-allowed",
  "disabled:opacity-40",
  "disabled:hover:scale-100",

  "transition-all duration-300 ease-out",

  "motion-reduce:transition-none",
  "motion-reduce:hover:scale-100",
);

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function HorizontalCarousel<T>({
  items,
  renderItem,
  getKey,
  ariaLabel,

  loop = true,
  autoplay = false,
  autoplayDelay = 5000,

  showControls = true,
  showIndicators = true,
  animateEntrance = true,

  className,
  itemClassName,
  trackClassName,
}: HorizontalCarouselProps<T>) {
  const carouselId = useId();

  const [reducedMotion, setReducedMotion] = useState(() =>
    prefersReducedMotion(),
  );

  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const handleChange = (event: MediaQueryListEvent) => {
      setReducedMotion(event.matches);
    };

    mediaQuery.addEventListener("change", handleChange);

    return () => {
      mediaQuery.removeEventListener("change", handleChange);
    };
  }, []);

  const autoplayPlugin = useMemo(
    () =>
      Autoplay({
        delay: autoplayDelay,
        playOnInit: false,
        stopOnInteraction: true,
        stopOnMouseEnter: false,
        stopOnFocusIn: true,
      }),
    [autoplayDelay],
  );

  const plugins = useMemo(
    () => (autoplay && !reducedMotion ? [autoplayPlugin] : []),
    [autoplay, autoplayPlugin, reducedMotion],
  );

  const [emblaRef, emblaApi] = useEmblaCarousel(
    {
      loop,
      align: "start",
      slidesToScroll: 1,
      containScroll: "trimSnaps",
      dragFree: false,

      duration: 30,

      breakpoints: {
        "(prefers-reduced-motion: reduce)": {
          duration: 0,
        },
      },
    },
    plugins,
  );

  const [selectedIndex, setSelectedIndex] = useState(0);

  const [scrollSnaps, setScrollSnaps] = useState<number[]>([]);

  const [canScrollPrev, setCanScrollPrev] = useState(false);

  const [canScrollNext, setCanScrollNext] = useState(false);

  const updateNavigation = useCallback(() => {
    if (!emblaApi) return;

    setSelectedIndex(emblaApi.selectedScrollSnap());

    setCanScrollPrev(emblaApi.canScrollPrev());

    setCanScrollNext(emblaApi.canScrollNext());
  }, [emblaApi]);

  const initializeCarousel = useCallback(() => {
    if (!emblaApi) return;

    setScrollSnaps(emblaApi.scrollSnapList());

    updateNavigation();
  }, [emblaApi, updateNavigation]);

  useEffect(() => {
    if (!emblaApi) return;

    initializeCarousel();

    emblaApi.on("select", updateNavigation);
    emblaApi.on("reInit", initializeCarousel);

    return () => {
      emblaApi.off("select", updateNavigation);
      emblaApi.off("reInit", initializeCarousel);
    };
  }, [emblaApi, initializeCarousel, updateNavigation]);

  const hasOverflow = canScrollPrev || canScrollNext;

  const autoplayEnabled = autoplay && !reducedMotion && hasOverflow;

  const shouldAutoplay =
    autoplayEnabled && !isPaused && !isHovered && !isFocused;

  // Synchronize autoplay with user interaction.
  useEffect(() => {
    if (!emblaApi) return;

    const syncAutoplay = () => {
      const plugin = emblaApi.plugins().autoplay;

      if (!plugin) return;

      if (shouldAutoplay) {
        plugin.play();
      } else {
        plugin.stop();
      }
    };

    syncAutoplay();

    emblaApi.on("reInit", syncAutoplay);

    return () => {
      emblaApi.off("reInit", syncAutoplay);
      emblaApi.plugins().autoplay?.stop();
    };
  }, [emblaApi, shouldAutoplay]);

  // Stop autoplay after manual interaction.
  useEffect(() => {
    if (!emblaApi || !autoplayEnabled) return;

    const handleInteraction = () => {
      setIsPaused(true);
    };

    emblaApi.on("pointerDown", handleInteraction);

    return () => {
      emblaApi.off("pointerDown", handleInteraction);
    };
  }, [emblaApi, autoplayEnabled]);

  const pauseAutoplay = useCallback(() => {
    setIsPaused(true);

    emblaApi?.plugins().autoplay?.stop();
  }, [emblaApi]);

  const scrollPrev = useCallback(() => {
    pauseAutoplay();

    emblaApi?.scrollPrev(reducedMotion);
  }, [emblaApi, pauseAutoplay, reducedMotion]);

  const scrollNext = useCallback(() => {
    pauseAutoplay();

    emblaApi?.scrollNext(reducedMotion);
  }, [emblaApi, pauseAutoplay, reducedMotion]);

  const scrollTo = useCallback(
    (index: number) => {
      pauseAutoplay();

      emblaApi?.scrollTo(index, reducedMotion);
    },
    [emblaApi, pauseAutoplay, reducedMotion],
  );

  const toggleAutoplay = () => {
    setIsPaused((previous) => !previous);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) {
      return;
    }

    switch (event.key) {
      case "ArrowLeft":
        event.preventDefault();
        scrollPrev();
        break;

      case "ArrowRight":
        event.preventDefault();
        scrollNext();
        break;

      case "Home":
        event.preventDefault();
        scrollTo(0);
        break;

      case "End":
        if (scrollSnaps.length === 0) return;

        event.preventDefault();
        scrollTo(scrollSnaps.length - 1);
        break;
    }
  };

  if (items.length === 0) {
    return null;
  }

  return (
    <div
      role="region"
      aria-roledescription="carrusel"
      aria-label={ariaLabel}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocusCapture={() => setIsFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setIsFocused(false);
        }
      }}
      className={cn("relative w-full min-w-0", className)}
    >
      {/* Carousel wrapper */}
      <div className={cn("relative min-w-0", showControls && "sm:px-5")}>
        {/* Previous arrow */}
        {showControls && hasOverflow && (
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Ver elementos anteriores"
            aria-controls={carouselId}
            disabled={!canScrollPrev}
            onClick={scrollPrev}
            className={cn(navigationButtonStyles, "left-0")}
          >
            <ChevronLeft className="size-5" />
          </Button>
        )}

        {/* Carousel viewport */}
        <div
          ref={emblaRef}
          id={carouselId}
          tabIndex={0}
          onKeyDown={handleKeyDown}
          aria-label={`Desplazar ${ariaLabel.toLowerCase()}`}
          className="
            @container min-w-0
            overflow-hidden rounded-2xl

            focus-visible:outline-none
            focus-visible:ring-2
            focus-visible:ring-brand/50
          "
        >
          {/* Carousel track */}
          <div
            className={cn(
              "flex items-stretch",
              "touch-pan-y touch-pinch-zoom",
              "-ml-4 pt-1 pb-3",
              trackClassName,
            )}
          >
            {items.map((item, index) => (
              <div
                key={getKey(item, index)}
                role="group"
                aria-roledescription="diapositiva"
                aria-label={`${index + 1} de ${items.length}`}
                className={cn(
                  "min-w-0 shrink-0 grow-0 pl-4",

                  "basis-[85%]",
                  "@min-[480px]:basis-1/2",
                  "@min-[760px]:basis-1/3",
                  "@min-[1040px]:basis-1/4",
                  "@min-[1350px]:basis-1/5",
                  "@min-[1650px]:basis-1/6",

                  itemClassName,
                )}
              >
                {/* Animate the inner wrapper,
                    not the Embla slide itself. */}
                <div
                  className={cn(
                    "h-full",

                    animateEntrance && !reducedMotion && "carousel-item-enter",
                  )}
                  style={
                    {
                      "--carousel-delay": `${Math.min(index, 6) * 65}ms`,
                    } as CSSProperties
                  }
                >
                  {renderItem(item, index)}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Next arrow */}
        {showControls && hasOverflow && (
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Ver elementos siguientes"
            aria-controls={carouselId}
            disabled={!canScrollNext}
            onClick={scrollNext}
            className={cn(navigationButtonStyles, "right-0")}
          >
            <ChevronRight className="size-5" />
          </Button>
        )}
      </div>

      {/* Indicators and autoplay controls */}
      {hasOverflow && (showIndicators || autoplayEnabled) && (
        <div
          className="
              mt-1 flex flex-wrap items-center
              justify-center gap-3
            "
        >
          {/* Pagination indicators */}
          {showIndicators && (
            <div
              role="group"
              aria-label="Posiciones del carrusel"
              className="
                  flex flex-wrap items-center
                  justify-center gap-0.5
                "
            >
              {scrollSnaps.map((_, index) => {
                const isActive = selectedIndex === index;

                return (
                  <button
                    key={index}
                    type="button"
                    onClick={() => scrollTo(index)}
                    aria-label={`Ir a la posición ${index + 1}`}
                    aria-current={isActive ? "true" : undefined}
                    className="
                        group flex h-8 cursor-pointer
                        items-center justify-center
                        rounded-full px-1.5

                        focus-visible:outline-none
                        focus-visible:ring-2
                        focus-visible:ring-brand/50
                      "
                  >
                    <span
                      className={cn(
                        "h-1.5 rounded-full",

                        "transition-all",
                        "duration-300 ease-out",
                        "motion-reduce:transition-none",

                        isActive
                          ? "w-6 bg-brand"
                          : [
                              "w-1.5",
                              "bg-slate-300",
                              "group-hover:bg-brand/60",
                              "dark:bg-slate-700",
                              "dark:group-hover:bg-brand/60",
                            ],
                      )}
                    />
                  </button>
                );
              })}
            </div>
          )}

          {/* Autoplay pause / resume */}
          {autoplayEnabled && (
            <button
              type="button"
              onClick={toggleAutoplay}
              aria-label={
                isPaused
                  ? "Reanudar reproducción automática"
                  : "Pausar reproducción automática"
              }
              title={isPaused ? "Reanudar" : "Pausar"}
              className="
                  flex size-7 cursor-pointer
                  items-center justify-center
                  rounded-full

                  text-slate-500
                  hover:bg-brand-soft
                  hover:text-brand-text

                  dark:text-slate-400
                  dark:hover:text-brand-text

                  transition-all duration-200
                  active:scale-90

                  focus-visible:outline-none
                  focus-visible:ring-2
                  focus-visible:ring-brand/50

                  motion-reduce:transition-none
                "
            >
              {isPaused ? (
                <Play className="size-3.5" />
              ) : (
                <Pause className="size-3.5" />
              )}
            </button>
          )}
        </div>
      )}

      {/* Mobile swipe hint */}
      {hasOverflow && !showIndicators && (
        <div
          className="
            mt-1 flex items-center justify-center
            gap-2 text-xs text-muted-foreground
            sm:hidden
          "
        >
          <ChevronLeft className="size-3.5" />
          Deslizá para ver más
          <ChevronRight className="size-3.5" />
        </div>
      )}
    </div>
  );
}
