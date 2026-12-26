import React, { useMemo } from 'react';
import { generateBarcodePattern } from '../utils/barcode';

interface BarcodeVisualProps {
  value: string;
  width?: 'compact' | 'medium' | 'large';
  showText?: boolean;
  className?: string;
}

export const BarcodeVisual: React.FC<BarcodeVisualProps> = ({
  value,
  width = 'medium',
  showText = true,
  className = '',
}) => {
  const pattern = useMemo(() => generateBarcodePattern(value || 'SAMPLE'), [value]);

  const heightClass = width === 'compact' ? 'h-6' : width === 'large' ? 'h-16' : 'h-10';
  const barUnitWidth = width === 'compact' ? 1.5 : width === 'large' ? 3 : 2;

  const totalWidth = useMemo(() => {
    return pattern.reduce((acc, item) => acc + item.width * barUnitWidth, 0);
  }, [pattern, barUnitWidth]);

  return (
    <div className={`inline-flex flex-col items-center select-none ${className}`}>
      <div
        className={`flex items-stretch bg-white px-2 py-1 rounded border border-slate-200 overflow-hidden ${heightClass}`}
        style={{ width: `${Math.min(totalWidth + 16, 360)}px` }}
      >
        <svg
          viewBox={`0 0 ${totalWidth} 40`}
          className="w-full h-full"
          preserveAspectRatio="none"
        >
          {(() => {
            let currentX = 0;
            return pattern.map((item, idx) => {
              const barW = item.width * barUnitWidth;
              const x = currentX;
              currentX += barW;
              if (!item.isBar) return null;
              return (
                <rect
                  key={idx}
                  x={x}
                  y="0"
                  width={barW}
                  height="40"
                  fill="#0f172a"
                />
              );
            });
          })()}
        </svg>
      </div>
      {showText && (
        <span className="font-mono text-xs tracking-wider text-slate-700 font-semibold mt-1">
          *{value}*
        </span>
      )}
    </div>
  );
};

export const QRCodeVisual: React.FC<{ value: string; size?: number }> = ({ value, size = 80 }) => {
  // Generate deterministic pseudo-matrix based on hash
  const matrix = useMemo(() => {
    const cells = 15;
    const grid: boolean[][] = [];
    let hash = 0;
    for (let i = 0; i < value.length; i++) {
      hash = (hash * 31 + value.charCodeAt(i)) & 0xffffffff;
    }

    for (let r = 0; r < cells; r++) {
      const row: boolean[] = [];
      for (let c = 0; c < cells; c++) {
        // Corner alignment boxes (standard QR pattern)
        const isTopLeft = r < 4 && c < 4;
        const isTopRight = r < 4 && c >= cells - 4;
        const isBottomLeft = r >= cells - 4 && c < 4;

        if (isTopLeft || isTopRight || isBottomLeft) {
          const cornerR = isTopLeft ? r : isTopRight ? r : r - (cells - 4);
          const cornerC = isTopLeft ? c : isTopRight ? c - (cells - 4) : c;
          const isBorder = cornerR === 0 || cornerR === 3 || cornerC === 0 || cornerC === 3;
          const isCenter = cornerR === 1 && cornerC === 1;
          row.push(isBorder || isCenter);
        } else {
          // Semi-random data cells driven by hash
          const val = (Math.sin(hash + r * 17 + c * 29) * 10000) % 1;
          row.push(Math.abs(val) > 0.45);
        }
      }
      grid.push(row);
    }
    return grid;
  }, [value]);

  return (
    <div
      className="bg-white p-1.5 rounded border border-slate-200 inline-block shadow-xs"
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 15 15" className="w-full h-full shape-rendering-crisp">
        {matrix.map((row, r) =>
          row.map((cell, c) =>
            cell ? <rect key={`${r}-${c}`} x={c} y={r} width="1" height="1" fill="#0f172a" /> : null
          )
        )}
      </svg>
    </div>
  );
};
