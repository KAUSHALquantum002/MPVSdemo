import { useCallback } from "react";
import { useLocation } from "wouter";
import { scrollToId, setPendingAnchor } from "@/lib/anchorNav";

/** Navigate to an anchor on the Guided Story page from anywhere. */
export function useAnchorNav() {
  const [location, setLocation] = useLocation();
  return useCallback(
    (id: string) => {
      if (location === "/" && scrollToId(id)) return;
      setPendingAnchor(id);
      setLocation("/" + window.location.search);
    },
    [location, setLocation],
  );
}
