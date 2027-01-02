"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Archive,
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Loader2,
  Pill,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
} from "lucide-react";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { ToastViewport, useToasts } from "@/components/ui/ToastProvider";
import AddEditMedicineModal, {
  type EditableMedicine,
  type MedicineSchedule,
  type MedicineStatus,
} from "./AddEditMedicineModal";

interface OrgMedicineRow extends EditableMedicine {
  source: "ORG" | "MASTER";
  editable: boolean;
  createdAt: string;
  updatedAt: string;
}

interface MedicineSummary {
  totalOrg: number;
  activeOrg: number;
  rxRequiredOrg: number;
  inactiveOrg: number;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export default function OrgMedicinesClient() {
  const toasts = useToasts();
  const [medicines, setMedicines] = useState<OrgMedicineRow[]>([]);
  const [summary, setSummary] = useState<MedicineSummary>({
    totalOrg: 0,
    activeOrg: 0,
    rxRequiredOrg: 0,
    inactiveOrg: 0,
  });
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });

  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [scheduleFilter, setScheduleFilter] = useState<"" | MedicineSchedule>(
    ""
  );
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [editingMedicine, setEditingMedicine] =
    useState<EditableMedicine | null>(null);

  const triggerRefresh = () => {
    setLoading(true);
    setError(null);
    setRefreshKey((k) => k + 1);
  };

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    params.set("scope", "master");
    params.set("page", String(page));
    params.set("limit", "20");
    if (appliedSearch.trim()) params.set("q", appliedSearch.trim());
    if (scheduleFilter) params.set("schedule", scheduleFilter);

    fetch(`/api/org/medicines?${params.toString()}`, {
      cache: "no-store",
    })
      .then(async (res) => {
        const json = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(json.error || "Failed to load medicines.");
        }
        return json;
      })
      .then((json) => {
        if (!active) return;
        setError(null);
        setMedicines(json.medicines ?? []);
        if (json.summary) setSummary(json.summary);
        if (json.pagination) setPagination(json.pagination);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Failed to load medicines."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page, appliedSearch, scheduleFilter, refreshKey]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setPage(1);
    setAppliedSearch(search.trim());
  };

  const openCreateModal = () => {
    setModalMode("create");
    setEditingMedicine(null);
    setModalOpen(true);
  };

  const openEditModal = (med: OrgMedicineRow) => {
    setModalMode("edit");
    setEditingMedicine(med);
    setModalOpen(true);
  };

  const handleSaved = (saved: EditableMedicine, mode: "create" | "edit") => {
    if (mode === "create") {
      toasts.success(
        `Medicine "${saved.brandName}" added`,
        "It is now available in your organisation catalog."
      );
      triggerRefresh();
    } else {
      toasts.success(
        `Medicine "${saved.brandName}" updated`,
        "Changes have been saved to your organisation catalog."
      );
      triggerRefresh();
    }
  };

  const handleStatusChange = async (
    med: OrgMedicineRow,
    nextStatus: MedicineStatus
  ) => {
    setBusyId(med.id);
    try {
      const res = await fetch(
        `/api/org/medicines/${encodeURIComponent(med.id)}/status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: nextStatus }),
        }
      );
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json.error || "Failed to update status.");
      }
      toasts.success(
        `"${med.brandName}" marked ${nextStatus.toLowerCase()}`,
        "Medicine status updated successfully."
      );
      triggerRefresh();
    } catch (err) {
      toasts.error(
        "Update failed",
        err instanceof Error ? err.message : "Could not update status."
      );
    } finally {
      setBusyId(null);
    }
  };

  const statCards = [
    {
      label: "Organisation Medicines",
      value: summary.totalOrg,
      icon: Pill,
      tone: "bg-blue-50 text-[#1D6BFF]",
    },
    {
      label: "Active",
      value: summary.activeOrg,
      icon: CheckCircle2,
      tone: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Rx Required",
      value: summary.rxRequiredOrg,
      icon: ShieldAlert,
      tone: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Discontinued / Archived",
      value: summary.inactiveOrg,
      icon: Archive,
      tone: "bg-amber-50 text-amber-600",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Link
            href="/admin/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1D6BFF] transition-colors hover:text-[#0B3A82]"
          >
            <ArrowLeft size={14} />
            Back to Dashboard
          </Link>
          <h1 className="mt-2 flex items-center gap-2.5 text-2xl font-extrabold tracking-tight text-[#0B224B]">
            <Pill size={24} className="text-[#1D6BFF]" />
            Medicines
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Browse the medicine inventory, or add medicines for your
            organisation.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1D6BFF] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#0B52B5] cursor-pointer"
        >
          <Plus size={16} />
          Add Medicine
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-slate-500">
                  {card.label}
                </p>
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-xl ${card.tone}`}
                >
                  <Icon size={16} />
                </span>
              </div>
              <p className="mt-2 text-2xl font-extrabold text-[#0B224B]">
                {card.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Medicine Inventory + Filters */}
      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="inline-flex items-center rounded-xl bg-[#F4F7FC] p-1">
            <span className="rounded-lg bg-white px-3.5 py-1.5 text-xs font-bold text-[#0B224B] shadow-xs">
              Medicine Inventory
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <form
              onSubmit={handleSearchSubmit}
              className="flex flex-1 items-center gap-2 sm:flex-initial"
            >
              <div className="relative flex-1 sm:w-64">
                <Search
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Brand, generic, HSN, barcode..."
                  className="w-full rounded-xl border border-slate-200 bg-[#F4F7FC]/70 py-2 pl-9 pr-3 text-xs text-[#0B224B] outline-none transition focus:border-[#1D6BFF] focus:bg-white focus:ring-2 focus:ring-[#1D6BFF]/15"
                />
              </div>
              <button
                type="submit"
                className="rounded-xl bg-[#0B224B] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#16346B] cursor-pointer"
              >
                Search
              </button>
            </form>

            <select
              value={scheduleFilter}
              onChange={(e) => {
                setPage(1);
                setScheduleFilter(e.target.value as "" | MedicineSchedule);
              }}
              aria-label="Filter by schedule"
              className="rounded-xl border border-slate-200 bg-[#F4F7FC]/70 px-3 py-2 text-xs font-semibold text-[#0B224B] outline-none focus:border-[#1D6BFF]"
            >
              <option value="">All Schedules</option>
              <option value="OTC">OTC</option>
              <option value="H">Schedule H</option>
              <option value="H1">Schedule H1</option>
              <option value="X">Schedule X</option>
            </select>

            <button
              type="button"
              onClick={triggerRefresh}
              disabled={loading}
              aria-label="Refresh list"
              className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw
                size={14}
                className={loading ? "animate-spin" : ""}
              />
            </button>
          </div>
        </div>

        {error && (
          <div className="m-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
            <AlertCircle size={15} />
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center p-14 text-sm text-slate-500">
            <Loader2 size={18} className="mr-2 animate-spin text-[#1D6BFF]" />
            Loading medicines...
          </div>
        ) : medicines.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-[#1D6BFF]">
              <Pill size={24} />
            </span>
            <h2 className="mt-4 text-base font-extrabold text-[#0B224B]">
              No matching medicines found in Medicine Inventory
            </h2>
            <p className="mt-1 max-w-md text-xs text-slate-500">
              Try adjusting your search query or schedule filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-[#F4F7FC]/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3">Medicine</th>
                  <th className="px-5 py-3">Generic / Salts</th>
                  <th className="px-5 py-3">Manufacturer</th>
                  <th className="px-5 py-3">Schedule</th>
                  <th className="px-5 py-3">HSN / GST</th>
                  <th className="px-5 py-3">MRP</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {medicines.map((med) => {
                  const isBusy = busyId === med.id;
                  return (
                    <tr
                      key={med.id}
                      className="transition-colors hover:bg-[#F4F7FC]/50"
                    >
                      <td className="px-5 py-3.5">
                        <p className="font-bold text-[#0B224B]">
                          {med.brandName}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {med.dosageForm} · {med.packSize}
                        </p>
                        {med.barcode && (
                          <p className="mt-0.5 font-mono text-[10px] text-slate-400">
                            {med.barcode}
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="text-xs font-medium text-slate-700">
                          {med.genericName}
                        </p>
                        {med.salts.length > 0 && (
                          <p className="mt-0.5 text-[11px] text-slate-500">
                            {med.salts
                              .map((s) => `${s.name} ${s.strength}${s.unit}`)
                              .join(" + ")}
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600">
                        {med.manufacturer}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-[#1D6BFF] ring-1 ring-inset ring-blue-200">
                            {med.schedule}
                          </span>
                          {med.rxRequired && (
                            <span className="rounded-md bg-rose-50 px-1.5 py-0.5 text-[10px] font-bold text-rose-700 ring-1 ring-inset ring-rose-200">
                              Rx
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-mono text-xs font-semibold text-[#0B224B]">
                          {med.hsnCode}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {med.gstPercent}% GST
                        </p>
                      </td>
                      <td className="px-5 py-3.5 font-bold text-[#0B224B]">
                        ₹{med.mrp.toFixed(2)}
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge value={med.status} />
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        {med.editable ? (
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditModal(med)}
                              disabled={isBusy}
                              title="Edit medicine"
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-[#0B224B] hover:border-blue-200 hover:bg-blue-50 hover:text-[#1D6BFF] disabled:opacity-50 cursor-pointer"
                            >
                              <Edit3 size={12} />
                              Edit
                            </button>
                            {med.status === "ACTIVE" ? (
                              <button
                                type="button"
                                onClick={() =>
                                  handleStatusChange(med, "ARCHIVED")
                                }
                                disabled={isBusy}
                                title="Archive medicine"
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-600 hover:border-amber-200 hover:bg-amber-50 hover:text-amber-700 disabled:opacity-50 cursor-pointer"
                              >
                                {isBusy ? (
                                  <Loader2 size={12} className="animate-spin" />
                                ) : (
                                  <Archive size={12} />
                                )}
                                Archive
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() =>
                                  handleStatusChange(med, "ACTIVE")
                                }
                                disabled={isBusy}
                                title="Activate medicine"
                                className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100 disabled:opacity-50 cursor-pointer"
                              >
                                {isBusy ? (
                                  <Loader2 size={12} className="animate-spin" />
                                ) : (
                                  <CheckCircle2 size={12} />
                                )}
                                Activate
                              </button>
                            )}
                          </div>
                        ) : (
                          <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                            Master
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3.5 text-xs text-slate-500">
            <span>
              Page{" "}
              <strong className="text-[#0B224B]">{pagination.page}</strong> of{" "}
              <strong className="text-[#0B224B]">
                {pagination.totalPages}
              </strong>{" "}
              ({pagination.total} medicines)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={pagination.page <= 1 || loading}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-bold text-[#0B224B] hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
              >
                <ChevronLeft size={14} />
                Prev
              </button>
              <button
                type="button"
                onClick={() =>
                  setPage((p) => Math.min(pagination.totalPages, p + 1))
                }
                disabled={pagination.page >= pagination.totalPages || loading}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-bold text-[#0B224B] hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
              >
                Next
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </section>

      <AddEditMedicineModal
        open={modalOpen}
        mode={modalMode}
        medicine={editingMedicine}
        onClose={() => setModalOpen(false)}
        onSaved={handleSaved}
      />

      <ToastViewport toasts={toasts.toasts} onDismiss={toasts.dismiss} />
    </div>
  );
}
