import React, { useState, useEffect, useRef } from 'react';
import { Camera, Search, X, CheckCircle, AlertTriangle, QrCode, PlusCircle, ArrowRight, Volume2, VolumeX } from 'lucide-react';
import { Equipment } from '../types';
import { playScannerBeep, getStatusBadge, formatCategory } from '../utils/barcode';
import { BarcodeVisual } from './BarcodeVisual';

interface BarcodeScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  equipmentList: Equipment[];
  onSelectEquipment: (eq: Equipment) => void;
  onStartInspection: (eq: Equipment) => void;
  onCreateWithBarcode: (barcode: string) => void;
}

export const BarcodeScannerModal: React.FC<BarcodeScannerModalProps> = ({
  isOpen,
  onClose,
  equipmentList,
  onSelectEquipment,
  onStartInspection,
  onCreateWithBarcode,
}) => {
  const [manualCode, setManualCode] = useState('');
  const [scannedResult, setScannedResult] = useState<Equipment | null>(null);
  const [unknownBarcode, setUnknownBarcode] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isScanningActive, setIsScanningActive] = useState(true);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Initialize or stop camera when modal opens/closes
  useEffect(() => {
    if (!isOpen) {
      stopCamera();
      setScannedResult(null);
      setUnknownBarcode(null);
      setManualCode('');
      return;
    }

    startCamera();

    return () => {
      stopCamera();
    };
  }, [isOpen]);

  const startCamera = async () => {
    setCameraError(null);
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
        setCameraActive(true);
      } else {
        setCameraError('Camera API not available in this browser frame. Use quick sample scan or manual input.');
      }
    } catch (err: unknown) {
      setCameraError('Camera access denied or unattached. You can use simulation scanning below.');
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const handleProcessBarcode = (code: string) => {
    const trimmed = code.trim().toUpperCase();
    if (!trimmed) return;

    // Search existing equipment
    const found = equipmentList.find(
      (e) =>
        e.assetTag.toUpperCase() === trimmed ||
        e.serialNumber.toUpperCase() === trimmed ||
        e.id === trimmed
    );

    if (found) {
      if (soundEnabled) playScannerBeep(true);
      setScannedResult(found);
      setUnknownBarcode(null);
    } else {
      if (soundEnabled) playScannerBeep(false);
      setScannedResult(null);
      setUnknownBarcode(trimmed);
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleProcessBarcode(manualCode);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-2 sm:p-4 backdrop-blur-xs">
      <div className="relative w-full max-w-2xl max-h-[calc(100dvh-1rem)] sm:max-h-[calc(100dvh-2rem)] flex flex-col bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between gap-2 px-4 sm:px-6 py-3.5 bg-slate-900 text-white">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2 bg-indigo-500/20 text-indigo-400 rounded-lg border border-indigo-500/30 shrink-0">
              <QrCode className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-semibold text-base sm:text-lg text-slate-100 truncate">Equipment Barcode & QR Scanner</h2>
              <p className="text-xs text-slate-400 truncate">Point at physical asset tag or choose sample below</p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              title={soundEnabled ? 'Mute beep' : 'Enable beep'}
              className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition cursor-pointer"
            >
              {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
            </button>
            <button
              onClick={onClose}
              title="Close scanner"
              aria-label="Close scanner"
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 active:bg-slate-600 text-slate-200 hover:text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 transition border border-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
              <span>Close</span>
            </button>
          </div>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-5">
          {/* Scanner Viewfinder / Camera Surface */}
          <div className="relative h-48 sm:h-56 w-full bg-slate-950 rounded-xl overflow-hidden flex items-center justify-center border border-slate-800 shadow-inner">
            {cameraActive ? (
              <video
                ref={videoRef}
                className="w-full h-full object-cover"
                playsInline
                muted
              />
            ) : (
              <div className="absolute inset-0 bg-radial from-slate-900 to-slate-950 flex flex-col items-center justify-center p-6 text-center">
                <Camera className="w-10 h-10 text-slate-600 mb-2" />
                <p className="text-sm font-medium text-slate-300">Live Optical Scanner Ready</p>
                <p className="text-xs text-slate-500 max-w-xs mt-1">
                  {cameraError || 'Camera active in environment simulation mode. Click quick test barcodes below to scan instantly.'}
                </p>
              </div>
            )}

            {/* Target Reticle Overlay */}
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
              <div className="relative w-64 sm:w-80 h-36 sm:h-44 border-2 border-indigo-400/60 rounded-xl">
                {/* Corner markers */}
                <div className="absolute -top-1 -left-1 w-4 h-4 border-t-4 border-l-4 border-indigo-400" />
                <div className="absolute -top-1 -right-1 w-4 h-4 border-t-4 border-r-4 border-indigo-400" />
                <div className="absolute -bottom-1 -left-1 w-4 h-4 border-b-4 border-l-4 border-indigo-400" />
                <div className="absolute -bottom-1 -right-1 w-4 h-4 border-b-4 border-r-4 border-indigo-400" />

                {/* Animated Red Laser Scanline */}
                {isScanningActive && (
                  <div className="absolute left-0 right-0 h-0.5 bg-rose-500 shadow-[0_0_8px_#f43f5e] animate-pulse top-1/2 -translate-y-1/2" />
                )}

                <div className="absolute -bottom-7 left-0 right-0 text-center">
                  <span className="text-[11px] font-mono uppercase tracking-widest text-indigo-300 bg-slate-950/80 px-2 py-0.5 rounded border border-indigo-500/20">
                    Align Barcode or QR within frame
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick-Test Barcodes for Instant Interaction */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Sample Physical Asset Barcodes (Click to Test Scan)
              </span>
              <span className="text-xs text-indigo-600 font-medium">Auto-simulates optical detector</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {equipmentList.slice(0, 5).map((eq) => (
                <button
                  key={eq.id}
                  onClick={() => handleProcessBarcode(eq.assetTag)}
                  className="flex flex-col items-start p-2.5 rounded-lg border border-slate-200 hover:border-indigo-400 bg-slate-50 hover:bg-indigo-50/50 text-left transition group"
                >
                  <span className="font-mono text-xs font-bold text-slate-800 group-hover:text-indigo-600">
                    {eq.assetTag}
                  </span>
                  <span className="text-xs text-slate-500 truncate w-full mt-0.5">
                    {eq.name}
                  </span>
                  <span className="text-[10px] text-slate-400 mt-1">
                    {eq.capacityValue} {eq.capacityUnit} {eq.capacityType}
                  </span>
                </button>
              ))}
              <button
                onClick={() => handleProcessBarcode('EQ-NEW-9901')}
                className="flex flex-col items-start p-2.5 rounded-lg border border-dashed border-emerald-300 hover:border-emerald-500 bg-emerald-50/40 hover:bg-emerald-50 text-left transition group"
              >
                <span className="font-mono text-xs font-bold text-emerald-700">
                  + EQ-NEW-9901
                </span>
                <span className="text-xs text-emerald-600 truncate w-full mt-0.5">
                  Unregistered New Asset
                </span>
                <span className="text-[10px] text-emerald-500 mt-1">Test register workflow</span>
              </button>
            </div>
          </div>

          {/* Manual Input Form */}
          <form onSubmit={handleManualSubmit} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={manualCode}
                onChange={(e) => setManualCode(e.target.value)}
                placeholder="Or type/paste barcode (e.g., EQ-CR-8492 or serial number)..."
                className="w-full pl-9 pr-3 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-mono"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm rounded-lg transition shrink-0 flex items-center gap-1.5"
            >
              Scan Tag
            </button>
          </form>

          {/* Scan Result Panel */}
          {scannedResult && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl space-y-3 animate-in fade-in slide-in-from-bottom-2">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2 text-emerald-800">
                  <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
                  <div>
                    <h3 className="font-semibold text-sm text-emerald-900">
                      Asset Tag Verified: {scannedResult.name}
                    </h3>
                    <p className="text-xs text-emerald-700">
                      {scannedResult.assetTag} • {formatCategory(scannedResult.category)} • Serial #{scannedResult.serialNumber}
                    </p>
                  </div>
                </div>
                {(() => {
                  const badge = getStatusBadge(scannedResult.status);
                  return (
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium border ${badge.bg} ${badge.text} ${badge.border}`}>
                      {badge.label}
                    </span>
                  );
                })()}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs bg-white/70 p-3 rounded-lg border border-emerald-100">
                <div>
                  <span className="text-slate-500 block">Rated Capacity:</span>
                  <span className="font-semibold text-slate-800">{scannedResult.capacityValue} {scannedResult.capacityUnit} ({scannedResult.capacityType})</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Job Location:</span>
                  <span className="font-semibold text-slate-800 truncate block">{scannedResult.siteLocation}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Last Inspection:</span>
                  <span className="font-semibold text-slate-800">{scannedResult.lastInspectionDate || 'Not inspected yet'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Certificate:</span>
                  <span className="font-semibold text-indigo-600 font-mono">{scannedResult.currentCertificateNo || 'None'}</span>
                </div>
              </div>

              {/* Action Buttons for Scanned Equipment */}
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  onClick={() => {
                    onClose();
                    onStartInspection(scannedResult);
                  }}
                  className="flex-1 py-2 px-4 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition shadow-xs"
                >
                  <span>Start Inspection on this Asset</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    onClose();
                    onSelectEquipment(scannedResult);
                  }}
                  className="py-2 px-4 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-xs font-semibold rounded-lg transition"
                >
                  View Inventory Record
                </button>
              </div>
            </div>
          )}

          {/* Unknown Barcode Detected */}
          {unknownBarcode && (
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl space-y-3 animate-in fade-in slide-in-from-bottom-2">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <h3 className="font-semibold text-sm text-amber-900">
                    Unregistered Barcode Scanned: <span className="font-mono text-indigo-700">{unknownBarcode}</span>
                  </h3>
                  <p className="text-xs text-amber-700 mt-0.5">
                    This asset tag was not found in the current registry. Would you like to register new equipment and inspect it right now?
                  </p>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  onClick={() => {
                    onClose();
                    onCreateWithBarcode(unknownBarcode);
                  }}
                  className="py-2 px-4 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 transition shadow-xs cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Register & Inspect Equipment with Barcode {unknownBarcode}</span>
                </button>
              </div>
            </div>
          )}

        </div>

        {/* Pinned Modal Footer with Close Button */}
        <div className="shrink-0 px-4 sm:px-5 py-3 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span className="text-xs text-slate-500 text-center sm:text-left">
            Align physical barcode with camera crosshairs or choose sample tag
          </span>
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-5 py-2 bg-white hover:bg-slate-100 active:bg-slate-200 text-slate-700 hover:text-slate-900 text-xs font-semibold rounded-xl transition flex items-center justify-center gap-2 cursor-pointer shadow-xs border border-slate-300"
          >
            <X className="w-4 h-4" />
            <span>Close Scanner</span>
          </button>
        </div>
      </div>
    </div>
  );
};
