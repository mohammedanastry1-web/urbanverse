import { clsx } from "clsx";
import { NotificationSeverity } from "@/types";

const SEVERITY_STYLES: Record<NotificationSeverity, string> = {
  INFO: "bg-signal/15 text-signal border-signal/30",
  WARNING: "bg-power/15 text-power border-power/30",
  CRITICAL: "bg-alert/15 text-alert border-alert/30",
};

export function SeverityBadge({ severity }: { severity: NotificationSeverity }) {
  return (
    <span className={clsx("inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider", SEVERITY_STYLES[severity])}>
      {severity}
    </span>
  );
}

/** The signature "live pulse" indicator — a small dot that breathes when the
 * socket connection is live, encoding the product's real-time nature directly
 * into a UI atom rather than a decorative flourish. */
export function PulseDot({ connected }: { connected: boolean }) {
  return (
    <span className="inline-flex items-center gap-2 font-mono text-xs text-ink-muted">
      <span className="relative flex h-2.5 w-2.5">
        <span
          className={clsx(
            "absolute inline-flex h-full w-full rounded-full",
            connected ? "bg-signal animate-pulseDot" : "bg-ink-faint"
          )}
        />
      </span>
      {connected ? "LIVE" : "OFFLINE"}
    </span>
  );
}
