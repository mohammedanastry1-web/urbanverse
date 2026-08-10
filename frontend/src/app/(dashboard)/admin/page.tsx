"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/authStore";
import { useCityStore } from "@/store/cityStore";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { api } from "@/lib/api";

export default function AdminPage() {
  const { user } = useAuthStore();
  const { cities, setCities } = useCityStore();
  const [inviteForm, setInviteForm] = useState({ cityId: "", email: "", role: "VIEWER" });
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    api.cities.list().then(setCities);
  }, [setCities]);

  const isPrivileged = user?.role === "SUPER_ADMIN" || user?.role === "CITY_ADMIN";

  const onInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);
    try {
      await api.cities.invite(inviteForm.cityId, { email: inviteForm.email, role: inviteForm.role });
      setStatus("Member invited successfully.");
    } catch (err) {
      setStatus((err as Error).message);
    }
  };

  if (!isPrivileged) {
    return <p className="text-sm text-ink-muted">You need CITY_ADMIN or SUPER_ADMIN access to view this page.</p>;
  }

  return (
    <div className="mx-auto max-w-xl">
      <h2 className="font-display text-xl font-semibold text-ink">Admin — Role Management</h2>
      <p className="mt-1 mb-6 text-sm text-ink-muted">
        Invite teammates to a city with a scoped role (RBAC). Roles: VIEWER, ANALYST, CITY_ADMIN.
      </p>

      <Card>
        <CardHeader><span className="text-sm text-ink">Invite a member</span></CardHeader>
        <CardBody>
          <form onSubmit={onInvite} className="space-y-4">
            <div>
              <label className="text-xs text-ink-muted">City</label>
              <select
                required
                value={inviteForm.cityId}
                onChange={(e) => setInviteForm({ ...inviteForm, cityId: e.target.value })}
                className="mt-1 w-full rounded-lg bg-void-rail border border-void-border px-3 py-2 text-sm text-ink focus:border-signal/50 focus:outline-none"
              >
                <option value="">Select a city…</option>
                {cities.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs text-ink-muted">Teammate email</label>
              <input
                required
                type="email"
                value={inviteForm.email}
                onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })}
                className="mt-1 w-full rounded-lg bg-void-rail border border-void-border px-3 py-2 text-sm text-ink focus:border-signal/50 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs text-ink-muted">Role</label>
              <select
                value={inviteForm.role}
                onChange={(e) => setInviteForm({ ...inviteForm, role: e.target.value })}
                className="mt-1 w-full rounded-lg bg-void-rail border border-void-border px-3 py-2 text-sm text-ink focus:border-signal/50 focus:outline-none"
              >
                <option value="VIEWER">Viewer</option>
                <option value="ANALYST">Analyst</option>
                <option value="CITY_ADMIN">City Admin</option>
              </select>
            </div>
            {status && <p className="text-xs text-signal">{status}</p>}
            <Button type="submit" className="w-full">Send invite</Button>
          </form>
        </CardBody>
      </Card>
    </div>
  );
}
