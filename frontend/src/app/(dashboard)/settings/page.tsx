"use client";

import { useAuthStore } from "@/store/authStore";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { api } from "@/lib/api";
import { useRouter } from "next/navigation";

export default function SettingsPage() {
  const { user, clear } = useAuthStore();
  const router = useRouter();

  const onLogout = async () => {
    await api.auth.logout().catch(() => undefined);
    clear();
    router.push("/login");
  };

  return (
    <div className="mx-auto max-w-xl">
      <h2 className="font-display text-xl font-semibold text-ink">Settings</h2>
      <p className="mt-1 mb-6 text-sm text-ink-muted">Manage your account and preferences.</p>

      <Card>
        <CardHeader><span className="text-sm text-ink">Account</span></CardHeader>
        <CardBody className="space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-ink-muted">Email</span>
            <span className="text-ink font-mono">{user?.email}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-ink-muted">Role</span>
            <span className="text-ink font-mono">{user?.role}</span>
          </div>
          <Button variant="danger" onClick={onLogout} className="mt-4 w-full">
            Sign out
          </Button>
        </CardBody>
      </Card>
    </div>
  );
}
