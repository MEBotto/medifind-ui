import { useLayoutEffect, type RefObject } from "react";
import { comboboxPosition } from "./comboboxPosition";

/** Native top layer keeps the popup inside the dialog DOM/focus scope,
 * while escaping overflow clipping and the dialog's transform. */
export function useFloatingCombobox(
  visible: boolean,
  anchorRef: RefObject<HTMLDivElement | null>,
  popupRef: RefObject<HTMLDivElement | null>,
  onDismiss: () => void,
) {
  useLayoutEffect(() => {
    const anchor = anchorRef.current;
    const popup = popupRef.current;
    if (!visible || !anchor || !popup) return;

    const native = typeof popup.showPopover === "function";
    if (native) popup.showPopover();
    else popup.removeAttribute("popover");
    popup.dataset.floatingOpen = "true";

    function position() {
      if (!anchor || !popup) return;
      const rect = anchor.getBoundingClientRect();
      const vv = window.visualViewport;
      const viewport = {
        left: vv?.offsetLeft ?? 0,
        top: vv?.offsetTop ?? 0,
        width: vv?.width ?? window.innerWidth,
        height: vv?.height ?? window.innerHeight,
      };
      const scrollContainer = anchor.closest<HTMLElement>(
        '[data-slot="dialog-content"]',
      );
      const dialogRect = scrollContainer?.getBoundingClientRect();
      const clipTop = Math.max(viewport.top, dialogRect?.top ?? viewport.top);
      const clipBottom = Math.min(
        viewport.top + viewport.height,
        dialogRect?.bottom ?? viewport.top + viewport.height,
      );
      if (rect.bottom <= clipTop || rect.top >= clipBottom) {
        onDismiss();
        return;
      }
      const width = Math.min(rect.width, Math.max(1, viewport.width - 16));
      popup.style.width = `${width}px`;
      // scrollHeight includes the content even when max-height constrains it.
      const borders = popup.offsetHeight - popup.clientHeight;
      const desiredHeight = popup.scrollHeight + borders;
      const placement = comboboxPosition(rect, viewport, desiredHeight);
      popup.style.left = `${placement.left}px`;
      popup.style.top = `${placement.top}px`;
      popup.style.maxHeight = `${placement.maxHeight}px`;
    }

    function outside(event: PointerEvent) {
      if (!(event.target instanceof Node)) return;
      if (!anchor?.contains(event.target) && !popup?.contains(event.target))
        onDismiss();
    }
    function scroll(event: Event) {
      if (event.target instanceof Node && popup?.contains(event.target)) return;
      position();
    }
    position();
    const observer = new ResizeObserver(position);
    observer.observe(anchor);
    observer.observe(popup);
    // Observe content as well when the outer height is already constrained.
    for (const child of popup.children) observer.observe(child);
    window.addEventListener("resize", position);
    window.addEventListener("scroll", scroll, true);
    window.visualViewport?.addEventListener("resize", position);
    window.visualViewport?.addEventListener("scroll", position);
    document.addEventListener("pointerdown", outside, true);
    popup.addEventListener("medifind:close-combobox", onDismiss);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", position);
      window.removeEventListener("scroll", scroll, true);
      window.visualViewport?.removeEventListener("resize", position);
      window.visualViewport?.removeEventListener("scroll", position);
      document.removeEventListener("pointerdown", outside, true);
      popup.removeEventListener("medifind:close-combobox", onDismiss);
      delete popup.dataset.floatingOpen;
      if (native && popup.matches(":popover-open")) popup.hidePopover();
    };
  }, [visible, anchorRef, popupRef, onDismiss]);
}
