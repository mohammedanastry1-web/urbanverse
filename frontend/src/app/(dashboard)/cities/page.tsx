"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { api } from "@/lib/api";
import { useCityStore } from "@/store/cityStore";

export default function CitiesPage() {
  const router = useRouter();
  const { cities, setCities } = useCityStore();
  const [form, setForm] = useState({ name: "", country: "", latitude: "", longitude: "", population: "" });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    api.cities.list().then(setCities);
  }, [setCities]);

  const onCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      const city = await api.cities.create({
        name: form.name,
        country: form.country,
        latitude: Number(form.latitude),
        longitude: Number(form.longitude),
        population: Number(form.population) || 0,
      });
      setCities([city, ...cities]);
      router.push(`/city/${city.id}`);
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <h2 className="font-display text-xl font-semibold text-ink">Create a new city</h2>
      <p className="mt-1 mb-6 text-sm text-ink-muted">Spin up a new digital twin — the simulation engine starts ticking immediately.</p>

      <Card>
        <CardHeader><span className="text-sm text-ink">City details</span></CardHeader>
        <CardBody>
          <form onSubmit={onCreate} className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="text-xs text-ink-muted">City name</label>
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="mt-1 w-full rounded-lg bg-void-rail border border-void-border px-3 py-2 text-sm text-ink focus:border-signal/50 focus:outline-none" />
            </div>
            <div className="col-span-2">
              <label className="text-xs text-ink-muted">Country</label>
              <input required value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })}
                className="mt-1 w-full rounded-lg bg-void-rail border border-void-border px-3 py-2 text-sm text-ink focus:border-signal/50 focus:outline-none" />
            </div>
            <div>
              <label className="text-xs text-ink-muted">Latitude</label>
              <input required type="number" step="any" value={form.latitude} onChange={(e) => setForm({ ...form, latitude: e.target.value })}
                className="mt-1 w-full rounded-lg bg-void-rail border border-void-border px-3 py-2 text-sm text-ink focus:border-signal/50 focus:outline-none" />
            </div>
            <div>
              <label className="text-xs text-ink-muted">Longitude</label>
              <input required type="number" step="any" value={form.longitude} onChange={(e) => setForm({ ...form, longitude: e.target.value })}
                className="mt-1 w-full rounded-lg bg-void-rail border border-void-border px-3 py-2 text-sm text-ink focus:border-signal/50 focus:outline-none" />
            </div>
            <div className="col-span-2">
              <label className="text-xs text-ink-muted">Initial population</label>
              <input type="number" value={form.population} onChange={(e) => setForm({ ...form, population: e.target.value })}
                className="mt-1 w-full rounded-lg bg-void-rail border border-void-border px-3 py-2 text-sm text-ink focus:border-signal/50 focus:outline-none" />
            </div>
            <Button type="submit" className="col-span-2" disabled={creating}>
              {creating ? "Creating…" : "Create city"}
            </Button>
          </form>
        </CardBody>
      </Card>
    </div>
  );
}
