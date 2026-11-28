import { useEffect, useState } from "react";
import { openStatus } from "@/lib/time";

/** Live "open now / opens at" status in Cairo time, refreshed every minute. */
export function useOpenStatus() {
  const [status, setStatus] = useState(() => openStatus());
  useEffect(() => {
    const id = setInterval(() => setStatus(openStatus()), 60_000);
    return () => clearInterval(id);
  }, []);
  return status;
}

export const statusLabel = (s: ReturnType<typeof openStatus>) =>
  s.open ? `Open now, until ${s.closesAt}` : s.opensAt ? `Closed, opens ${s.opensAt}` : "Closed";
