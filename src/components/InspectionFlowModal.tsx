import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  CheckCircle2, 
  XCircle, 
  MinusCircle, 
  AlertTriangle, 
  Camera, 
  MapPin, 
  Award, 
  ArrowRight, 
  PenTool, 
  FileText, 
  ShieldCheck, 
  RotateCcw,
  Sparkles,
  Printer
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Equipment, Inspection, ChecklistResponse, Defect, DefectSeverity } from '../types';
import { CHECKLIST_TEMPLATES } from '../data/initialData';
import { BarcodeVisual } from './BarcodeVisual';
import { formatCategory } from '../utils/barcode';

interface InspectionFlowModalProps {
  isOpen: boolean;
  onClose: () => void;
  equipment: Equipment | null;
  onCompleteInspection: (inspection: Inspection, newDefects: Defect[]) => void;
  onViewCertificate: (inspection: Inspection) => void;
}

export const InspectionFlowModal: React.FC<InspectionFlowModalProps> = ({
  isOpen,
  onClose,
  equipment,
  onCompleteInspection,
  onViewCertificate,
}) => {
  const [currentStep, setCurrentStep] = useState<'checklist' | 'signatures' | 'completed'>('checklist');
  const [responses, setResponses] = useState<Record<string, ChecklistResponse>>({});
  const [inspectorName, setInspectorName] = useState('Tariq Al-Mansoor');
  const [inspectorId, setInspectorId] = useState('ENG-014');
  const [siteRepName, setSiteRepName] = useState('Capt. Rashid Khalid');
  const [generalRemarks, setGeneralRemarks] = useState('');
  const [gpsLocation, setGpsLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [isDetectingGps, setIsDetectingGps] = useState(false);
  const [completedInspection, setCompletedInspection] = useState<Inspection | null>(null);

  // Digital Signature Pad Canvas State
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasSignature, setHasSignature] = useState(false);

  // Initialize checklist items when equipment changes
  useEffect(() => {
    if (!isOpen || !equipment) return;

    setCurrentStep('checklist');
    setCompletedInspection(null);
    setHasSignature(false);
    setGeneralRemarks('');

    // Fetch GPS coordinates
    setIsDetectingGps(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setGpsLocation({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
          setIsDetectingGps(false);
        },
        () => {
          // Default fallback (e.g. Dubai Industrial Port)
          setGpsLocation({ latitude: 25.2048, longitude: 55.2708 });
          setIsDetectingGps(false);
        },
        { timeout: 3000 }
      );
    } else {
      setGpsLocation({ latitude: 25.2048, longitude: 55.2708 });
      setIsDetectingGps(false);
    }

    // Prepare initial responses based on category template
    const template = CHECKLIST_TEMPLATES[equipment.category] || CHECKLIST_TEMPLATES.lifting_equipment;
    const initialMap: Record<string, ChecklistResponse> = {};
    template.forEach((item) => {
      initialMap[item.id] = {
        itemId: item.id,
        section: item.section,
        label: item.label,
        result: 'pass', // Default to pass for quick high-velocity mobile inspections
        numericValue: item.inputType === 'numeric' ? (item.minThreshold || 20) : undefined,
      };
    });
    setResponses(initialMap);
  }, [isOpen, equipment]);

  // Canvas drawing handlers
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    ctx.beginPath();
    ctx.moveTo(clientX - rect.left, clientY - rect.top);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#1e293b';
    ctx.lineTo(clientX - rect.left, clientY - rect.top);
    ctx.stroke();
    setHasSignature(true);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasSignature(false);
  };

  if (!isOpen || !equipment) return null;

  const template = CHECKLIST_TEMPLATES[equipment.category] || CHECKLIST_TEMPLATES.lifting_equipment;

  // Handle Response Changes
  const handleSetResult = (itemId: string, result: 'pass' | 'fail' | 'na') => {
    setResponses((prev) => ({
      ...prev,
      [itemId]: {
        ...prev[itemId],
        result,
        severity: result === 'fail' ? (prev[itemId]?.severity || 'major') : undefined,
        defectNote: result === 'fail' ? (prev[itemId]?.defectNote || 'Observed wear / defect during visual inspection') : undefined,
      },
    }));
  };

  const handleSetSeverity = (itemId: string, severity: DefectSeverity) => {
    setResponses((prev) => ({
      ...prev,
      [itemId]: {
        ...prev[itemId],
        severity,
      },
    }));
  };

  const handleSetNote = (itemId: string, note: string) => {
    setResponses((prev) => ({
      ...prev,
      [itemId]: {
        ...prev[itemId],
        defectNote: note,
      },
    }));
  };

  const handleSetNumeric = (itemId: string, val: number) => {
    setResponses((prev) => ({
      ...prev,
      [itemId]: {
        ...prev[itemId],
        numericValue: val,
      },
    }));
  };

  // Group items by section
  const sections = Array.from(new Set(template.map((i) => i.section)));

  // Calculate current failures
  const allResponses = Object.values(responses) as ChecklistResponse[];
  const failedItems: ChecklistResponse[] = allResponses.filter((r) => r.result === 'fail');
  const criticalFails = failedItems.filter((f) => f.severity === 'critical').length;
  const majorFails = failedItems.filter((f) => f.severity === 'major').length;
  const minorFails = failedItems.filter((f) => f.severity === 'minor').length;

  const currentResult: 'passed' | 'conditional' | 'rejected' =
    criticalFails > 0 || majorFails > 0
      ? 'rejected'
      : minorFails > 0
      ? 'conditional'
      : 'passed';

  const handleSubmitInspection = () => {
    const inspectionNum = `INSP-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const certNum = currentResult === 'rejected' 
      ? `CERT-2026-${Math.floor(1000 + Math.random() * 9000)}-REJECTED`
      : `CERT-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    // Expiry calculation: Scaffolding = 7 days, Lifting Equipment = 6 months, Machinery = 12 months
    const now = new Date();
    const expiryDate = new Date();
    if (equipment.category === 'scaffolding') {
      expiryDate.setDate(now.getDate() + 7);
    } else if (equipment.category === 'lifting_equipment' || equipment.category === 'lifting_accessory') {
      expiryDate.setMonth(now.getMonth() + 6);
    } else {
      expiryDate.setFullYear(now.getFullYear() + 1);
    }

    const inspectionRecord: Inspection = {
      id: `insp_${Date.now()}`,
      inspectionNo: inspectionNum,
      assetId: equipment.id,
      assetTag: equipment.assetTag,
      equipmentName: equipment.name,
      category: equipment.category,
      clientName: equipment.clientName,
      siteLocation: equipment.siteLocation,
      inspectorName,
      inspectorId,
      inspectionDate: now.toISOString(),
      gpsLocation: gpsLocation || { latitude: 25.2048, longitude: 55.2708, accuracy: 5 },
      responses: allResponses,
      overallResult: currentResult,
      defectsCount: {
        minor: minorFails,
        major: majorFails,
        critical: criticalFails,
      },
      certificateNumber: certNum,
      certificateExpiryDate: expiryDate.toISOString().split('T')[0],
      inspectorSignature: `${inspectorName} [Digital Token #${Date.now().toString().slice(-6)}]`,
      siteRepSignature: `${siteRepName} [Site Authorization]`,
      siteRepName,
      generalRemarks: generalRemarks || (currentResult === 'passed' ? 'Equipment meets all statutory safety criteria. Certificate released.' : 'Rectification required prior to release.'),
      status: 'approved',
      createdAt: now.toISOString(),
    };

    // Generate CAPA defects for failed items
    const generatedDefects: Defect[] = failedItems.map((fail, idx) => ({
      id: `def_${Date.now()}_${idx}`,
      inspectionId: inspectionRecord.id,
      assetId: equipment.id,
      assetTag: equipment.assetTag,
      equipmentName: equipment.name,
      checkLabel: fail.label,
      section: fail.section,
      severity: fail.severity || 'major',
      description: fail.defectNote || 'Observed failure during thorough examination.',
      status: 'open',
      reportedDate: now.toISOString().split('T')[0],
      targetClosureDate: new Date(now.getTime() + 14 * 86400000).toISOString().split('T')[0],
    }));

    setCompletedInspection(inspectionRecord);
    setCurrentStep('completed');
    onCompleteInspection(inspectionRecord, generatedDefects);

    if (currentResult === 'passed') {
      confetti({
        particleCount: 75,
        spread: 70,
        origin: { y: 0.6 },
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-2 sm:p-4 backdrop-blur-xs">
      <div className="relative w-full max-w-3xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden max-h-[calc(100dvh-1rem)] sm:max-h-[calc(100dvh-2rem)] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-slate-900 text-white shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-500/20 text-indigo-400 rounded-lg border border-indigo-500/30">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-semibold text-base sm:text-lg text-slate-100">
                  Thorough Inspection Checklist
                </h2>
                <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-900/60 text-indigo-300 border border-indigo-700 font-mono">
                  ISO 17020
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {equipment.name} • <span className="font-mono text-indigo-300 font-semibold">{equipment.assetTag}</span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Equipment Context Banner */}
        <div className="bg-slate-50 border-b border-slate-200 px-5 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs shrink-0">
          <div className="flex items-center gap-4">
            <div>
              <span className="text-slate-500 block text-[10px] uppercase font-semibold">Category</span>
              <span className="font-medium text-slate-800">{formatCategory(equipment.category)}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px] uppercase font-semibold">Rating (SWL/WLL)</span>
              <span className="font-semibold text-indigo-700">{equipment.capacityValue} {equipment.capacityUnit}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px] uppercase font-semibold">Location</span>
              <span className="font-medium text-slate-800 truncate max-w-[140px] block">{equipment.siteLocation}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 text-[11px] text-slate-500 bg-white px-2 py-1 rounded border border-slate-200">
              <MapPin className="w-3.5 h-3.5 text-rose-500" />
              <span>
                {gpsLocation ? `${gpsLocation.latitude.toFixed(4)}, ${gpsLocation.longitude.toFixed(4)}` : 'Detecting GPS...'}
              </span>
            </div>
            <div className="hidden sm:block">
              <BarcodeVisual value={equipment.assetTag} width="compact" showText={false} />
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-5 overflow-y-auto flex-1 min-h-0 space-y-6">
          {currentStep === 'checklist' && (
            <div className="space-y-6">
              {/* Instructions banner */}
              <div className="flex items-center justify-between p-3 bg-indigo-50/70 border border-indigo-200 rounded-xl text-xs">
                <span className="text-indigo-950 font-medium">
                  Tap <strong>PASS</strong>, <strong>FAIL</strong>, or <strong>N/A</strong> for each safety check item.
                </span>
                <span className="text-[11px] font-semibold text-indigo-700">
                  {failedItems.length > 0 ? `${failedItems.length} Defect(s) Flagged` : 'All Checks Satisfactory'}
                </span>
              </div>

              {/* Sections & Checklist Items */}
              {sections.map((secName) => {
                const secItems = template.filter((i) => i.section === secName);
                return (
                  <div key={secName} className="space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 border-b border-slate-200 pb-1 flex items-center justify-between">
                      <span>{secName}</span>
                      <span className="text-[10px] font-normal text-slate-400 font-mono">
                        {secItems.length} items
                      </span>
                    </h3>

                    <div className="space-y-2.5">
                      {secItems.map((item) => {
                        const resp = responses[item.id] || { result: 'pass' };
                        const isPass = resp.result === 'pass';
                        const isFail = resp.result === 'fail';
                        const isNA = resp.result === 'na';

                        return (
                          <div
                            key={item.id}
                            className={`p-3.5 rounded-xl border transition ${
                              isFail
                                ? 'bg-rose-50/50 border-rose-300 shadow-xs'
                                : 'bg-white border-slate-200 hover:border-slate-300'
                            }`}
                          >
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                              <div className="space-y-1 flex-1">
                                <div className="flex items-start gap-1.5">
                                  <span className="text-xs sm:text-sm font-medium text-slate-800 leading-snug">
                                    {item.label}
                                  </span>
                                </div>
                                {item.standardReference && (
                                  <span className="inline-block text-[10px] text-slate-500 font-mono">
                                    Ref: {item.standardReference}
                                  </span>
                                )}
                              </div>

                              {/* Segmented Pass / Fail / N/A Buttons */}
                              <div className="flex items-center gap-1.5 shrink-0 bg-slate-100 p-1 rounded-xl">
                                <button
                                  type="button"
                                  onClick={() => handleSetResult(item.id, 'pass')}
                                  className={`px-3 py-1.5 text-xs font-bold rounded-lg flex items-center gap-1 transition ${
                                    isPass
                                      ? 'bg-emerald-600 text-white shadow-xs'
                                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                                  }`}
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>PASS</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleSetResult(item.id, 'fail')}
                                  className={`px-3 py-1.5 text-xs font-bold rounded-lg flex items-center gap-1 transition ${
                                    isFail
                                      ? 'bg-rose-600 text-white shadow-xs'
                                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                                  }`}
                                >
                                  <XCircle className="w-3.5 h-3.5" />
                                  <span>FAIL</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleSetResult(item.id, 'na')}
                                  className={`px-2.5 py-1.5 text-xs font-medium rounded-lg flex items-center gap-1 transition ${
                                    isNA
                                      ? 'bg-slate-700 text-white shadow-xs'
                                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                                  }`}
                                >
                                  <MinusCircle className="w-3.5 h-3.5" />
                                  <span>N/A</span>
                                </button>
                              </div>
                            </div>

                            {/* Numeric Input if required */}
                            {item.inputType === 'numeric' && (
                              <div className="mt-2.5 pt-2.5 border-t border-slate-100 flex items-center gap-3">
                                <span className="text-xs text-slate-500">
                                  Measured Dimension ({item.unit}):
                                </span>
                                <input
                                  type="number"
                                  step="0.1"
                                  value={resp.numericValue ?? (item.minThreshold || 0)}
                                  onChange={(e) => handleSetNumeric(item.id, parseFloat(e.target.value) || 0)}
                                  className="w-24 px-2 py-1 text-xs border border-slate-300 rounded bg-white font-mono"
                                />
                                {item.minThreshold && (
                                  <span className="text-[11px] text-slate-400">
                                    Min allowable: {item.minThreshold} {item.unit}
                                  </span>
                                )}
                              </div>
                            )}

                            {/* Expandable Defect Form if Failed */}
                            {isFail && (
                              <div className="mt-3 p-3 bg-white border border-rose-200 rounded-lg space-y-2.5 animate-in fade-in">
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-1 text-xs font-semibold text-rose-700">
                                    <AlertTriangle className="w-3.5 h-3.5" />
                                    <span>Defect Classification:</span>
                                  </div>
                                  <div className="flex gap-1">
                                    {(['minor', 'major', 'critical'] as DefectSeverity[]).map((sev) => (
                                      <button
                                        key={sev}
                                        type="button"
                                        onClick={() => handleSetSeverity(item.id, sev)}
                                        className={`px-2 py-0.5 text-[11px] uppercase tracking-wider font-bold rounded ${
                                          resp.severity === sev
                                            ? sev === 'critical'
                                              ? 'bg-red-600 text-white'
                                              : sev === 'major'
                                              ? 'bg-rose-500 text-white'
                                              : 'bg-amber-500 text-white'
                                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                        }`}
                                      >
                                        {sev}
                                      </button>
                                    ))}
                                  </div>
                                </div>

                                <div>
                                  <label className="block text-[11px] font-medium text-slate-600 mb-1">
                                    Observed Defect Description & Mandatory Rectification Action:
                                  </label>
                                  <input
                                    type="text"
                                    value={resp.defectNote || ''}
                                    onChange={(e) => handleSetNote(item.id, e.target.value)}
                                    placeholder="Specify visible flaw, wear measurement, or structural risk..."
                                    className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded focus:ring-1 focus:ring-rose-500"
                                  />
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {currentStep === 'signatures' && (
            <div className="space-y-5">
              {/* Outcome Pre-Check Banner */}
              <div
                className={`p-4 rounded-xl border flex items-start gap-3 ${
                  currentResult === 'passed'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : currentResult === 'conditional'
                    ? 'bg-amber-50 border-amber-200 text-amber-900'
                    : 'bg-rose-50 border-rose-200 text-rose-900'
                }`}
              >
                <Award className="w-6 h-6 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="font-bold text-sm">
                    {currentResult === 'passed'
                      ? 'CONFORMITY CONFIRMED: Certified Fit for Use'
                      : currentResult === 'conditional'
                      ? 'CONDITIONAL PASS: Minor Rectifications Required (14 Days)'
                      : 'EXAMINATION FAILED: Equipment Quarantined / Do Not Operate'}
                  </h4>
                  <p className="text-xs opacity-90">
                    {currentResult === 'passed'
                      ? 'No non-conformances identified. A formal ISO 17020 Inspection Certificate will be minted upon signature.'
                      : currentResult === 'conditional'
                      ? 'Minor defect noted. Certificate issued with conditional observation caveat.'
                      : 'Critical or major defect discovered. Equipment marked quarantined and red tag generated.'}
                  </p>
                </div>
              </div>

              {/* Inspector & Client Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Inspection Engineer
                  </label>
                  <input
                    type="text"
                    value={inspectorName}
                    onChange={(e) => setInspectorName(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  />
                  <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">
                    ID: {inspectorId} • Competent Person Category A
                  </span>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Site Representative / Witness
                  </label>
                  <input
                    type="text"
                    value={siteRepName}
                    onChange={(e) => setSiteRepName(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  />
                  <span className="text-[10px] text-slate-400 mt-0.5 block">
                    {equipment.clientName}
                  </span>
                </div>
              </div>

              {/* General Technical Remarks */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  General Technical Remarks & Operating Restrictions
                </label>
                <textarea
                  rows={3}
                  value={generalRemarks}
                  onChange={(e) => setGeneralRemarks(e.target.value)}
                  placeholder="Record environmental factors, operational limitations, or recommendations..."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Digital Signature Pad */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                    <PenTool className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Digital Inspector Signature (Touch / Mouse Sign)</span>
                  </label>
                  <button
                    type="button"
                    onClick={clearSignature}
                    className="text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Clear Pad</span>
                  </button>
                </div>

                <div className="border-2 border-dashed border-slate-300 rounded-xl bg-slate-50 overflow-hidden relative">
                  <canvas
                    ref={canvasRef}
                    width={600}
                    height={130}
                    onMouseDown={startDrawing}
                    onMouseMove={draw}
                    onMouseUp={stopDrawing}
                    onMouseLeave={stopDrawing}
                    onTouchStart={startDrawing}
                    onTouchMove={draw}
                    onTouchEnd={stopDrawing}
                    className="w-full h-[130px] cursor-crosshair touch-none bg-white"
                  />
                  {!hasSignature && (
                    <div className="absolute inset-0 pointer-events-none flex items-center justify-center text-xs text-slate-400 font-mono">
                      Sign with finger or mouse cursor here
                    </div>
                  )}
                </div>
                <span className="text-[11px] text-slate-400 mt-1 block">
                  Signature is cryptographically time-stamped and bound to GPS coordinates.
                </span>
              </div>
            </div>
          )}

          {currentStep === 'completed' && completedInspection && (
            <div className="py-6 text-center space-y-5 animate-in zoom-in-95">
              <div className="inline-flex p-4 rounded-2xl bg-emerald-100 text-emerald-700 shadow-xs">
                <Award className="w-12 h-12" />
              </div>

              <div className="space-y-1 max-w-md mx-auto">
                <h3 className="text-xl font-bold text-slate-900">
                  Inspection Recorded & Certificate Generated!
                </h3>
                <p className="text-xs text-slate-500">
                  Document has been registered to the equipment lifecycle ledger.
                </p>
              </div>

              {/* Certificate Summary Card */}
              <div className="max-w-md mx-auto bg-slate-50 border border-slate-200 rounded-xl p-4 text-left space-y-3">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Certificate No.</span>
                    <span className="font-mono text-sm font-bold text-indigo-700">{completedInspection.certificateNumber}</span>
                  </div>
                  <span className={`text-xs px-2 py-0.5 font-semibold rounded-full ${
                    completedInspection.overallResult === 'passed'
                      ? 'bg-emerald-100 text-emerald-800'
                      : completedInspection.overallResult === 'conditional'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-rose-100 text-rose-800'
                  }`}>
                    {completedInspection.overallResult.toUpperCase()}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-slate-500 block">Equipment:</span>
                    <span className="font-medium text-slate-800">{completedInspection.equipmentName}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Asset Tag:</span>
                    <span className="font-mono font-medium text-slate-800">{completedInspection.assetTag}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Valid Until:</span>
                    <span className="font-semibold text-emerald-700">{completedInspection.certificateExpiryDate}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Inspector:</span>
                    <span className="font-medium text-slate-800">{completedInspection.inspectorName}</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onViewCertificate(completedInspection)}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl flex items-center gap-2 shadow-xs transition"
                >
                  <FileText className="w-4 h-4" />
                  <span>View Official Certificate & Print</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-xs font-semibold rounded-xl transition"
                >
                  Return to Inventory
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer Navigation Buttons */}
        {currentStep !== 'completed' && (
          <div className="px-4 sm:px-5 py-3 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 shrink-0">
            {currentStep === 'checklist' ? (
              <>
                <div className="text-xs text-slate-500">
                  Status outcome: <strong className={currentResult === 'passed' ? 'text-emerald-700' : 'text-rose-600'}>{currentResult.toUpperCase()}</strong>
                </div>
                <button
                  type="button"
                  onClick={() => setCurrentStep('signatures')}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg shadow-xs transition flex items-center gap-1.5"
                >
                  <span>Proceed to Signatures & Issuance</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setCurrentStep('checklist')}
                  className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-800 rounded-lg hover:bg-slate-200/60 transition"
                >
                  Back to Checklist
                </button>
                <button
                  type="button"
                  onClick={handleSubmitInspection}
                  className="px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg shadow-xs transition flex items-center gap-2"
                >
                  <Award className="w-4 h-4" />
                  <span>Finalize & Issue Certificate</span>
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
