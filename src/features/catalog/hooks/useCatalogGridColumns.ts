import { useEffect, useState, type RefObject } from "react";

export function getCatalogGridColumns(width: number): number {
  if (width >= 1650) return 6;
  if (width >= 1350) return 5;
  if (width >= 1040) return 4;
  if (width >= 760) return 3;
  if (width >= 480) return 2;

  return 1;
}

export function useCatalogGridColumns(
  containerRef: RefObject<HTMLElement | null>,
) {
  const [columns, setColumns] = useState(1);

  useEffect(() => {
    const element = containerRef.current;

    if (!element) return;

    const updateColumns = (width: number) => {
      const nextColumns = getCatalogGridColumns(width);

      setColumns((previous) =>
        previous === nextColumns ? previous : nextColumns,
      );
    };

    updateColumns(element.getBoundingClientRect().width);

    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return;

      updateColumns(entry.contentRect.width);
    });

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [containerRef]);

  return columns;
}
