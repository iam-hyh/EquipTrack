import React, { useState, useEffect } from 'react';
import { X, Wrench, Sparkles, Check, QrCode } from 'lucide-react';
import { Equipment, EquipmentCategory } from '../types';
import { BarcodeVisual } from './BarcodeVisual';

interface EquipmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (equipment: Equipment, startInspectionImmediately: boolean) => void;
  initialBarcode?: string | null;
  editingEquipment?: Equipment | null;
}

export const EquipmentModal: React.FC<EquipmentModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialBarcode,
  editingEquipment,
}) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<EquipmentCategory>('lifting_equipment');
  const [assetTag, setAssetTag] = useState('');
  const [make, setMake] = useState('');
  const [model, setModel] = useState('');
  const [serialNumber, setSerialNumber] = useState('');
  const [capacityValue, setCapacityValue] = useState<number>(10);
  const [capacityUnit, setCapacityUnit] = useState<'Tons' | 'kg' | 'lbs' | 'kN' | 'Persons'>('Tons');
  const [capacityType, setCapacityType] = useState<'SWL' | 'WLL' | 'Gross'>('SWL');
  const [manufactureDate, setManufactureDate] = useState('2023-01-01');
  const [clientName, setClientName] = useState('Al Habtoor Contracting LLC');
  const [siteLocation, setSiteLocation] = useState('Dubai South Logistic Park - Zone 4');
  const [notes, setNotes] = useState('');
  const [startInspection, setStartInspection] = useState(true);

  // Initialize form state
  useEffect(() => {
    if (!isOpen) return;

    if (editingEquipment) {
      setName(editingEquipment.name);
      setCategory(editingEquipment.category);
      setAssetTag(editingEquipment.assetTag);
      setMake(editingEquipment.make);
      setModel(editingEquipment.model);
      setSerialNumber(editingEquipment.serialNumber);
      setCapacityValue(editingEquipment.capacityValue);
      setCapacityUnit(editingEquipment.capacityUnit);
      setCapacityType(editingEquipment.capacityType);
      setManufactureDate(editingEquipment.manufactureDate);
      setClientName(editingEquipment.clientName);
      setSiteLocation(editingEquipment.siteLocation);
      setNotes(editingEquipment.notes || '');
      setStartInspection(false);
    } else {
      // New equipment
      const randomSuffix = Math.floor(1000 + Math.random() * 9000);
      let defaultTag = initialBarcode || `EQ-CR-${randomSuffix}`;
      setAssetTag(defaultTag);
      setName('');
      setCategory('lifting_equipment');
      setMake('');
      setModel('');
      setSerialNumber(`SN-${randomSuffix}`);
      setCapacityValue(10);
      setCapacityUnit('Tons');
      setCapacityType('SWL');
      setManufactureDate(new Date().toISOString().split('T')[0]);
      setNotes('');
      setStartInspection(true);
    }
  }, [isOpen, editingEquipment, initialBarcode]);

  const handleCategoryChange = (newCat: EquipmentCategory) => {
    setCategory(newCat);
    if (!editingEquipment && !initialBarcode) {
      const randomSuffix = Math.floor(1000 + Math.random() * 9000);
      let prefix = 'EQ-CR';
      if (newCat === 'lifting_accessory') prefix = 'SL-SH';
      else if (newCat === 'scaffolding') prefix = 'SC-CUP';
      else if (newCat === 'heavy_machinery') prefix = 'MC-EX';
      else if (newCat === 'pressure_vessel') prefix = 'PV-TK';
      setAssetTag(`${prefix}-${randomSuffix}`);

      if (newCat === 'lifting_accessory') {
        setCapacityUnit('Tons');
        setCapacityType('WLL');
      } else if (newCat === 'scaffolding') {
        setCapacityUnit('kg');
        setCapacityType('SWL');
        setCapacityValue(450);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !assetTag.trim()) return;

    const newEq: Equipment = {
      id: editingEquipment?.id || `eq_${Date.now()}`,
      assetTag: assetTag.trim().toUpperCase(),
      name: name.trim(),
      category,
      make: make.trim() || 'Generic / Industrial',
      model: model.trim() || 'Standard Spec',
      serialNumber: serialNumber.trim() || `SN-${Date.now().toString().slice(-5)}`,
      capacityValue: Number(capacityValue) || 1,
      capacityUnit,
      capacityType,
      manufactureDate,
      clientName: clientName.trim() || 'Internal Client',
      siteLocation: siteLocation.trim() || 'Central Yard',
      status: editingEquipment?.status || (startInspection ? 'under_inspection' : 'fit_for_use'),
      lastInspectionDate: editingEquipment?.lastInspectionDate,
      nextDueDate: editingEquipment?.nextDueDate,
      currentCertificateNo: editingEquipment?.currentCertificateNo,
      notes: notes.trim(),
      createdAt: editingEquipment?.createdAt || new Date().toISOString(),
    };

    onSave(newEq, !editingEquipment && startInspection);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-2 sm:p-4 backdrop-blur-xs">
      <div className="relative w-full max-w-2xl max-h-[calc(100dvh-1rem)] sm:max-h-[calc(100dvh-2rem)] flex flex-col bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between px-4 sm:px-6 py-3.5 bg-slate-900 text-white">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2 bg-indigo-500/20 text-indigo-400 rounded-lg border border-indigo-500/30 shrink-0">
              <Wrench className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-semibold text-base sm:text-lg text-slate-100 truncate">
                {editingEquipment ? 'Edit Equipment Record' : 'Register New Equipment in Inventory'}
              </h2>
              <p className="text-xs text-slate-400 truncate">
                Assign barcode, serial parameters, and safe working limits
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body + Pinned Footer */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0 overflow-hidden">
          <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-4">
          {/* Top Barcode Banner Preview */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="space-y-0.5 text-center sm:text-left">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
                Generated Asset Tag & Barcode
              </span>
              <p className="text-xs text-slate-600 max-w-xs">
                Physical label printed with Code 128 barcode for optical laser scanners.
              </p>
            </div>
            <div className="shrink-0 bg-white p-2 rounded-lg border border-slate-200 shadow-xs">
              <BarcodeVisual value={assetTag || 'TAG-SAMPLE'} width="compact" />
            </div>
          </div>

          {/* Category Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Equipment Category *
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: 'lifting_equipment', label: 'Lifting Crane/Hoist' },
                { id: 'lifting_accessory', label: 'Sling / Shackle Gear' },
                { id: 'scaffolding', label: 'Scaffolding & Works' },
                { id: 'heavy_machinery', label: 'Mobile Plant / Earthmover' },
              ].map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategoryChange(cat.id as EquipmentCategory)}
                  className={`py-2 px-2.5 text-xs font-medium rounded-lg border text-center transition ${
                    category === cat.id
                      ? 'bg-indigo-50 border-indigo-600 text-indigo-700 font-semibold'
                      : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Name & Asset Tag */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Equipment Description / Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Tadano 50T Rough Terrain Crane"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Asset Tag / Barcode String *
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={assetTag}
                  onChange={(e) => setAssetTag(e.target.value.toUpperCase())}
                  placeholder="e.g., EQ-CR-8492"
                  className="w-full px-3 py-2 text-sm font-mono uppercase border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
            </div>
          </div>

          {/* Make, Model, Serial Number */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Manufacturer / Make</label>
              <input
                type="text"
                value={make}
                onChange={(e) => setMake(e.target.value)}
                placeholder="e.g., Tadano / Crosby"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Model Spec</label>
              <input
                type="text"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                placeholder="e.g., GR-500EX"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Serial Number</label>
              <input
                type="text"
                value={serialNumber}
                onChange={(e) => setSerialNumber(e.target.value)}
                placeholder="e.g., SN-994821"
                className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Capacity Value, Unit, Type */}
          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
            <span className="text-xs font-semibold text-slate-700 block mb-2">
              Rated Capacity & Safe Working Limit
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-[120px_1fr_1.4fr] gap-3">
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">Capacity Rating</label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  value={capacityValue}
                  onChange={(e) => setCapacityValue(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-lg bg-white"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">Unit</label>
                <select
                  value={capacityUnit}
                  onChange={(e) => setCapacityUnit(e.target.value as any)}
                  className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  <option value="Tons">Tons (t)</option>
                  <option value="kg">Kilograms (kg)</option>
                  <option value="lbs">Pounds (lbs)</option>
                  <option value="kN">Kilonewtons (kN)</option>
                  <option value="Persons">Persons</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">Standard Rating</label>
                <select
                  value={capacityType}
                  onChange={(e) => setCapacityType(e.target.value as any)}
                  className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  <option value="SWL">SWL (Safe Working Load)</option>
                  <option value="WLL">WLL (Working Load Limit)</option>
                  <option value="Gross">Gross Weight</option>
                </select>
              </div>
            </div>
          </div>

          {/* Client and Job Site */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Client / Contractor</label>
              <input
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="e.g., Al Habtoor Contracting LLC"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Job Site / Facility</label>
              <input
                type="text"
                value={siteLocation}
                onChange={(e) => setSiteLocation(e.target.value)}
                placeholder="e.g., Al Reem Marine Terminal - Berth 4"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Option: Start Inspection Immediately */}
          {!editingEquipment && (
            <div className="bg-indigo-50/70 border border-indigo-200 p-3 rounded-xl flex items-center gap-3">
              <input
                type="checkbox"
                id="startInspectionCheck"
                checked={startInspection}
                onChange={(e) => setStartInspection(e.target.checked)}
                className="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
              />
              <label htmlFor="startInspectionCheck" className="text-xs text-indigo-950 font-medium cursor-pointer">
                <strong>Create & Launch Checklist Inspection Immediately</strong>
                <span className="block text-indigo-700/80 font-normal">
                  Open the ISO 17020 mobile inspection checklist for this equipment upon saving.
                </span>
              </label>
            </div>
          )}

          </div>

          {/* Pinned Action Buttons */}
          <div className="shrink-0 flex flex-wrap items-center justify-end gap-3 px-4 sm:px-5 py-3 bg-slate-50 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800 rounded-lg hover:bg-slate-200/70 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-lg shadow-xs transition flex items-center gap-2 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>{editingEquipment ? 'Update Equipment' : startInspection ? 'Register & Start Inspection' : 'Save to Inventory'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
