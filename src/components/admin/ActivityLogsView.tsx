import { formatDateTime } from "@/lib/utils";
import { ROLE_LABELS } from "@/lib/constants";
import type { ActivityLog } from "@/types/database";

export function ActivityLogsView({ logs }: { logs: ActivityLog[] }) {
  return (
    <div className="rounded-2xl border border-emerald-900/10 bg-white shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
        <div>
          <h2 className="font-display text-lg font-bold text-[#063723]">
            Immutable Activity Log
          </h2>
          <p className="text-xs text-slate-500">
            Audit entries cannot be edited or deleted by any administrator role.
          </p>
        </div>
        <span className="rounded-full bg-[#eaf5ef] px-3 py-1 text-xs font-bold text-[#0b4f32]">
          {logs.length} Events
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="bg-[#f4f7f5] text-xs font-bold uppercase tracking-wider text-slate-600 border-b border-slate-200">
            <tr>
              <th className="px-4 py-3">Date &amp; Time</th>
              <th className="px-4 py-3">Administrator</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Branch</th>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Student / Target</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {logs.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                  No logged administrative actions yet.
                </td>
              </tr>
            ) : (
              logs.map((log) => (
                <tr key={log.id} className="hover:bg-[#f8faf8]">
                  <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">
                    {formatDateTime(log.created_at)}
                  </td>
                  <td className="px-4 py-3 font-semibold text-[#063723]">
                    {log.actor_name}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    {ROLE_LABELS[log.actor_role]}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    {log.branch?.short_name ?? "Global"}
                  </td>
                  <td className="px-4 py-3 font-medium text-[#0b4f32]">
                    {log.action}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    {log.student_name ?? log.entity_type}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
