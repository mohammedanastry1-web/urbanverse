"use client";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Filler,
} from "chart.js";
import { Line } from "react-chartjs-2";
import { MetricSnapshot } from "@/types";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Filler);

interface LiveLineChartProps {
  history: MetricSnapshot[];
  field: keyof MetricSnapshot;
  label: string;
  color: string; // hex
}

export function LiveLineChart({ history, field, label, color }: LiveLineChartProps) {
  const labels = history.map((h) => new Date(h.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
  const data = history.map((h) => Number(h[field]));

  return (
    <div className="h-40">
      <Line
        data={{
          labels,
          datasets: [
            {
              label,
              data,
              borderColor: color,
              backgroundColor: `${color}22`,
              fill: true,
              tension: 0.35,
              pointRadius: 0,
              borderWidth: 2,
            },
          ],
        }}
        options={{
          responsive: true,
          maintainAspectRatio: false,
          animation: { duration: 300 },
          plugins: { legend: { display: false }, tooltip: { mode: "index", intersect: false } },
          scales: {
            x: { display: false },
            y: { display: false },
          },
        }}
      />
    </div>
  );
}
