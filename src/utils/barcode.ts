// Realistic Code 128 barcode stripe simulator generator
export function generateBarcodePattern(text: string): { width: number; isBar: boolean }[] {
  // Deterministic pattern generator based on character codes
  const pattern: { width: number; isBar: boolean }[] = [];
  
  // Start pattern (always a quiet zone then standard 3 bars)
  pattern.push({ width: 2, isBar: true });
  pattern.push({ width: 1, isBar: false });
  pattern.push({ width: 2, isBar: true });
  pattern.push({ width: 3, isBar: false });
  pattern.push({ width: 1, isBar: true });

  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    // Generate 6 alternating bars and spaces per character
    const b1 = (code % 3) + 1;
    const s1 = ((code >> 1) % 3) + 1;
    const b2 = ((code >> 2) % 3) + 1;
    const s2 = ((code >> 3) % 2) + 1;
    const b3 = ((code >> 4) % 3) + 1;
    const s3 = ((code >> 5) % 2) + 1;

    pattern.push({ width: b1, isBar: true });
    pattern.push({ width: s1, isBar: false });
    pattern.push({ width: b2, isBar: true });
    pattern.push({ width: s2, isBar: false });
    pattern.push({ width: b3, isBar: true });
    pattern.push({ width: s3, isBar: false });
  }

  // Stop pattern
  pattern.push({ width: 2, isBar: true });
  pattern.push({ width: 3, isBar: false });
  pattern.push({ width: 3, isBar: true });
  pattern.push({ width: 1, isBar: false });
  pattern.push({ width: 1, isBar: true });
  pattern.push({ width: 1, isBar: false });
  pattern.push({ width: 2, isBar: true });

  return pattern;
}

// Audio Feedback using Web Audio API
export function playScannerBeep(isSuccess = true) {
  try {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    
    if (isSuccess) {
      // Crisp 1800Hz industrial barcode beep
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1900, ctx.currentTime);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.12);
    } else {
      // Lower warning double-buzz
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(320, ctx.currentTime);
      gain.gain.setValueAtTime(0.18, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.25);
    }
  } catch (e) {
    // Audio contexts may be blocked before interaction, safely ignore
  }
}

export function formatCategory(cat: string): string {
  switch (cat) {
    case 'lifting_equipment':
      return 'Lifting Equipment';
    case 'lifting_accessory':
      return 'Lifting Accessory';
    case 'scaffolding':
      return 'Scaffolding & Works';
    case 'heavy_machinery':
      return 'Mobile Machinery';
    case 'pressure_vessel':
      return 'Pressure Vessel';
    default:
      return cat;
  }
}

export function getStatusBadge(status: string): { label: string; bg: string; text: string; border: string } {
  switch (status) {
    case 'fit_for_use':
      return { label: 'Certified / Fit for Use', bg: 'bg-emerald-50', text: 'text-emerald-800', border: 'border-emerald-200' };
    case 'under_inspection':
      return { label: 'Under Inspection', bg: 'bg-amber-50', text: 'text-amber-800', border: 'border-amber-200' };
    case 'rejected':
      return { label: 'Rejected / Defective', bg: 'bg-rose-50', text: 'text-rose-800', border: 'border-rose-200' };
    case 'quarantined':
      return { label: 'Quarantined (Unsafe)', bg: 'bg-red-100', text: 'text-red-900', border: 'border-red-300' };
    case 'decommissioned':
      return { label: 'Decommissioned', bg: 'bg-zinc-100', text: 'text-zinc-700', border: 'border-zinc-200' };
    default:
      return { label: status, bg: 'bg-slate-100', text: 'text-slate-800', border: 'border-slate-200' };
  }
}
