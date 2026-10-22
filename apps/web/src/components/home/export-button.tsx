'use client';

import type { ReactNode } from 'react';
import { DownloadIcon } from '../ui/icons';

/**
 * Downloads what the screen shows as CSV. The rows arrive already formatted
 * from the same derivations the cards use, so the file and the screen cannot
 * disagree. Built in the browser; nothing is sent anywhere.
 */
export function ExportButton({
  filename,
  rows,
  label = 'Exportar resumen',
}: {
  filename: string;
  rows: readonly (readonly (string | number)[])[];
  label?: string;
}) {
  function download() {
    const csv = rows
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(';'))
      .join('\n');
    // The BOM makes Excel read the accents correctly.
    const blob = new Blob([`﻿${csv}`], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <button
      type="button"
      onClick={download}
      className="inline-flex cursor-pointer items-center gap-[9px] rounded-[24px] border border-brand bg-brand px-4 py-[11px] text-[15px] whitespace-nowrap text-white shadow-[inset_0_1px_0_#ffffff30,0_6px_16px_#2057ed30] transition-colors hover:bg-brand-deep"
    >
      <DownloadIcon width="15" height="15" aria-hidden="true" />
      {label}
    </button>
  );
}

/** The outlined capsule beside it: the period, and other static context. */
export function ControlChip({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-[9px] rounded-[24px] border border-border bg-surface px-4 py-[11px] text-[15px] whitespace-nowrap text-text">
      {icon}
      {children}
    </span>
  );
}
