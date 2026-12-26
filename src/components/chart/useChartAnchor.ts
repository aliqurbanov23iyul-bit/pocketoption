import { useLayoutEffect, useRef } from "react";
import "./flyouts.css";

export function useChartAnchor(open: boolean, trigger: string) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const layer = ref.current;
    const button = document.querySelector<HTMLElement>(
      '[data-testid="' + trigger + '"]',
    );
    if (!open || !layer || !button) return;
    function place() {
      const rect = button!.getBoundingClientRect();
      const box = layer!.getBoundingClientRect();
      const scale = box.width / layer!.offsetWidth || 1;
      layer!.style.setProperty("--left", (rect.left - box.left) / scale + "px");
      layer!.style.setProperty(
        "--top",
        (rect.bottom - box.top) / scale + 14 + "px",
      );
    }
    place();
    const observer = new ResizeObserver(place);
    observer.observe(layer);
    observer.observe(button.closest("section") || button);
    return () => observer.disconnect();
  }, [open, trigger]);
  return ref;
}
