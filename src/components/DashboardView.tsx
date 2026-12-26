import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  AlertTriangle, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  TrendingUp, 
  QrCode, 
  Wrench, 
  Calendar, 
  ArrowUpRight, 
  Activity, 
  Radio, 
  Eye, 
  Layers
} from 'lucide-react';
import { Equipment, Inspection, Defect, ActivityEvent } from '../types';
import { formatCategory, getStatusBadge } from '../utils/barcode';
import { BarcodeVisual } from './BarcodeVisual';

interface DashboardViewProps {
  equipment: Equipment[];
  inspections: Inspection[];
  defects: Defect[];
  activities: ActivityEvent[];
  onOpenScanner: () => void;
  onOpenAddEquipment: () => void;
  onStartInspection: (eq: Equipment) => void;
  onViewEquipment: (eq: Equipment) => void;
  onViewCertificate: (insp: Inspection) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  equipment,
  inspections,
  defects,
  activities,
  onOpenScanner,
  onOpenAddEquipment,
  onStartInspection,
  onViewEquipment,
  onViewCertificate,
}) => {
  const [liveStreamActive, setLiveStreamActive] = useState(true);
  const [tickerTime, setTickerTime] = useState(new Date().toLocaleTimeString());

  useEffect(() => {
    const timer = setInterval(() => {
      setTickerTime(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Compute Metrics
  const totalAssets = equipment.length;
  const certifiedAssets = equipment.filter((e) => e.status === 'fit_for_use').length;
  const underInspection = equipment.filter((e) => e.status === 'under_inspection').length;
  const quarantinedAssets = equipment.filter((e) => e.status === 'quarantined' || e.status === 'rejected').length;
  
  const complianceRate = totalAssets > 0 ? Math.round((certifiedAssets / totalAssets) * 100) : 100;

  // Expiring in 30 days or overdue
  const now = new Date();
  const thirtyDaysOut = new Date(now.getTime() + 30 * 86400000);

  const overdueOrExpiring = equipment.filter((e) => {
    if (!e.nextDueDate) return false;
    const due = new Date(e.nextDueDate);
    return due <= thirtyDaysOut;
  });

  const openDefects = defects.filter((d) => d.status === 'open' || d.status === 'in_progress');
  const criticalDefects = openDefects.filter((d) => d.severity === 'critical').length;
  const majorDefects = openDefects.filter((d) => d.severity === 'major').length;
  const minorDefects = openDefects.filter((d) => d.severity === 'minor').length;

  // Category breakdown
  const categoryCounts: Record<string, number> = {};
  equipment.forEach((e) => {
    categoryCounts[e.category] = (categoryCounts[e.category] || 0) + 1;
  });

  return (
    <div className="space-y-6 pb-8">
      {/* Top Banner with Real-Time Telemetry Indicator */}
      <div className="bg-slate-900 text-white p-5 sm:p-6 rounded-2xl shadow-sm border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <span className="text-xs font-mono tracking-widest text-emerald-400 uppercase font-bold">
              Real-Time Inspection & Inventory Telemetry
            </span>
            <span className="text-xs text-slate-400 font-mono hidden sm:inline">• {tickerTime}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            Compliance & Equipment Analytics
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 max-w-xl">
            Live overview of statutory conformity, scheduled inspections, barcode tags, and defect remediation.
          </p>
        </div>

        {/* Quick Launch Actions */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            onClick={onOpenScanner}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl flex items-center gap-2 shadow-xs transition"
          >
            <QrCode className="w-4 h-4" />
            <span>Scan Equipment Barcode</span>
          </button>
          <button
            onClick={onOpenAddEquipment}
            className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs rounded-xl flex items-center gap-2 border border-slate-700 transition"
          >
            <Wrench className="w-4 h-4" />
            <span>+ Add Equipment</span>
          </button>
        </div>
      </div>

      {/* 4 Major KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Assets */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-slate-300 transition">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Registered Assets</span>
            <div className="p-2 bg-slate-100 rounded-lg text-slate-700">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-900">{totalAssets}</span>
            <span className="text-xs font-medium text-slate-500">units active</span>
          </div>
          <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-600">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>{certifiedAssets} certified</span>
            <span className="text-slate-300">•</span>
            <span className="w-2 h-2 rounded-full bg-amber-500" />
            <span>{underInspection} pending</span>
          </div>
        </div>

        {/* Compliance Rate */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-slate-300 transition">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Statutory Compliance</span>
            <div className="p-2 bg-emerald-50 rounded-lg text-emerald-600">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-emerald-600">{complianceRate}%</span>
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
              Standard Met
            </span>
          </div>
          <div className="mt-3 w-full bg-slate-100 rounded-full h-2 overflow-hidden">
            <div
              className="bg-emerald-500 h-2 rounded-full transition-all duration-500"
              style={{ width: `${complianceRate}%` }}
            />
          </div>
        </div>

        {/* Expiring / Overdue Attention */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-slate-300 transition">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Due / Expiring (30d)</span>
            <div className="p-2 bg-amber-50 rounded-lg text-amber-600">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-amber-600">{overdueOrExpiring.length}</span>
            <span className="text-xs font-medium text-slate-500">require re-test</span>
          </div>
          <p className="mt-3 text-xs text-slate-500">
            Prompt re-examination prevents site shutdown fines.
          </p>
        </div>

        {/* Open Defects / CAPA */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-slate-300 transition">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Active Defects (CAPA)</span>
            <div className="p-2 bg-rose-50 rounded-lg text-rose-600">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-rose-600">{openDefects.length}</span>
            <span className="text-xs font-medium text-slate-500">open findings</span>
          </div>
          <div className="mt-3 flex items-center gap-2 text-xs font-medium">
            <span className="text-red-700 font-bold">{criticalDefects} Critical</span>
            <span className="text-slate-300">•</span>
            <span className="text-rose-600">{majorDefects} Major</span>
            <span className="text-slate-300">•</span>
            <span className="text-amber-600">{minorDefects} Minor</span>
          </div>
        </div>
      </div>

      {/* Visual Analytics Row: Status Breakdown & Monthly Velocity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Status Distribution Donut Card */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="font-bold text-sm text-slate-900">Equipment Operational Status</h2>
            <span className="text-xs text-slate-400 font-mono">{totalAssets} Units</span>
          </div>

          <div className="flex flex-col items-center justify-center py-2">
            {/* Visual SVG Donut Ring */}
            <div className="relative w-40 h-40">
              <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                {/* Background track */}
                <circle cx="50" cy="50" r="38" fill="none" stroke="#f1f5f9" strokeWidth="12" />
                {/* Certified slice */}
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="12"
                  strokeDasharray={`${(certifiedAssets / totalAssets) * 238.76} 238.76`}
                  strokeDashoffset="0"
                />
                {/* Pending slice */}
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth="12"
                  strokeDasharray={`${(underInspection / totalAssets) * 238.76} 238.76`}
                  strokeDashoffset={`${-((certifiedAssets / totalAssets) * 238.76)}`}
                />
                {/* Quarantined slice */}
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  fill="none"
                  stroke="#ef4444"
                  strokeWidth="12"
                  strokeDasharray={`${(quarantinedAssets / totalAssets) * 238.76} 238.76`}
                  strokeDashoffset={`${-(((certifiedAssets + underInspection) / totalAssets) * 238.76)}`}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-2xl font-black text-slate-900">{certifiedAssets}</span>
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Certified</span>
              </div>
            </div>
          </div>

          {/* Legend */}
          <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-slate-100">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-emerald-500 shrink-0" />
              <span className="text-slate-600">Fit for Use ({certifiedAssets})</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-amber-500 shrink-0" />
              <span className="text-slate-600">In Progress ({underInspection})</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-rose-500 shrink-0" />
              <span className="text-slate-600">Quarantined ({quarantinedAssets})</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-slate-300 shrink-0" />
              <span className="text-slate-600">Decommissioned (0)</span>
            </div>
          </div>
        </div>

        {/* Category Breakdown & Monthly Trend */}
        <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4 flex flex-col justify-between">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="font-bold text-sm text-slate-900">Inventory Distribution by Discipline</h2>
              <p className="text-xs text-slate-400">Total gear categorised by statutory inspection checklist standards</p>
            </div>
            <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-lg">
              ISO 17020 Standard
            </span>
          </div>

          {/* Category Bar Visuals */}
          <div className="space-y-3 py-1">
            {[
              { id: 'lifting_equipment', label: 'Lifting Equipment (Cranes / Hoists)', count: categoryCounts.lifting_equipment || 0, color: 'bg-indigo-600' },
              { id: 'lifting_accessory', label: 'Lifting Accessories (Slings / Shackles)', count: categoryCounts.lifting_accessory || 0, color: 'bg-blue-500' },
              { id: 'scaffolding', label: 'Scaffolding & Access Works', count: categoryCounts.scaffolding || 0, color: 'bg-amber-500' },
              { id: 'heavy_machinery', label: 'Mobile Plant & Earthmovers', count: categoryCounts.heavy_machinery || 0, color: 'bg-emerald-600' },
            ].map((cat) => {
              const pct = totalAssets > 0 ? Math.round((cat.count / totalAssets) * 100) : 0;
              return (
                <div key={cat.id} className="space-y-1">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-slate-700">{cat.label}</span>
                    <span className="text-slate-900 font-bold">{cat.count} units ({pct}%)</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                    <div
                      className={`${cat.color} h-2.5 rounded-full transition-all duration-500`}
                      style={{ width: `${Math.max(pct, 6)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Monthly Throughput Indicator */}
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-indigo-600" />
              <span className="text-slate-700 font-medium">Monthly Inspection Velocity:</span>
            </div>
            <span className="font-bold text-slate-900">
              {inspections.length} Reports Executed • 100% Traceability
            </span>
          </div>
        </div>
      </div>

      {/* Two-Column Lower Grid: Immediate Action Items & Real-time Live Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Expiring / Critical Equipment Quick-Action List */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              <h2 className="font-bold text-sm text-slate-900">Immediate Action Required</h2>
            </div>
            <span className="text-xs font-semibold text-slate-500">
              {overdueOrExpiring.length} Assets
            </span>
          </div>

          <div className="space-y-2.5">
            {overdueOrExpiring.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6">All equipment certifications are fully up-to-date.</p>
            ) : (
              overdueOrExpiring.slice(0, 4).map((eq) => (
                <div
                  key={eq.id}
                  className="p-3 bg-slate-50 hover:bg-slate-100/80 rounded-xl border border-slate-200 flex items-center justify-between gap-3 transition"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-indigo-700">{eq.assetTag}</span>
                      <span className="text-xs font-semibold text-slate-900 truncate max-w-[180px]">{eq.name}</span>
                    </div>
                    <p className="text-[11px] text-slate-500">
                      Due: <strong className="text-amber-700 font-semibold">{eq.nextDueDate}</strong> • {eq.siteLocation}
                    </p>
                  </div>

                  <button
                    onClick={() => onStartInspection(eq)}
                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg shrink-0 flex items-center gap-1 transition shadow-xs"
                  >
                    <span>Inspect</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Real-time Activity Feed */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Radio className="w-4 h-4 text-indigo-600 animate-pulse" />
              <h2 className="font-bold text-sm text-slate-900">Live Field Audit Ledger</h2>
            </div>
            <span className="text-[11px] text-emerald-600 font-medium">Real-Time Sync Active</span>
          </div>

          <div className="space-y-3">
            {activities.slice(0, 4).map((act) => (
              <div key={act.id} className="flex items-start gap-3 text-xs">
                <div className={`p-1.5 rounded-lg shrink-0 mt-0.5 ${act.badgeColor || 'bg-slate-100 text-slate-700'}`}>
                  <Activity className="w-3.5 h-3.5" />
                </div>
                <div className="flex-1 space-y-0.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800">{act.title}</span>
                    <span className="text-[10px] text-slate-400 font-mono">{act.timestamp}</span>
                  </div>
                  <p className="text-slate-600 text-[11px]">{act.detail}</p>
                  <span className="text-[10px] text-slate-400 block">By: {act.user}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
