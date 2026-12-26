import React, { useState } from 'react';
import { AlertTriangle, CheckCircle, Clock, ShieldAlert, Check, FileCheck, X } from 'lucide-react';
import { Defect, DefectSeverity } from '../types';

interface DefectsViewProps {
  defects: Defect[];
  onResolveDefect: (id: string, notes: string) => void;
}

export const DefectsView: React.FC<DefectsViewProps> = ({ defects, onResolveDefect }) => {
  const [severityFilter, setSeverityFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedDefect, setSelectedDefect] = useState<Defect | null>(null);
  const [rectificationNote, setRectificationNote] = useState('');

  const filtered = defects.filter((d) => {
    const matchSev = severityFilter === 'all' || d.severity === severityFilter;
    const matchStat = statusFilter === 'all' || d.status === statusFilter;
    return matchSev && matchStat;
  });

  const handleOpenResolve = (d: Defect) => {
    setSelectedDefect(d);
    setRectificationNote('');
  };

  const handleConfirmResolve = () => {
    if (!selectedDefect) return;
    onResolveDefect(selectedDefect.id, rectificationNote || 'Rectified and verified on site.');
    setSelectedDefect(null);
  };

  return (
    <div className="space-y-5 pb-8">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Corrective & Preventive Action (CAPA)
        </h1>
        <p className="text-xs text-slate-500">
          Track checklist failures, critical discard criteria, and verify site remediation
        </p>
      </div>

      {/* Filter Row */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-700"
          >
            <option value="all">All Severities</option>
            <option value="critical">Critical (Immediate Quarantine)</option>
            <option value="major">Major Non-Conformance</option>
            <option value="minor">Minor Observation</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-700"
          >
            <option value="all">All Statuses</option>
            <option value="open">Open / Unrectified</option>
            <option value="in_progress">In Progress</option>
            <option value="verified_closed">Verified & Closed</option>
          </select>
        </div>

        <span className="text-xs text-slate-500">
          Showing <strong className="text-slate-900">{filtered.length}</strong> findings
        </span>
      </div>

      {/* Defects List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-2xl border border-slate-200 text-slate-400">
            No defect findings match the selected filters.
          </div>
        ) : (
          filtered.map((d) => {
            const isCritical = d.severity === 'critical';
            const isMajor = d.severity === 'major';
            const isClosed = d.status === 'verified_closed';

            return (
              <div
                key={d.id}
                className={`p-4 sm:p-5 rounded-2xl border bg-white shadow-xs space-y-3 transition ${
                  isClosed ? 'opacity-70 border-slate-200' : isCritical ? 'border-red-300' : 'border-slate-200'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                        isCritical
                          ? 'bg-red-100 text-red-800 border border-red-200'
                          : isMajor
                          ? 'bg-rose-100 text-rose-800 border border-rose-200'
                          : 'bg-amber-100 text-amber-800 border border-amber-200'
                      }`}
                    >
                      {d.severity} Non-Conformance
                    </span>
                    <span className="font-mono text-xs font-bold text-indigo-700">{d.assetTag}</span>
                    <span className="text-xs text-slate-500 hidden sm:inline">• {d.equipmentName}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400">
                      Reported: {d.reportedDate} • Due: <strong className="text-slate-700">{d.targetClosureDate}</strong>
                    </span>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                        isClosed ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {isClosed ? 'Verified Closed' : 'Open Action'}
                    </span>
                  </div>
                </div>

                <div className="space-y-1">
                  <h3 className="font-bold text-sm text-slate-900">{d.checkLabel}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                    {d.description}
                  </p>
                  {d.closureEvidence && (
                    <p className="text-xs text-emerald-800 bg-emerald-50 p-2 rounded-lg border border-emerald-200 font-medium">
                      ✓ Rectification Proof: {d.closureEvidence}
                    </p>
                  )}
                </div>

                {!isClosed && (
                  <div className="flex justify-end pt-1">
                    <button
                      onClick={() => handleOpenResolve(d)}
                      className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 transition shadow-xs"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Submit Rectification & Close</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Resolve Modal */}
      {selectedDefect && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-2 sm:p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full max-h-[calc(100dvh-1rem)] sm:max-h-[calc(100dvh-2rem)] flex flex-col overflow-hidden shadow-2xl border border-slate-200">
            <div className="shrink-0 flex items-start justify-between gap-2 px-5 py-4 border-b border-slate-200">
              <div className="min-w-0">
                <h3 className="font-bold text-base text-slate-900">
                  Verify Defect Rectification
                </h3>
                <p className="text-xs text-slate-500 mt-0.5 truncate">
                  {selectedDefect.checkLabel} on <span className="font-mono text-indigo-700 font-bold">{selectedDefect.assetTag}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDefect(null)}
                title="Close modal"
                className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto p-5">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Rectification Notes & Verification Evidence *
              </label>
              <textarea
                rows={3}
                value={rectificationNote}
                onChange={(e) => setRectificationNote(e.target.value)}
                placeholder="e.g., Damaged wire rope replaced with new certified Bridon spool SN-8812. Tested under full load."
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="shrink-0 flex justify-end gap-2 px-5 py-3.5 bg-slate-50 border-t border-slate-200">
              <button
                onClick={() => setSelectedDefect(null)}
                className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-200/70 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmResolve}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg shadow-xs cursor-pointer"
              >
                Confirm & Mark Closed
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
