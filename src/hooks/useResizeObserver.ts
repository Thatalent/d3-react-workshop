import { useEffect, useState } from "react";

export function useResizeObserver<T extends HTMLElement>() {
  const [node, setNode] = useState<T | null>(null);
  const [rect, setRect] = useState<DOMRectReadOnly | null>(null);

  useEffect(() => {
    if (!node) return;

    const ro = new ResizeObserver(entries => {
      if (!entries.length) return;
      setRect(entries[0].contentRect);
    });

    ro.observe(node);
    return () => ro.disconnect();
  }, [node]);

  return { setNode, rect };
}