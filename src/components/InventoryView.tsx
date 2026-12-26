import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Filter, 
  Plus, 
  QrCode, 
  Wrench, 
  Eye, 
  FileText, 
  Printer, 
  MoreVertical, 
  Trash2, 
  Edit3, 
  ShieldCheck, 
  AlertTriangle 
} from 'lucide-react';
import { Equipment, EquipmentCategory, EquipmentStatus, Inspection } from '../types';
import { formatCategory, getStatusBadge } from '../utils/barcode';
import { BarcodeVisual } from './BarcodeVisual';

interface InventoryViewProps {
  equipment: Equipment[];
  inspections: Inspection[];
  onOpenScanner: () => void;
  onOpenAddEquipment: () => void;
  onStartInspection: (eq: Equipment) => void;
  onEditEquipment: (eq: Equipment) => void;
  onDeleteEquipment: (id: string) => void;
  onPrintLabel: (eq: Equipment) => void;
  onViewCertificateForAsset: (assetId: string) => void;
}

export const InventoryView: React.FC<InventoryViewProps> = ({
  equipment,
  inspections,
  onOpenScanner,
  onOpenAddEquipment,
  onStartInspection,
  onEditEquipment,
  onDeleteEquipment,
  onPrintLabel,
  onViewCertificateForAsset,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filteredEquipment = useMemo(() => {
    return equipment.filter((eq) => {
      const matchesSearch =
        searchTerm === '' ||
        eq.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        eq.assetTag.toLowerCase().includes(searchTerm.toLowerCase()) ||
        eq.serialNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        eq.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        eq.siteLocation.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesCat = categoryFilter === 'all' || eq.category === categoryFilter;
      const matchesStatus = statusFilter === 'all' || eq.status === statusFilter;

      return matchesSearch && matchesCat && matchesStatus;
    });
  }, [equipment, searchTerm, categoryFilter, statusFilter]);

  return (
    <div className="space-y-5 pb-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Equipment Registry & Inventory
          </h1>
          <p className="text-xs text-slate-500">
            Physical asset tracking, barcode tags, SWL ratings, and statutory inspection status
          </p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={onOpenScanner}
            className="flex-1 sm:flex-none px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition"
          >
            <QrCode className="w-4 h-4 text-indigo-400" />
            <span>Scan Tag</span>
          </button>
          <button
            onClick={onOpenAddEquipment}
            className="flex-1 sm:flex-none px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Add Equipment</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by equipment name, barcode tag, serial #, client or location..."
              className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Category Filter */}
          <div className="flex items-center gap-2">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-700 focus:bg-white"
            >
              <option value="all">All Categories</option>
              <option value="lifting_equipment">Lifting Equipment</option>
              <option value="lifting_accessory">Lifting Accessories</option>
              <option value="scaffolding">Scaffolding & Works</option>
              <option value="heavy_machinery">Mobile Machinery</option>
            </select>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-700 focus:bg-white"
            >
              <option value="all">All Statuses</option>
              <option value="fit_for_use">Certified (Fit for Use)</option>
              <option value="under_inspection">Under Inspection</option>
              <option value="quarantined">Quarantined / Rejected</option>
            </select>
          </div>
        </div>

        {/* Active counter & Category pills */}
        <div className="flex items-center justify-between text-xs text-slate-500 pt-1 border-t border-slate-100">
          <span>
            Showing <strong className="text-slate-800">{filteredEquipment.length}</strong> of {equipment.length} equipment items
          </span>
          {(searchTerm || categoryFilter !== 'all' || statusFilter !== 'all') && (
            <button
              onClick={() => {
                setSearchTerm('');
                setCategoryFilter('all');
                setStatusFilter('all');
              }}
              className="text-indigo-600 hover:text-indigo-800 font-medium"
            >
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* Equipment Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200 uppercase tracking-wider text-[11px]">
              <tr>
                <th className="px-4 py-3">Asset Tag & Barcode</th>
                <th className="px-4 py-3">Equipment Particulars</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">SWL / Rating</th>
                <th className="px-4 py-3">Client & Site Location</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Next Due Date</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredEquipment.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-slate-400">
                    No equipment matched the specified search criteria.
                  </td>
                </tr>
              ) : (
                filteredEquipment.map((eq) => {
                  const badge = getStatusBadge(eq.status);
                  const isCertActive = Boolean(eq.currentCertificateNo);

                  return (
                    <tr key={eq.id} className="hover:bg-slate-50/70 transition">
                      {/* Asset Tag & Visual Barcode */}
                      <td className="px-4 py-3">
                        <div className="space-y-1">
                          <span className="font-mono text-xs font-bold text-indigo-900 block">
                            {eq.assetTag}
                          </span>
                          <BarcodeVisual value={eq.assetTag} width="compact" showText={false} />
                        </div>
                      </td>

                      {/* Equipment Name, Make, Serial */}
                      <td className="px-4 py-3">
                        <div className="space-y-0.5">
                          <span className="font-bold text-slate-900 text-sm block">
                            {eq.name}
                          </span>
                          <span className="text-slate-500 text-[11px] block">
                            {eq.make} {eq.model} • SN: <span className="font-mono">{eq.serialNumber}</span>
                          </span>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="px-4 py-3 font-medium text-slate-700">
                        {formatCategory(eq.category)}
                      </td>

                      {/* SWL Rating */}
                      <td className="px-4 py-3">
                        <span className="font-bold text-slate-900 font-mono">
                          {eq.capacityValue} {eq.capacityUnit}
                        </span>
                        <span className="text-[10px] text-slate-400 block uppercase">
                          {eq.capacityType}
                        </span>
                      </td>

                      {/* Client & Site */}
                      <td className="px-4 py-3">
                        <span className="font-medium text-slate-800 block truncate max-w-[150px]">
                          {eq.clientName}
                        </span>
                        <span className="text-slate-400 text-[11px] block truncate max-w-[150px]">
                          {eq.siteLocation}
                        </span>
                      </td>

                      {/* Status Badge */}
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border ${badge.bg} ${badge.text} ${badge.border}`}>
                          {badge.label}
                        </span>
                      </td>

                      {/* Next Due Date */}
                      <td className="px-4 py-3">
                        <span className="font-medium text-slate-800 block">
                          {eq.nextDueDate || 'Pending Test'}
                        </span>
                        {eq.lastInspectionDate && (
                          <span className="text-[10px] text-slate-400 block">
                            Last: {eq.lastInspectionDate}
                          </span>
                        )}
                      </td>

                      {/* Action Buttons */}
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Inspect Action */}
                          <button
                            onClick={() => onStartInspection(eq)}
                            title="Perform Inspection Checklist"
                            className="px-2.5 py-1.5 bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white font-semibold rounded-lg text-xs transition flex items-center gap-1 border border-indigo-200 hover:border-indigo-600"
                          >
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>Inspect</span>
                          </button>

                          {/* Print Label */}
                          <button
                            onClick={() => onPrintLabel(eq)}
                            title="Print Barcode Asset Label"
                            className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition"
                          >
                            <Printer className="w-4 h-4" />
                          </button>

                          {/* View Certificate */}
                          {isCertActive && (
                            <button
                              onClick={() => onViewCertificateForAsset(eq.id)}
                              title="View Issued Certificate"
                              className="p-1.5 text-emerald-600 hover:text-emerald-800 hover:bg-emerald-50 rounded-lg transition"
                            >
                              <FileText className="w-4 h-4" />
                            </button>
                          )}

                          {/* Edit */}
                          <button
                            onClick={() => onEditEquipment(eq)}
                            title="Edit Equipment Details"
                            className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>

                          {/* Delete */}
                          <button
                            onClick={() => {
                              if (confirm(`Remove ${eq.name} (${eq.assetTag}) from active inventory?`)) {
                                onDeleteEquipment(eq.id);
                              }
                            }}
                            title="Delete Record"
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
