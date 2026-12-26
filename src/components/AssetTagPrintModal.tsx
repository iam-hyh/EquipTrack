import React from 'react';
import { X, Printer, QrCode } from 'lucide-react';
import { Equipment } from '../types';
import { BarcodeVisual, QRCodeVisual } from './BarcodeVisual';
import { formatCategory } from '../utils/barcode';

interface AssetTagPrintModalProps {
  isOpen: boolean;
  onClose: () => void;
  equipment: Equipment | null;
}

export const AssetTagPrintModal: React.FC<AssetTagPrintModalProps> = ({
  isOpen,
  onClose,
  equipment,
}) => {
  if (!isOpen || !equipment) return null;

  const isFit = equipment.status === 'fit_for_use';
  const isQuarantined = equipment.status === 'quarantined' || equipment.status === 'rejected';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 p-2 sm:p-4 backdrop-blur-xs print:p-0 print:bg-white print:static print:block">
      <div className="relative w-full max-w-lg max-h-[calc(100dvh-1rem)] sm:max-h-[calc(100dvh-2rem)] flex flex-col bg-white rounded-2xl shadow-2xl border border-slate-300 overflow-hidden print:max-h-none print:overflow-visible print:border-none print:shadow-none print:rounded-none">
        {/* Controls (hidden when printing) */}
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-4 sm:px-5 py-3 bg-slate-900 text-white print:hidden">
          <div className="flex items-center gap-2 min-w-0">
            <QrCode className="w-5 h-5 text-indigo-400 shrink-0" />
            <span className="font-semibold text-sm truncate">Industrial Asset Barcode Tag</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => window.print()}
              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 transition cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print Sticker Label</span>
            </button>
            <button
              onClick={onClose}
              title="Close label preview"
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 transition border border-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
              <span>Close</span>
            </button>
          </div>
        </div>

        {/* Physical Label Template */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 flex flex-col items-center justify-start sm:justify-center bg-slate-100 print:overflow-visible print:bg-white print:p-0">
          <div
            className={`w-full max-w-sm bg-white rounded-xl border-4 p-5 shadow-md print:shadow-none space-y-4 ${
              isQuarantined
                ? 'border-red-600'
                : isFit
                ? 'border-emerald-600'
                : 'border-amber-500'
            }`}
          >
            {/* Status Header Bar */}
            <div
              className={`py-1.5 px-3 rounded text-center text-xs font-black uppercase tracking-widest text-white ${
                isQuarantined
                  ? 'bg-red-600'
                  : isFit
                  ? 'bg-emerald-600'
                  : 'bg-amber-500 text-slate-900'
              }`}
            >
              {isQuarantined ? '⚠ QUARANTINED — DO NOT OPERATE ⚠' : isFit ? '✓ CERTIFIED SAFE FOR USE' : 'PERIODIC INSPECTION DUE'}
            </div>

            {/* Equipment Name & Serial */}
            <div className="text-center space-y-0.5">
              <h3 className="font-bold text-sm text-slate-900 leading-tight">
                {equipment.name}
              </h3>
              <p className="text-[11px] text-slate-500">
                {formatCategory(equipment.category)} • SN: <span className="font-mono">{equipment.serialNumber}</span>
              </p>
            </div>

            {/* Barcode Strip */}
            <div className="flex justify-center bg-slate-50 py-2 rounded-lg border border-slate-200">
              <BarcodeVisual value={equipment.assetTag} width="medium" showText={true} />
            </div>

            {/* Rating and QR Verification */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-200">
              <div className="space-y-1 text-xs">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Rated Capacity</span>
                  <span className="font-black text-slate-900 text-sm">
                    {equipment.capacityValue} {equipment.capacityUnit} {equipment.capacityType}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Inspected Date</span>
                  <span className="font-medium text-slate-800">
                    {equipment.lastInspectionDate || 'New Entry'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Next Due Date</span>
                  <span className="font-bold text-emerald-700">
                    {equipment.nextDueDate || 'Pending Test'}
                  </span>
                </div>
              </div>

              <div className="text-center space-y-1">
                <QRCodeVisual value={`TAG:${equipment.assetTag}|CERT:${equipment.currentCertificateNo || 'NONE'}`} size={76} />
                <span className="text-[9px] font-mono text-slate-400 block">SCAN TO AUDIT</span>
              </div>
            </div>

            <div className="text-center text-[9px] text-slate-400 font-mono pt-1">
              Third-Party Inspection Platform • Certificate #{equipment.currentCertificateNo || 'PENDING'}
            </div>
          </div>

        </div>

        {/* Pinned Bottom Close Footer */}
        <div className="shrink-0 px-4 sm:px-5 py-3 bg-white border-t border-slate-200 flex justify-end print:hidden">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 text-xs font-semibold rounded-xl transition shadow-xs flex items-center gap-1.5 cursor-pointer"
          >
            <X className="w-4 h-4" />
            <span>Close Tag Preview</span>
          </button>
        </div>
      </div>
    </div>
  );
};
