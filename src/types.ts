export type EquipmentCategory =
  | 'lifting_equipment'
  | 'lifting_accessory'
  | 'scaffolding'
  | 'heavy_machinery'
  | 'pressure_vessel';

export type EquipmentStatus =
  | 'fit_for_use'
  | 'under_inspection'
  | 'rejected'
  | 'quarantined'
  | 'decommissioned';

export type UserRole =
  | 'engineer'
  | 'qa_reviewer'
  | 'admin'
  | 'client';

export interface Equipment {
  id: string;
  assetTag: string; // Barcode / QR string (e.g., 'EQ-CR-1042')
  name: string;
  category: EquipmentCategory;
  make: string;
  model: string;
  serialNumber: string;
  capacityValue: number;
  capacityUnit: 'Tons' | 'kg' | 'lbs' | 'kN' | 'Persons';
  capacityType: 'SWL' | 'WLL' | 'Gross';
  manufactureDate: string;
  clientName: string;
  siteLocation: string;
  status: EquipmentStatus;
  lastInspectionDate?: string;
  nextDueDate?: string;
  currentCertificateNo?: string;
  assignedEngineer?: string;
  notes?: string;
  createdAt: string;
}

export type CheckResult = 'pass' | 'fail' | 'na';
export type DefectSeverity = 'minor' | 'major' | 'critical';

export interface ChecklistItemDef {
  id: string;
  section: string;
  label: string;
  standardReference?: string;
  inputType: 'pass_fail_na' | 'numeric';
  unit?: string;
  minThreshold?: number;
  maxThreshold?: number;
  isRequired: boolean;
}

export interface ChecklistResponse {
  itemId: string;
  section: string;
  label: string;
  result: CheckResult;
  numericValue?: number;
  severity?: DefectSeverity;
  defectNote?: string;
  photoUrl?: string;
}

export interface Inspection {
  id: string;
  inspectionNo: string;
  assetId: string;
  assetTag: string;
  equipmentName: string;
  category: EquipmentCategory;
  clientName: string;
  siteLocation: string;
  inspectorName: string;
  inspectorId: string;
  inspectionDate: string;
  gpsLocation?: {
    latitude: number;
    longitude: number;
    accuracy?: number;
  };
  responses: ChecklistResponse[];
  overallResult: 'passed' | 'conditional' | 'rejected';
  defectsCount: {
    minor: number;
    major: number;
    critical: number;
  };
  certificateNumber?: string;
  certificateExpiryDate?: string;
  inspectorSignature?: string;
  siteRepSignature?: string;
  siteRepName?: string;
  generalRemarks: string;
  status: 'draft' | 'submitted' | 'approved' | 'returned';
  createdAt: string;
}

export interface Defect {
  id: string;
  inspectionId: string;
  assetId: string;
  assetTag: string;
  equipmentName: string;
  checkLabel: string;
  section: string;
  severity: DefectSeverity;
  description: string;
  photoUrl?: string;
  status: 'open' | 'in_progress' | 'rectified' | 'verified_closed';
  reportedDate: string;
  targetClosureDate: string;
  closureEvidence?: string;
  resolvedDate?: string;
}

export interface ActivityEvent {
  id: string;
  timestamp: string;
  type: 'inspection_created' | 'certificate_issued' | 'equipment_added' | 'defect_reported' | 'defect_closed' | 'barcode_scanned';
  title: string;
  detail: string;
  user: string;
  badgeColor?: string;
}
