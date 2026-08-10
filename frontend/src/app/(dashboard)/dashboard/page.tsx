"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Building2, Plus } from "lucide-react";
import { motion } from "framer-motion";
import { api } from "@/lib/api";
import { useCityStore } from "@/store/cityStore";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default function DashboardOverviewPage() {
  const { cities, setCities } = useCityStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.cities
      .list()
      .then(setCities)
      .finally(() => setLoading(false));
  }, [setCities]);

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold text-ink">Your cities</h2>
          <p className="mt-1 text-sm text-ink-muted">Select a city to open its live digital twin.</p>
        </div>
        <Link href="/cities">
          <Button>
            <Plus size={16} /> New city
          </Button>
        </Link>
      </div>

      <div className="skyline-divider mb-6" />

      {loading && <p className="text-sm text-ink-muted">Loading cities…</p>}

      {!loading && cities.length === 0 && (
        <Card className="p-10 text-center">
          <Building2 className="mx-auto mb-3 text-ink-faint" size={28} />
          <p className="text-sm text-ink-muted">No cities yet. Create your first digital twin to get started.</p>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cities.map((city, i) => (
          <motion.div
            key={city.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
          >
            <Link href={`/city/${city.id}`}>
              <Card className="p-5 transition-colors hover:border-signal/40">
                <p className="font-display text-base font-medium text-ink">{city.name}</p>
                <p className="text-xs text-ink-muted">{city.country}</p>
                <div className="mt-4 flex items-center justify-between text-xs text-ink-faint">
                  <span>{city.population.toLocaleString()} residents</span>
                  <span>{city.areaKm2.toFixed(0)} km²</span>
                </div>
              </Card>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
