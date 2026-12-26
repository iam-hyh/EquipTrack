import React, { useState, useEffect } from 'react';
import { Sidebar, NavTab } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { InventoryView } from './components/InventoryView';
import { CertificatesListView } from './components/CertificatesListView';
import { DefectsView } from './components/DefectsView';
import { BarcodeScannerModal } from './components/BarcodeScannerModal';
import { EquipmentModal } from './components/EquipmentModal';
import { InspectionFlowModal } from './components/InspectionFlowModal';
import { CertificateViewModal } from './components/CertificateViewModal';
import { AssetTagPrintModal } from './components/AssetTagPrintModal';

import { Equipment, Inspection, Defect, ActivityEvent, UserRole } from './types';
import { 
  INITIAL_EQUIPMENT, 
  INITIAL_INSPECTIONS, 
  INITIAL_DEFECTS, 
  INITIAL_ACTIVITIES 
} from './data/initialData';

export default function App() {
  // Persistence in LocalStorage
  const [equipment, setEquipment] = useState<Equipment[]>(() => {
    const saved = localStorage.getItem('tpi_equipment');
    return saved ? JSON.parse(saved) : INITIAL_EQUIPMENT;
  });

  const [inspections, setInspections] = useState<Inspection[]>(() => {
    const saved = localStorage.getItem('tpi_inspections');
    return saved ? JSON.parse(saved) : INITIAL_INSPECTIONS;
  });

  const [defects, setDefects] = useState<Defect[]>(() => {
    const saved = localStorage.getItem('tpi_defects');
    return saved ? JSON.parse(saved) : INITIAL_DEFECTS;
  });

  const [activities, setActivities] = useState<ActivityEvent[]>(() => {
    const saved = localStorage.getItem('tpi_activities');
    return saved ? JSON.parse(saved) : INITIAL_ACTIVITIES;
  });

  // Sync state to local storage
  useEffect(() => {
    localStorage.setItem('tpi_equipment', JSON.stringify(equipment));
  }, [equipment]);

  useEffect(() => {
    localStorage.setItem('tpi_inspections', JSON.stringify(inspections));
  }, [inspections]);

  useEffect(() => {
    localStorage.setItem('tpi_defects', JSON.stringify(defects));
  }, [defects]);

  useEffect(() => {
    localStorage.setItem('tpi_activities', JSON.stringify(activities));
  }, [activities]);

  // Navigation, Sidebar and Role State
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [currentRole, setCurrentRole] = useState<UserRole>('engineer');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(() => {
    return localStorage.getItem('tpi_sidebar_collapsed') === 'true';
  });
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('tpi_sidebar_collapsed', String(isSidebarCollapsed));
  }, [isSidebarCollapsed]);

  // Modals
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [isAddEquipmentOpen, setIsAddEquipmentOpen] = useState(false);
  const [initialBarcodeForCreate, setInitialBarcodeForCreate] = useState<string | null>(null);
  const [editingEquipment, setEditingEquipment] = useState<Equipment | null>(null);

  const [isInspectionOpen, setIsInspectionOpen] = useState(false);
  const [activeEquipmentForInspection, setActiveEquipmentForInspection] = useState<Equipment | null>(null);

  const [isCertificateOpen, setIsCertificateOpen] = useState(false);
  const [activeInspectionForView, setActiveInspectionForView] = useState<Inspection | null>(null);

  const [isPrintLabelOpen, setIsPrintLabelOpen] = useState(false);
  const [activeEquipmentForLabel, setActiveEquipmentForLabel] = useState<Equipment | null>(null);

  // Handlers
  const handleOpenScanner = () => {
    setIsScannerOpen(true);
  };

  const handleOpenAddEquipment = (barcode?: string) => {
    setEditingEquipment(null);
    setInitialBarcodeForCreate(barcode || null);
    setIsAddEquipmentOpen(true);
  };

  const handleEditEquipment = (eq: Equipment) => {
    setEditingEquipment(eq);
    setInitialBarcodeForCreate(null);
    setIsAddEquipmentOpen(true);
  };

  const handleDeleteEquipment = (id: string) => {
    setEquipment((prev) => prev.filter((e) => e.id !== id));
    setActivities((prev) => [
      {
        id: `act_${Date.now()}`,
        timestamp: 'Just now',
        type: 'equipment_added',
        title: 'Equipment Removed',
        detail: `Equipment ID ${id} removed from active registry.`,
        user: 'Operations Admin',
        badgeColor: 'text-rose-600 bg-rose-50',
      },
      ...prev,
    ]);
  };

  const handleStartInspection = (eq: Equipment) => {
    setActiveEquipmentForInspection(eq);
    setIsInspectionOpen(true);
  };

  const handleSaveEquipment = (newEq: Equipment, startInspectionImmediately: boolean) => {
    setEquipment((prev) => {
      const idx = prev.findIndex((e) => e.id === newEq.id);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = newEq;
        return updated;
      } else {
        return [newEq, ...prev];
      }
    });

    setActivities((prev) => [
      {
        id: `act_${Date.now()}`,
        timestamp: 'Just now',
        type: 'equipment_added',
        title: 'Equipment Registered',
        detail: `${newEq.name} (${newEq.assetTag}) registered with barcode tag.`,
        user: 'Operations Admin',
        badgeColor: 'text-indigo-600 bg-indigo-50',
      },
      ...prev,
    ]);

    if (startInspectionImmediately) {
      setTimeout(() => {
        handleStartInspection(newEq);
      }, 150);
    }
  };

  const handleCompleteInspection = (inspection: Inspection, newDefects: Defect[]) => {
    // Add to inspections collection
    setInspections((prev) => [inspection, ...prev]);

    // Add any generated defects
    if (newDefects.length > 0) {
      setDefects((prev) => [...newDefects, ...prev]);
    }

    // Update equipment status, nextDueDate, currentCertificateNo
    const newStatus =
      inspection.overallResult === 'passed'
        ? 'fit_for_use'
        : inspection.overallResult === 'conditional'
        ? 'fit_for_use'
        : 'quarantined';

    setEquipment((prev) =>
      prev.map((e) => {
        if (e.id === inspection.assetId) {
          return {
            ...e,
            status: newStatus,
            lastInspectionDate: inspection.inspectionDate.split('T')[0],
            nextDueDate: inspection.certificateExpiryDate,
            currentCertificateNo: inspection.certificateNumber,
          };
        }
        return e;
      })
    );

    // Add activity log
    setActivities((prev) => [
      {
        id: `act_${Date.now()}`,
        timestamp: 'Just now',
        type: 'inspection_created',
        title: `Inspection Completed (${inspection.overallResult.toUpperCase()})`,
        detail: `${inspection.equipmentName} (${inspection.assetTag}) inspected. Certificate: ${inspection.certificateNumber}.`,
        user: inspection.inspectorName,
        badgeColor: inspection.overallResult === 'passed' ? 'text-emerald-600 bg-emerald-50' : 'text-rose-600 bg-rose-50',
      },
      ...prev,
    ]);
  };

  const handleResolveDefect = (defectId: string, notes: string) => {
    setDefects((prev) =>
      prev.map((d) => {
        if (d.id === defectId) {
          return {
            ...d,
            status: 'verified_closed',
            closureEvidence: notes,
            resolvedDate: new Date().toISOString().split('T')[0],
          };
        }
        return d;
      })
    );

    setActivities((prev) => [
      {
        id: `act_${Date.now()}`,
        timestamp: 'Just now',
        type: 'defect_closed',
        title: 'CAPA Defect Verified & Closed',
        detail: `Defect ID ${defectId} rectified and verified.`,
        user: 'QA Technical Board',
        badgeColor: 'text-blue-600 bg-blue-50',
      },
      ...prev,
    ]);
  };

  const handlePrintLabel = (eq: Equipment) => {
    setActiveEquipmentForLabel(eq);
    setIsPrintLabelOpen(true);
  };

  const handleViewCertificateForAsset = (assetId: string) => {
    const found = inspections.find((i) => i.assetId === assetId);
    if (found) {
      setActiveInspectionForView(found);
      setIsCertificateOpen(true);
    } else {
      alert('No issued certificate found for this equipment.');
    }
  };

  const handleViewCertificate = (insp: Inspection) => {
    setActiveInspectionForView(insp);
    setIsCertificateOpen(true);
  };

  const openDefectsCount = defects.filter(
    (d) => d.status === 'open' || d.status === 'in_progress'
  ).length;

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col lg:flex-row font-sans selection:bg-indigo-500 selection:text-white">
      {/* Sidebar Navigation (Desktop rail + Mobile drawer) */}
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        currentRole={currentRole}
        onSelectRole={setCurrentRole}
        onOpenScanner={handleOpenScanner}
        onOpenAddEquipment={() => handleOpenAddEquipment()}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
        isMobileOpen={isMobileSidebarOpen}
        onOpenMobile={() => setIsMobileSidebarOpen(true)}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        counts={{
          equipment: equipment.length,
          certificates: inspections.length,
          openDefects: openDefectsCount,
        }}
      />

      {/* Main Content Stage */}
      <main className="flex-1 min-w-0 w-full">
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {activeTab === 'dashboard' && (
          <DashboardView
            equipment={equipment}
            inspections={inspections}
            defects={defects}
            activities={activities}
            onOpenScanner={handleOpenScanner}
            onOpenAddEquipment={() => handleOpenAddEquipment()}
            onStartInspection={handleStartInspection}
            onViewEquipment={(eq) => {
              setActiveTab('inventory');
            }}
            onViewCertificate={handleViewCertificate}
          />
        )}

        {activeTab === 'inventory' && (
          <InventoryView
            equipment={equipment}
            inspections={inspections}
            onOpenScanner={handleOpenScanner}
            onOpenAddEquipment={() => handleOpenAddEquipment()}
            onStartInspection={handleStartInspection}
            onEditEquipment={handleEditEquipment}
            onDeleteEquipment={handleDeleteEquipment}
            onPrintLabel={handlePrintLabel}
            onViewCertificateForAsset={handleViewCertificateForAsset}
          />
        )}

        {activeTab === 'certificates' && (
          <CertificatesListView
            inspections={inspections}
            equipmentList={equipment}
            onViewCertificate={handleViewCertificate}
          />
        )}

        {activeTab === 'defects' && (
          <DefectsView
            defects={defects}
            onResolveDefect={handleResolveDefect}
          />
        )}
        </div>
      </main>

      {/* Modals */}
      {/* 1. Barcode & QR Scanner Modal */}
      <BarcodeScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        equipmentList={equipment}
        onSelectEquipment={(eq) => {
          setActiveTab('inventory');
        }}
        onStartInspection={(eq) => {
          handleStartInspection(eq);
        }}
        onCreateWithBarcode={(barcode) => {
          handleOpenAddEquipment(barcode);
        }}
      />

      {/* 2. Add / Edit Equipment Modal */}
      <EquipmentModal
        isOpen={isAddEquipmentOpen}
        onClose={() => {
          setIsAddEquipmentOpen(false);
          setEditingEquipment(null);
          setInitialBarcodeForCreate(null);
        }}
        onSave={handleSaveEquipment}
        initialBarcode={initialBarcodeForCreate}
        editingEquipment={editingEquipment}
      />

      {/* 3. Comprehensive Inspection Execution Modal */}
      <InspectionFlowModal
        isOpen={isInspectionOpen}
        onClose={() => {
          setIsInspectionOpen(false);
          setActiveEquipmentForInspection(null);
        }}
        equipment={activeEquipmentForInspection}
        onCompleteInspection={handleCompleteInspection}
        onViewCertificate={(insp) => {
          setIsInspectionOpen(false);
          setActiveInspectionForView(insp);
          setIsCertificateOpen(true);
        }}
      />

      {/* 4. Official Certificate Viewer & Print Modal */}
      <CertificateViewModal
        isOpen={isCertificateOpen}
        onClose={() => {
          setIsCertificateOpen(false);
          setActiveInspectionForView(null);
        }}
        inspection={activeInspectionForView}
        equipment={
          activeInspectionForView
            ? equipment.find((e) => e.id === activeInspectionForView.assetId)
            : null
        }
      />

      {/* 5. Printable Industrial Asset Barcode Tag Modal */}
      <AssetTagPrintModal
        isOpen={isPrintLabelOpen}
        onClose={() => {
          setIsPrintLabelOpen(false);
          setActiveEquipmentForLabel(null);
        }}
        equipment={activeEquipmentForLabel}
      />
    </div>
  );
}
