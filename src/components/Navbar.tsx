import React from 'react';
import { 
  ShieldCheck, 
  QrCode, 
  BarChart3, 
  Layers, 
  FileText, 
  AlertTriangle, 
  UserCheck, 
  Plus
} from 'lucide-react';
import { UserRole } from '../types';

interface NavbarProps {
  activeTab: 'dashboard' | 'inventory' | 'certificates' | 'defects';
  onSelectTab: (tab: 'dashboard' | 'inventory' | 'certificates' | 'defects') => void;
  currentRole: UserRole;
  onSelectRole: (role: UserRole) => void;
  onOpenScanner: () => void;
  onOpenAddEquipment: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onSelectTab,
  currentRole,
  onSelectRole,
  onOpenScanner,
  onOpenAddEquipment,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Top Tier: Logo, Role Switcher, Quick Barcode Scanner Trigger */}
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Logo & Platform Name */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-xs">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-slate-900 text-base sm:text-lg tracking-tight">
                  EquipTrack
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-mono font-bold border border-slate-200 uppercase">
                  TISMP • ISO 17020
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden sm:block">
                Inventory Management, Barcode Auditing & Inspection Certifications
              </p>
            </div>
          </div>

          {/* Right Action Cluster */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Role Switcher */}
            <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200">
              <UserCheck className="w-3.5 h-3.5 text-slate-500 ml-1 hidden sm:block" />
              <select
                value={currentRole}
                onChange={(e) => onSelectRole(e.target.value as UserRole)}
                className="bg-transparent text-xs font-semibold text-slate-700 py-1 px-1.5 focus:outline-hidden cursor-pointer"
              >
                <option value="engineer">Role: Field Engineer</option>
                <option value="qa_reviewer">Role: QA Reviewer</option>
                <option value="admin">Role: Operations Admin</option>
                <option value="client">Role: Client Representative</option>
              </select>
            </div>

            {/* Quick Barcode Scan Button */}
            <button
              onClick={onOpenScanner}
              className="px-3 sm:px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 transition shadow-xs shrink-0"
              title="Open Barcode & QR Scanner"
            >
              <QrCode className="w-4 h-4 text-indigo-400" />
              <span className="hidden sm:inline">Scan Barcode</span>
            </button>

            {/* Quick Add Equipment */}
            <button
              onClick={onOpenAddEquipment}
              className="px-3 sm:px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 transition shadow-xs shrink-0"
              title="Register New Equipment"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">New Asset</span>
            </button>
          </div>
        </div>

        {/* Lower Tier: Navigation Tabs */}
        <nav className="flex space-x-1 sm:space-x-4 overflow-x-auto py-1 border-t border-slate-100 no-scrollbar">
          {[
            { id: 'dashboard', label: 'Analytics Dashboard', icon: BarChart3 },
            { id: 'inventory', label: 'Equipment Inventory', icon: Layers },
            { id: 'certificates', label: 'Statutory Certificates', icon: FileText },
            { id: 'defects', label: 'CAPA & Defect Tracking', icon: AlertTriangle },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onSelectTab(tab.id as any)}
                className={`py-2 px-3 text-xs sm:text-sm font-semibold rounded-lg flex items-center gap-2 transition shrink-0 ${
                  isActive
                    ? 'text-indigo-600 bg-indigo-50/70 border-b-2 border-indigo-600'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
