"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  Eye,
  Loader2,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { StatusBadge } from "./StatusBadge";

interface AuditLogEntry {
  id: string;
  actorEmail: string;
  actorRole: string;
  action: string;
  targetType: string;
  targetId: string | null;
  outcome: string;
  ipAddress: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
}

export default function AuditLogsViewer() {
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [actionFilter, setActionFilter] = useState("");
  const [outcomeFilter, setOutcomeFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedLog, setSelectedLog] = useState<AuditLogEntry | null>(null);

  const loadLogs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (actionFilter.trim()) params.set("action", actionFilter.trim());
      if (outcomeFilter) params.set("outcome", outcomeFilter);
      params.set("limit", "100");
      const res = await fetch(`/api/admin/audit-logs?${params.toString()}`, {
        cache: "no-store",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load audit logs.");
      setLogs(data.logs ?? []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load audit logs."
      );
    } finally {
      setLoading(false);
    }
  }, [actionFilter, outcomeFilter]);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    if (actionFilter.trim()) params.set("action", actionFilter.trim());
    if (outcomeFilter) params.set("outcome", outcomeFilter);
    params.set("limit", "100");
    fetch(`/api/admin/audit-logs?${params.toString()}`, { cache: "no-store" })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to load audit logs.");
        return data;
      })
      .then((data) => {
        if (active) setLogs(data.logs ?? []);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load audit logs."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [actionFilter, outcomeFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0A2453]">
            Audit Logs
          </h1>
          <p className="mt-1 text-sm text-[#526582]">
            Immutable trail of authentication, admin, organization, and
            subscription events.
          </p>
        </div>
        <button
          type="button"
          onClick={loadLogs}
          className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#DCE8F8] bg-white px-4 py-2 text-xs font-bold text-[#0A2453] hover:border-[#1565D8] hover:text-[#1565D8] cursor-pointer"
        >
          <RefreshCw size={13} /> Refresh
        </button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6E84A3]"
          />
          <input
            type="text"
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            placeholder="Filter by action (e.g. ORGANIZATION_CREATED)"
            className="w-full rounded-xl border border-[#DCE8F8] bg-white py-2.5 pl-10 pr-4 text-sm focus:border-[#1565D8] focus:outline-none focus:ring-2 focus:ring-[#1565D8]/20"
          />
        </div>
        <select
          value={outcomeFilter}
          onChange={(e) => setOutcomeFilter(e.target.value)}
          className="rounded-xl border border-[#DCE8F8] bg-white px-4 py-2.5 text-sm font-semibold text-[#0A2453] focus:border-[#1565D8] focus:outline-none"
        >
          <option value="">All Outcomes</option>
          <option value="SUCCESS">Success</option>
          <option value="FAILURE">Failure</option>
          <option value="DENIED">Denied</option>
        </select>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          <AlertCircle size={16} />
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-[#DCE8F8] bg-white shadow-sm">
        {loading ? (
          <div className="flex items-center justify-center p-10 text-sm text-[#526582]">
            <Loader2 size={17} className="mr-2 animate-spin text-[#1565D8]" />
            Loading audit events...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E6EFFA] bg-[#F8FBFF] text-xs font-bold uppercase tracking-wider text-[#6E84A3]">
                <tr>
                  <th className="px-5 py-3">Timestamp</th>
                  <th className="px-5 py-3">Action</th>
                  <th className="px-5 py-3">Actor</th>
                  <th className="px-5 py-3">Target</th>
                  <th className="px-5 py-3">Outcome</th>
                  <th className="px-5 py-3">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF5FF]">
                {logs.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-8 text-center text-sm text-[#6E84A3]"
                    >
                      No matching audit logs found.
                    </td>
                  </tr>
                ) : (
                  logs.map((log) => (
                    <tr key={log.id} className="hover:bg-[#F8FBFF]/60">
                      <td className="whitespace-nowrap px-5 py-3 text-xs text-[#6E84A3]">
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                      <td className="px-5 py-3 text-xs font-bold text-[#0A2453]">
                        {log.action}
                      </td>
                      <td className="px-5 py-3 text-xs">
                        <div className="font-semibold text-[#334155]">
                          {log.actorEmail}
                        </div>
                        <div className="text-[11px] text-[#6E84A3]">
                          {log.actorRole}
                        </div>
                      </td>
                      <td className="px-5 py-3 text-xs text-[#526582]">
                        {log.targetType}
                      </td>
                      <td className="px-5 py-3">
                        <StatusBadge value={log.outcome} />
                      </td>
                      <td className="max-w-[260px] px-5 py-3 font-mono text-[11px] text-[#6E84A3]">
                        {log.metadata ? (
                          <button
                            type="button"
                            onClick={() => setSelectedLog(log)}
                            className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-[#DCE8F8] bg-[#F8FBFF] px-2.5 py-1 text-[11px] font-sans font-semibold text-[#1565D8] hover:border-[#1565D8] hover:bg-[#EEF5FF] cursor-pointer"
                          >
                            <Eye size={12} />
                            View Details
                          </button>
                        ) : (
                          "—"
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#071E46]/55 p-4 backdrop-blur-xs">
          <div className="flex max-h-[85vh] w-full max-w-[600px] flex-col overflow-hidden rounded-3xl border border-[#DCE8F8] bg-white shadow-2xl">
            <div className="flex items-start justify-between border-b border-[#E6EFFA] px-6 py-4">
              <div>
                <h3 className="text-base font-extrabold text-[#0A2453]">
                  {selectedLog.action}
                </h3>
                <p className="text-xs text-[#6E84A3]">
                  {new Date(selectedLog.createdAt).toLocaleString()} ·{" "}
                  {selectedLog.actorEmail} ({selectedLog.actorRole})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                aria-label="Close audit detail"
                className="rounded-lg p-1 text-[#6E84A3] hover:bg-[#F8FBFF] cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <div className="flex-1 space-y-3 overflow-y-auto px-6 py-5 text-xs">
              <div className="grid grid-cols-2 gap-3 rounded-2xl border border-[#DCE8F8] bg-[#F8FBFF] p-3.5">
                <div>
                  <span className="block text-[10px] font-bold uppercase text-[#6E84A3]">
                    Outcome
                  </span>
                  <div className="mt-0.5">
                    <StatusBadge value={selectedLog.outcome} />
                  </div>
                </div>
                <div>
                  <span className="block text-[10px] font-bold uppercase text-[#6E84A3]">
                    Target
                  </span>
                  <span className="mt-0.5 block font-mono text-[#0A2453]">
                    {selectedLog.targetType}
                    {selectedLog.targetId ? ` (${selectedLog.targetId})` : ""}
                  </span>
                </div>
                {selectedLog.ipAddress && (
                  <div className="col-span-2">
                    <span className="block text-[10px] font-bold uppercase text-[#6E84A3]">
                      IP Address
                    </span>
                    <span className="font-mono text-[#0A2453]">
                      {selectedLog.ipAddress}
                    </span>
                  </div>
                )}
              </div>
              <div>
                <span className="mb-1.5 block text-[11px] font-bold uppercase text-[#6E84A3]">
                  Event Metadata
                </span>
                <pre className="overflow-x-auto rounded-2xl border border-[#DCE8F8] bg-[#071E46] p-4 font-mono text-[11px] leading-relaxed text-sky-100">
                  {JSON.stringify(selectedLog.metadata, null, 2)}
                </pre>
              </div>
            </div>
            <div className="flex justify-end border-t border-[#E6EFFA] px-6 py-3.5">
              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                className="rounded-full border border-[#DCE8F8] px-5 py-1.5 text-xs font-bold text-[#0A2453] hover:bg-[#F8FBFF] cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
