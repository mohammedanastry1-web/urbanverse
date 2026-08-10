"use client";

import { motion } from "framer-motion";
import { clsx } from "clsx";
import { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/Card";

interface MetricCardProps {
  label: string;
  value: string;
  unit?: string;
  icon: LucideIcon;
  accent?: "power" | "signal" | "alert";
  trend?: "up" | "down" | "flat";
  subtext?: string;
}

const ACCENT_MAP = {
  power: "text-power",
  signal: "text-signal",
  alert: "text-alert",
};

export function MetricCard({ label, value, unit, icon: Icon, accent = "signal", trend, subtext }: MetricCardProps) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs uppercase tracking-wider text-ink-muted font-medium">{label}</p>
          <motion.div
            key={value}
            initial={{ opacity: 0.4, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="mt-2 flex items-baseline gap-1.5"
          >
            <span className={clsx("font-mono text-3xl font-medium tabular-nums", ACCENT_MAP[accent])}>{value}</span>
            {unit && <span className="text-sm text-ink-muted">{unit}</span>}
          </motion.div>
          {subtext && <p className="mt-1 text-xs text-ink-faint">{subtext}</p>}
        </div>
        <div className={clsx("rounded-lg p-2 bg-white/5", ACCENT_MAP[accent])}>
          <Icon size={18} />
        </div>
      </div>
      {trend && (
        <div className="mt-3 text-xs text-ink-muted">
          {trend === "up" && "▲ trending up"}
          {trend === "down" && "▼ trending down"}
          {trend === "flat" && "— stable"}
        </div>
      )}
    </Card>
  );
}
