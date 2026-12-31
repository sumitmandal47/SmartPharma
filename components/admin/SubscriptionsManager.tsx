"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  RefreshCw,
  Save,
  X,
} from "lucide-react";
import { StatusBadge } from "./StatusBadge";

interface SubscriptionItem {
  id: string;
  organizationId: string;
  organizationName: string;
  organizationEmail: string;
  organizationStatus: string;
  plan: "TRIAL" | "STARTER" | "GROWTH" | "ENTERPRISE";
  status: "TRIALING" | "ACTIVE" | "PAST_DUE" | "SUSPENDED" | "CANCELLED";
  billingCycle: "MONTHLY" | "YEARLY";
  maxBranches: number;
  maxUsers: number;
  currentPeriodEnd: string;
  notes: string;
}

export default function SubscriptionsManager({
  canManage,
}: {
  canManage: boolean;
}) {
  const [items, setItems] = useState<SubscriptionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [editing, setEditing] = useState<SubscriptionItem | null>(null);
  const [saving, setSaving] = useState(false);

  const loadSubscriptions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/subscriptions", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok)
        throw new Error(data.error || "Failed to load subscriptions.");
      setItems(data.subscriptions ?? []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load subscriptions."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSubscriptions();
  }, [loadSubscriptions]);

  const handleSave = async () => {
    if (!editing) return;
    setSaving(true);
    setError(null);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/subscriptions/${editing.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plan: editing.plan,
          status: editing.status,
          billingCycle: editing.billingCycle,
          maxBranches: editing.maxBranches,
          maxUsers: editing.maxUsers,
          notes: editing.notes,
        }),
      });
      const data = await res.json();
      if (!res.ok)
        throw new Error(data.error || "Failed to update subscription.");
      setFeedback(`Subscription updated for ${editing.organizationName}.`);
      setEditing(null);
      await loadSubscriptions();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update subscription."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0A2453]">
            Subscriptions
          </h1>
          <p className="mt-1 text-sm text-[#526582]">
            Manage tenant plans, status, and branch/user seat limits.
          </p>
        </div>
        <button
          type="button"
          onClick={loadSubscriptions}
          className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#DCE8F8] bg-white px-4 py-2 text-xs font-bold text-[#0A2453] cursor-pointer"
        >
          <RefreshCw size={13} /> Refresh
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle size={16} /> {error}
        </div>
      )}
      {feedback && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <CheckCircle2 size={16} /> {feedback}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-[#DCE8F8] bg-white shadow-sm">
        {loading ? (
          <div className="flex items-center justify-center p-10 text-sm text-[#526582]">
            <Loader2 size={17} className="mr-2 animate-spin text-[#1565D8]" />
            Loading subscriptions...
          </div>
        ) : items.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#6E84A3]">
            No subscriptions exist yet. Onboard an organization to create one.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E6EFFA] bg-[#F8FBFF] text-xs font-bold uppercase tracking-wider text-[#6E84A3]">
                <tr>
                  <th className="px-5 py-3">Organization</th>
                  <th className="px-5 py-3">Plan</th>
                  <th className="px-5 py-3">Cycle</th>
                  <th className="px-5 py-3">Limits</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Period End</th>
                  {canManage && <th className="px-5 py-3 text-right">Action</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF5FF]">
                {items.map((sub) => (
                  <tr key={sub.id} className="hover:bg-[#F8FBFF]/60">
                    <td className="px-5 py-3.5">
                      <div className="font-bold text-[#0A2453]">
                        {sub.organizationName}
                      </div>
                      <div className="text-xs text-[#6E84A3]">
                        {sub.organizationEmail}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-xs font-extrabold text-[#1565D8]">
                      {sub.plan}
                    </td>
                    <td className="px-5 py-3.5 text-xs font-semibold text-[#526582]">
                      {sub.billingCycle}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#334155]">
                      {sub.maxBranches} branches / {sub.maxUsers} users
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge value={sub.status} />
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-xs text-[#6E84A3]">
                      {new Date(sub.currentPeriodEnd).toLocaleDateString()}
                    </td>
                    {canManage && (
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => setEditing({ ...sub })}
                          className="rounded-lg border border-[#DCE8F8] bg-white px-3 py-1.5 text-xs font-bold text-[#0A2453] hover:border-[#1565D8] hover:text-[#1565D8] cursor-pointer"
                        >
                          Manage
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#071E46]/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-[460px] rounded-2xl border border-[#DCE8F8] bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-extrabold text-[#0A2453]">
                  Update Subscription
                </h3>
                <p className="text-xs text-[#526582]">
                  {editing.organizationName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-lg p-1 text-[#6E84A3] cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-4 space-y-3.5 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#0A2453]">
                    Plan
                  </label>
                  <select
                    value={editing.plan}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        plan: e.target.value as SubscriptionItem["plan"],
                      })
                    }
                    className="w-full rounded-xl border border-[#DCE8F8] bg-[#F8FBFF] px-3 py-2 text-xs font-semibold"
                  >
                    <option value="TRIAL">TRIAL</option>
                    <option value="STARTER">STARTER</option>
                    <option value="GROWTH">GROWTH</option>
                    <option value="ENTERPRISE">ENTERPRISE</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#0A2453]">
                    Status
                  </label>
                  <select
                    value={editing.status}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        status: e.target.value as SubscriptionItem["status"],
                      })
                    }
                    className="w-full rounded-xl border border-[#DCE8F8] bg-[#F8FBFF] px-3 py-2 text-xs font-semibold"
                  >
                    <option value="TRIALING">TRIALING</option>
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="PAST_DUE">PAST_DUE</option>
                    <option value="SUSPENDED">SUSPENDED</option>
                    <option value="CANCELLED">CANCELLED</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#0A2453]">
                    Cycle
                  </label>
                  <select
                    value={editing.billingCycle}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        billingCycle: e.target
                          .value as SubscriptionItem["billingCycle"],
                      })
                    }
                    className="w-full rounded-xl border border-[#DCE8F8] bg-[#F8FBFF] px-2.5 py-2 text-xs font-semibold"
                  >
                    <option value="MONTHLY">MONTHLY</option>
                    <option value="YEARLY">YEARLY</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#0A2453]">
                    Max Branches
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={1000}
                    value={editing.maxBranches}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        maxBranches: Number(e.target.value) || 1,
                      })
                    }
                    className="w-full rounded-xl border border-[#DCE8F8] bg-[#F8FBFF] px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#0A2453]">
                    Max Users
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={5000}
                    value={editing.maxUsers}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        maxUsers: Number(e.target.value) || 1,
                      })
                    }
                    className="w-full rounded-xl border border-[#DCE8F8] bg-[#F8FBFF] px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#0A2453]">
                  Notes
                </label>
                <textarea
                  rows={2}
                  value={editing.notes}
                  onChange={(e) =>
                    setEditing({ ...editing, notes: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#DCE8F8] bg-[#F8FBFF] px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2.5 border-t border-[#E6EFFA] pt-4">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-full border border-[#DCE8F8] px-4 py-2 text-xs font-bold text-[#526582] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={handleSave}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#1565D8] px-5 py-2 text-xs font-bold text-white hover:bg-[#0E56C9] disabled:opacity-60 cursor-pointer"
              >
                {saving ? (
                  <Loader2 size={13} className="animate-spin" />
                ) : (
                  <Save size={13} />
                )}
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
