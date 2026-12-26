import React, { useState, useMemo } from 'react';
import { FileText, Printer, Search, ShieldCheck, Download, CheckCircle2, XCircle } from 'lucide-react';
import { Inspection, Equipment } from '../types';
import { formatCategory } from '../utils/barcode';
import { BarcodeVisual } from './BarcodeVisual';

interface CertificatesListViewProps {
  inspections: Inspection[];
  equipmentList: Equipment[];
  onViewCertificate: (inspection: Inspection) => void;
}

export const CertificatesListView: React.FC<CertificatesListViewProps> = ({
  inspections,
  equipmentList,
  onViewCertificate,
}) => {
  const [search, setSearch] = useState('');
  const [filterResult, setFilterResult] = useState<string>('all');

  const filteredInspections = useMemo(() => {
    return inspections.filter((insp) => {
      const matchSearch =
        search === '' ||
        (insp.certificateNumber && insp.certificateNumber.toLowerCase().includes(search.toLowerCase())) ||
        insp.equipmentName.toLowerCase().includes(search.toLowerCase()) ||
        insp.assetTag.toLowerCase().includes(search.toLowerCase()) ||
        insp.clientName.toLowerCase().includes(search.toLowerCase());

      const matchResult = filterResult === 'all' || insp.overallResult === filterResult;
      return matchSearch && matchResult;
    });
  }, [inspections, search, filterResult]);

  return (
    <div className="space-y-5 pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Statutory Inspection Certificates
          </h1>
          <p className="text-xs text-slate-500">
            Official ISO 17020 compliance certificates and examination reports repository
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search certificate #, asset tag, equipment or contractor..."
            className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white"
          />
        </div>
        <select
          value={filterResult}
          onChange={(e) => setFilterResult(e.target.value)}
          className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-700 w-full sm:w-auto"
        >
          <option value="all">All Outcomes</option>
          <option value="passed">Passed / Fit for Use</option>
          <option value="conditional">Conditional Pass</option>
          <option value="rejected">Rejected / Unfit</option>
        </select>
      </div>

      {/* Certificates Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredInspections.length === 0 ? (
          <div className="col-span-full bg-white p-12 text-center rounded-2xl border border-slate-200 text-slate-400">
            No inspection certificates found matching query.
          </div>
        ) : (
          filteredInspections.map((insp) => {
            const isPass = insp.overallResult === 'passed' || insp.overallResult === 'conditional';
            return (
              <div
                key={insp.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:border-indigo-300 transition space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  {/* Top Bar: Certificate number & Status Pill */}
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div>
                      <span className="text-[10px] font-mono uppercase font-bold text-slate-400 block">
                        Certificate Number
                      </span>
                      <span className="font-mono text-sm font-bold text-indigo-900">
                        {insp.certificateNumber || 'REPORT DRAFT'}
                      </span>
                    </div>

                    <span
                      className={`text-xs px-2.5 py-0.5 font-bold rounded-full border ${
                        insp.overallResult === 'passed'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : insp.overallResult === 'conditional'
                          ? 'bg-amber-50 text-amber-800 border-amber-200'
                          : 'bg-rose-50 text-rose-800 border-rose-200'
                      }`}
                    >
                      {insp.overallResult.toUpperCase()}
                    </span>
                  </div>

                  {/* Equipment Particulars */}
                  <div className="space-y-1">
                    <h3 className="font-bold text-sm text-slate-900 leading-tight">
                      {insp.equipmentName}
                    </h3>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono font-semibold text-slate-700">{insp.assetTag}</span>
                      <span>•</span>
                      <span>{formatCategory(insp.category)}</span>
                    </div>
                  </div>

                  {/* Details Grid */}
                  <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase">Inspection Date</span>
                      <span className="font-medium text-slate-800">
                        {new Date(insp.inspectionDate).toLocaleDateString()}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase">Valid Until</span>
                      <span className="font-bold text-emerald-700">
                        {insp.certificateExpiryDate || 'None'}
                      </span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-slate-400 block text-[10px] uppercase">Contractor / Site</span>
                      <span className="font-medium text-slate-800 truncate block">
                        {insp.clientName} • {insp.siteLocation}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Footer Action Button */}
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] text-slate-500">
                    Inspector: <strong>{insp.inspectorName}</strong>
                  </span>
                  <button
                    onClick={() => onViewCertificate(insp)}
                    className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 transition shadow-xs"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>View & Print</span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
