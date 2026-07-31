import type { ReactNode } from 'react';
import { PageHeader } from './page-header';
import { SettingsNav } from './settings-nav';

/**
 * The settings shell: full-width header, then a two-column body with the
 * sub-navigation on the left.
 *
 * This is a component rather than a `layout.tsx` because the header sits
 * *above* the two columns and its text changes per screen — a layout can only
 * wrap its children, so it cannot put page-specific content there.
 */
export function SettingsPage({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <>
      <PageHeader breadcrumb={['Configuración', title]} title={title} subtitle={subtitle} />
      <div className="grid gap-4 xl:grid-cols-[236px_1fr]">
        <SettingsNav />
        <div className="flex min-w-0 flex-col gap-4">{children}</div>
      </div>
    </>
  );
}

/** A row of "label + hint" on the left and a control on the right. */
export function SettingRow({
  label,
  hint,
  control,
}: {
  label: string;
  hint: string;
  control: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-6 border-b border-white/6 py-4 last:border-b-0">
      <div className="min-w-0">
        <p className="text-[13.5px] font-semibold text-text-strong">{label}</p>
        <p className="mt-0.5 text-[12px] text-text-muted">{hint}</p>
      </div>
      {control}
    </div>
  );
}

/** A save bar pinned to the end of a settings screen. */
export function SaveBar({ children }: { children: ReactNode }) {
  return <div className="flex justify-end gap-2.5 pt-1">{children}</div>;
}
