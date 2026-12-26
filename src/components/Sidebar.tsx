import React from 'react';
import {
  ShieldCheck,
  QrCode,
  BarChart3,
  Layers,
  FileText,
  AlertTriangle,
  UserCheck,
  Plus,
  PanelLeftClose,
  PanelLeftOpen,
  X,
  Menu,
} from 'lucide-react';
import { UserRole } from '../types';

export type NavTab = 'dashboard' | 'inventory' | 'certificates' | 'defects';

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  currentRole: UserRole;
  onSelectRole: (role: UserRole) => void;
  onOpenScanner: () => void;
  onOpenAddEquipment: () => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
  onOpenMobile: () => void;
  counts: {
    equipment: number;
    certificates: number;
    openDefects: number;
  };
}

const NAV_ITEMS: {
  id: NavTab;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'dashboard', label: 'Analytics Dashboard', shortLabel: 'Dashboard', icon: BarChart3 },
  { id: 'inventory', label: 'Equipment Inventory', shortLabel: 'Inventory', icon: Layers },
  { id: 'certificates', label: 'Statutory Certificates', shortLabel: 'Certificates', icon: FileText },
  { id: 'defects', label: 'CAPA & Defect Tracking', shortLabel: 'CAPA & Defects', icon: AlertTriangle },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  currentRole,
  onSelectRole,
  onOpenScanner,
  onOpenAddEquipment,
  isCollapsed,
  onToggleCollapse,
  isMobileOpen,
  onCloseMobile,
  onOpenMobile,
  counts,
}) => {
  const activeItem = NAV_ITEMS.find((item) => item.id === activeTab) || NAV_ITEMS[0];

  const getBadgeCount = (id: NavTab): number | null => {
    if (id === 'inventory') return counts.equipment;
    if (id === 'certificates') return counts.certificates;
    if (id === 'defects') return counts.openDefects;
    return null;
  };

  const renderSidebarContent = (collapsed: boolean, isMobile: boolean) => (
    <div className="flex flex-col h-full bg-slate-900 text-slate-200 select-none">
      {/* Brand Header */}
      <div
        className={`h-16 shrink-0 flex items-center border-b border-slate-800 ${
          collapsed && !isMobile ? 'justify-center px-2' : 'justify-between px-4'
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-sm shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          {(!collapsed || isMobile) && (
            <div className="min-w-0">
              <div className="font-black text-white text-base tracking-tight leading-tight truncate">
                EquipTrack
              </div>
              <div className="text-[10px] text-slate-400 font-mono uppercase tracking-wider truncate">
                TISMP • ISO 17020
              </div>
            </div>
          )}
        </div>

        {isMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Quick Actions */}
      <div className={`shrink-0 p-3 border-b border-slate-800/80 space-y-2 ${collapsed && !isMobile ? 'px-2' : ''}`}>
        <button
          type="button"
          onClick={() => {
            onOpenAddEquipment();
            if (isMobile) onCloseMobile();
          }}
          title="Register New Equipment"
          className={`w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-2 transition shadow-sm cursor-pointer ${
            collapsed && !isMobile ? 'px-0' : 'px-3'
          }`}
        >
          <Plus className="w-4 h-4 shrink-0" />
          {(!collapsed || isMobile) && <span>New Asset</span>}
        </button>

        <button
          type="button"
          onClick={() => {
            onOpenScanner();
            if (isMobile) onCloseMobile();
          }}
          title="Open Barcode & QR Scanner"
          className={`w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 text-xs font-semibold rounded-xl flex items-center justify-center gap-2 transition cursor-pointer ${
            collapsed && !isMobile ? 'px-0' : 'px-3'
          }`}
        >
          <QrCode className="w-4 h-4 text-indigo-400 shrink-0" />
          {(!collapsed || isMobile) && <span>Scan Barcode</span>}
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 min-h-0 overflow-y-auto p-3 space-y-1">
        {(!collapsed || isMobile) && (
          <div className="px-2.5 pb-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-500">
            Navigation
          </div>
        )}
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          const badge = getBadgeCount(item.id);
          const isDefectAlert = item.id === 'defects' && badge !== null && badge > 0;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectTab(item.id);
                if (isMobile) onCloseMobile();
              }}
              title={collapsed && !isMobile ? item.label : undefined}
              className={`relative w-full flex items-center rounded-xl transition cursor-pointer group ${
                collapsed && !isMobile
                  ? 'justify-center p-2.5'
                  : 'justify-between px-3 py-2.5'
              } ${
                isActive
                  ? 'bg-indigo-600/20 text-white border border-indigo-500/40 shadow-xs'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/80 border border-transparent'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-indigo-400' : 'text-slate-400 group-hover:text-slate-200'
                  }`}
                />
                {(!collapsed || isMobile) && (
                  <span className="text-xs font-semibold truncate">{item.label}</span>
                )}
              </div>

              {(!collapsed || isMobile) && badge !== null && (
                <span
                  className={`ml-2 px-1.5 py-0.5 text-[10px] font-mono font-bold rounded-md shrink-0 ${
                    isDefectAlert
                      ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                      : isActive
                      ? 'bg-indigo-500/30 text-indigo-200'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {badge}
                </span>
              )}

              {collapsed && !isMobile && isDefectAlert && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Controls: Role Switcher + Collapse Toggle */}
      <div className="shrink-0 p-3 border-t border-slate-800 space-y-2">
        {!collapsed || isMobile ? (
          <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-2.5 space-y-1">
            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <UserCheck className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
              <span>Active Role</span>
            </div>
            <select
              value={currentRole}
              onChange={(e) => onSelectRole(e.target.value as UserRole)}
              className="w-full bg-slate-900 border border-slate-700 text-slate-100 text-xs font-medium rounded-lg px-2.5 py-1.5 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 cursor-pointer"
            >
              <option value="engineer">Field Engineer</option>
              <option value="qa_reviewer">QA Reviewer</option>
              <option value="admin">Operations Admin</option>
              <option value="client">Client Representative</option>
            </select>
          </div>
        ) : (
          <button
            type="button"
            onClick={onToggleCollapse}
            title={`Active Role: ${currentRole.replace('_', ' ')} (Click to expand)`}
            className="w-full flex items-center justify-center p-2.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition cursor-pointer"
          >
            <UserCheck className="w-4 h-4 text-indigo-400" />
          </button>
        )}

        {!isMobile && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className={`w-full flex items-center text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl py-2 transition cursor-pointer ${
              collapsed ? 'justify-center px-0' : 'justify-between px-3'
            }`}
          >
            {!collapsed && <span>Collapse Sidebar</span>}
            {collapsed ? (
              <PanelLeftOpen className="w-4 h-4 shrink-0" />
            ) : (
              <PanelLeftClose className="w-4 h-4 shrink-0" />
            )}
          </button>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile / Tablet Top Header Bar */}
      <header className="lg:hidden sticky top-0 z-30 h-14 bg-white border-b border-slate-200 px-3 sm:px-4 flex items-center justify-between gap-2 shadow-xs print:hidden">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onOpenMobile}
            aria-label="Open navigation menu"
            className="p-2 text-slate-700 hover:bg-slate-100 rounded-lg transition cursor-pointer shrink-0"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="font-black text-slate-900 text-sm leading-tight truncate">
                EquipTrack
              </div>
              <div className="text-[11px] text-slate-500 font-medium truncate">
                {activeItem.shortLabel}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onOpenScanner}
            title="Scan Barcode"
            aria-label="Scan Barcode"
            className="p-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg transition cursor-pointer"
          >
            <QrCode className="w-4 h-4 text-indigo-400" />
          </button>
          <button
            type="button"
            onClick={onOpenAddEquipment}
            title="New Asset"
            aria-label="New Asset"
            className="p-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Mobile Slide-Over Drawer */}
      {isMobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex print:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] h-full shadow-2xl z-10">
            {renderSidebarContent(false, true)}
          </aside>
        </div>
      )}

      {/* Desktop Fixed-Height Sticky Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 h-screen sticky top-0 border-r border-slate-800 transition-all duration-200 print:hidden ${
          isCollapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        {renderSidebarContent(isCollapsed, false)}
      </aside>
    </>
  );
};
