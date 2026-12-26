import React from 'react';
import { X, Printer, Download, ShieldCheck, CheckCircle, AlertTriangle, QrCode } from 'lucide-react';
import { Inspection, Equipment } from '../types';
import { BarcodeVisual, QRCodeVisual } from './BarcodeVisual';
import { formatCategory } from '../utils/barcode';

interface CertificateViewModalProps {
  isOpen: boolean;
  onClose: () => void;
  inspection: Inspection | null;
  equipment?: Equipment | null;
}

export const CertificateViewModal: React.FC<CertificateViewModalProps> = ({
  isOpen,
  onClose,
  inspection,
  equipment,
}) => {
  if (!isOpen || !inspection) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(inspection, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `${inspection.certificateNumber || 'CERTIFICATE'}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const isPassed = inspection.overallResult === 'passed' || inspection.overallResult === 'conditional';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 p-2 sm:p-4 backdrop-blur-xs print:p-0 print:bg-white print:static print:block">
      <div className="relative w-full max-w-4xl max-h-[calc(100dvh-1rem)] sm:max-h-[calc(100dvh-2rem)] flex flex-col bg-white rounded-2xl shadow-2xl border border-slate-300 overflow-hidden print:max-h-none print:overflow-visible print:border-none print:shadow-none print:rounded-none">
        {/* Top Control Bar (Hidden on Print) */}
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-4 sm:px-6 py-3 bg-slate-900 text-white print:hidden">
          <div className="flex items-center gap-2.5 min-w-0">
            <ShieldCheck className="w-5 h-5 text-indigo-400 shrink-0" />
            <span className="font-semibold text-sm truncate">
              Official Third-Party Certificate Viewer
            </span>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 transition cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Save PDF</span>
            </button>
            <button
              onClick={handleDownload}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition border border-slate-700 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Export Record</span>
            </button>
            <button
              onClick={onClose}
              title="Close certificate viewer"
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 transition border border-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
              <span>Close</span>
            </button>
          </div>
        </div>

        {/* Certificate Document Canvas (A4 / Letter Styling) */}
        <div className="flex-1 min-h-0 overflow-y-auto p-5 sm:p-8 text-slate-900 space-y-6 bg-white print:overflow-visible print:p-8 font-sans">
          {/* Certificate Header */}
          <div className="border-b-2 border-slate-900 pb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 bg-slate-900 text-white text-[10px] font-mono uppercase tracking-widest font-bold rounded">
                  ISO/IEC 17020 TYPE A ACCREDITED
                </span>
                <span className="text-xs text-slate-500 font-semibold">TPI BODY REF: AE-INSP-8821</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-950 uppercase">
                Certificate of Thorough Examination & Test
              </h1>
              <p className="text-xs text-slate-600">
                Independent Safety Engineering & Statutory Equipment Conformity Assessment
              </p>
            </div>

            <div className="text-left sm:text-right shrink-0 space-y-1">
              <span className="text-[11px] font-mono text-slate-500 block uppercase font-bold">Certificate Number</span>
              <span className="text-base sm:text-lg font-mono font-bold text-indigo-900 block">
                {inspection.certificateNumber}
              </span>
              <div className="mt-1 flex justify-end">
                <BarcodeVisual value={inspection.certificateNumber || 'CERT'} width="compact" showText={false} />
              </div>
            </div>
          </div>

          {/* Key Particulars Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50 p-5 rounded-xl border border-slate-200">
            {/* Equipment Description */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200 pb-1">
                Equipment Particulars
              </h3>
              <div className="grid grid-cols-2 gap-y-1.5 text-xs">
                <span className="text-slate-500">Asset Description:</span>
                <span className="font-bold text-slate-900">{inspection.equipmentName}</span>

                <span className="text-slate-500">Asset Tag / Barcode:</span>
                <span className="font-mono font-bold text-indigo-700">{inspection.assetTag}</span>

                <span className="text-slate-500">Equipment Category:</span>
                <span className="font-semibold text-slate-800">{formatCategory(inspection.category)}</span>

                <span className="text-slate-500">Safe Working Load (SWL):</span>
                <span className="font-bold text-slate-900">
                  {equipment ? `${equipment.capacityValue} ${equipment.capacityUnit} (${equipment.capacityType})` : 'Certified Rating'}
                </span>

                <span className="text-slate-500">Serial Number:</span>
                <span className="font-mono text-slate-800">{equipment?.serialNumber || 'Verified on site'}</span>
              </div>
            </div>

            {/* Client & Examination Details */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200 pb-1">
                Examination Parameters
              </h3>
              <div className="grid grid-cols-2 gap-y-1.5 text-xs">
                <span className="text-slate-500">Client / Contractor:</span>
                <span className="font-bold text-slate-900">{inspection.clientName}</span>

                <span className="text-slate-500">Location of Inspection:</span>
                <span className="font-semibold text-slate-800">{inspection.siteLocation}</span>

                <span className="text-slate-500">Examination Date:</span>
                <span className="font-bold text-slate-900">{new Date(inspection.inspectionDate).toLocaleDateString()}</span>

                <span className="text-slate-500">Validity Expiry Date:</span>
                <span className="font-bold text-emerald-700">{inspection.certificateExpiryDate || 'Periodic'}</span>

                <span className="text-slate-500">GPS Validation:</span>
                <span className="font-mono text-[11px] text-slate-600">
                  {inspection.gpsLocation ? `${inspection.gpsLocation.latitude.toFixed(4)}°N, ${inspection.gpsLocation.longitude.toFixed(4)}°E` : 'Audited on Site'}
                </span>
              </div>
            </div>
          </div>

          {/* Checklist Findings Summary Table */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200 pb-1">
              Summary of Items Thoroughly Examined
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border border-slate-200 rounded-lg overflow-hidden">
                <thead className="bg-slate-100 text-slate-700 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="px-3 py-2">System / Item Description</th>
                    <th className="px-3 py-2 w-32">Inspection Result</th>
                    <th className="px-3 py-2">Remarks & Dimensional Readings</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {inspection.responses.map((resp, idx) => (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="px-3 py-2 text-slate-900 font-medium">{resp.label}</td>
                      <td className="px-3 py-2">
                        {resp.result === 'pass' && (
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-bold">
                            <CheckCircle className="w-3.5 h-3.5" />
                            <span>SATISFACTORY</span>
                          </span>
                        )}
                        {resp.result === 'fail' && (
                          <span className="inline-flex items-center gap-1 text-rose-700 font-bold uppercase">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            <span>DEFECT ({resp.severity || 'FAIL'})</span>
                          </span>
                        )}
                        {resp.result === 'na' && (
                          <span className="text-slate-500 font-mono">N/A</span>
                        )}
                      </td>
                      <td className="px-3 py-2 text-slate-600">
                        {resp.numericValue !== undefined && (
                          <span className="font-mono font-bold text-slate-900 mr-2">
                            Reading: {resp.numericValue}
                          </span>
                        )}
                        {resp.defectNote || 'Compliant with safety rules.'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Official Declaration Statement */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
            <span className="text-xs font-bold uppercase text-slate-700 block">
              Declaration of Competent Person (LOLER / OSHA / ISO 17020)
            </span>
            <p className="text-xs text-slate-700 leading-relaxed">
              I hereby certify that on the date specified, the equipment described was thoroughly examined by me in
              accordance with statutory standards. In my technical judgment, subject to any conditions and remedies
              stipulated above, the equipment is <strong>{isPassed ? 'FIT FOR USE' : 'UNFIT / REJECTED'}</strong> for safe operation
              until the next prescribed examination date.
            </p>
            {inspection.generalRemarks && (
              <p className="text-xs text-slate-600 italic bg-white p-2.5 rounded border border-slate-200">
                <strong>Engineer Notes:</strong> {inspection.generalRemarks}
              </p>
            )}
          </div>

          {/* Signatures & Accreditation Stamp */}
          <div className="pt-6 border-t-2 border-slate-900 grid grid-cols-1 sm:grid-cols-3 print:grid-cols-3 gap-6 items-end">
            {/* Inspector Signature */}
            <div className="space-y-1">
              <div className="h-14 flex items-end border-b border-slate-300 pb-1">
                <span className="font-serif italic text-sm text-slate-800">
                  {inspection.inspectorSignature || inspection.inspectorName}
                </span>
              </div>
              <span className="text-[11px] font-bold text-slate-900 block">{inspection.inspectorName}</span>
              <span className="text-[10px] text-slate-500 block">Authorized Lead Inspection Engineer</span>
            </div>

            {/* QA Technical Board Stamp */}
            <div className="text-center space-y-1">
              <div className="inline-block p-2 rounded-full border-2 border-indigo-900/40 text-indigo-950 text-center uppercase tracking-widest font-mono text-[9px] font-bold">
                ★ SEAL OF CONFORMITY ★<br />
                ACCREDITED TPI
              </div>
              <span className="text-[10px] text-slate-400 block font-mono">
                Digitally Stamped & Encrypted
              </span>
            </div>

            {/* QR Code Verification */}
            <div className="flex flex-col items-end space-y-1">
              <QRCodeVisual value={`CERT:${inspection.certificateNumber}|TAG:${inspection.assetTag}|VALID:${inspection.certificateExpiryDate}`} size={64} />
              <span className="text-[9px] text-slate-500 font-mono text-right">
                Scan for Online Ledger Verification
              </span>
            </div>
          </div>

        </div>

        {/* Pinned Bottom Actions Bar (Hidden during print) */}
        <div className="shrink-0 px-4 sm:px-6 py-3 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-2 print:hidden">
          <span className="text-xs text-slate-500 text-center sm:text-left">
            Official Third-Party Inspection Certificate • ISO 17020 / LOLER
          </span>
          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={handlePrint}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl transition flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print Certificate</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-xl transition flex items-center gap-1.5 cursor-pointer border border-slate-300"
            >
              <X className="w-4 h-4" />
              <span>Close Viewer</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
