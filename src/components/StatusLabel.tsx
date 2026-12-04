import { AlertTriangle, CheckCircle2, OctagonAlert } from 'lucide-react';
import { StockStatusLevel } from '../types/inventory';

interface StatusLabelProps {
  level: StockStatusLevel;
  label?: string;
}

export function StatusLabel({ level, label }: StatusLabelProps) {
  if (level === 'sufficient') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#11693A] whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{label || 'Sufficient stock'}</span>
      </span>
    );
  }

  if (level === 'low') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B56A14] whitespace-nowrap">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{label || 'Low stock'}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A62121] whitespace-nowrap">
      <OctagonAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{label || 'Expired or critical'}</span>
    </span>
  );
}
