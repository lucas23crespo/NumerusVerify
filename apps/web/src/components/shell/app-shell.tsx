'use client';

import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { CONSOLA_NAV, isConsolaActive } from '@/lib/consola-navigation';
import { isActive, NAV_GROUPS } from '@/lib/navigation';
import { SESSION_USER } from '@/lib/session';
import type { AreaId } from '@/lib/tenant';
import { AppSidebar } from './app-sidebar';
import { AppTopbar } from './app-topbar';
import { PageTransition } from './page-transition';
import { useSidebar } from './sidebar-context';

/**
 * Everything an area needs to draw its shell. The two areas differ ONLY here —
 * tree, matcher, labels — and never share a tree (CLAUDE.md §6.4b).
 */
const AREA = {
  portal: {
    tree: NAV_GROUPS,
    isActive,
    sectionLabel: 'Espacio de trabajo',
    homeHref: '/resumen',
    workspace: 'Portal Cliente',
  },
  consola: {
    tree: CONSOLA_NAV,
    isActive: isConsolaActive,
    sectionLabel: 'Consola',
    homeHref: '/consola',
    workspace: 'Consola Numerus',
  },
} as const;

/**
 * The frame of the approved home: a floating black rail fixed to the left and
 * a content column that keeps its width in step with the rail. A client
 * component only because the column's offset depends on the collapse; the
 * pages under `children` stay server components.
 */
export function AppShell({ area, children }: { area: AreaId; children: ReactNode }) {
  const { collapsed, ready } = useSidebar();
  const config = AREA[area];
  const user = SESSION_USER[area];

  return (
    <>
      <AppSidebar
        tree={config.tree}
        isActive={config.isActive}
        sectionLabel={config.sectionLabel}
        homeHref={config.homeHref}
        user={user}
      />
      <main
        className={cn(
          'relative z-1 max-w-[1720px] pr-[30px] pb-7 pl-7 max-md:px-4',
          collapsed ? 'md:ml-[82px]' : 'md:ml-[280px]',
          // Withheld until the stored preference is in, so a collapsed rail
          // does not animate open and shut on every reload.
          ready && 'transition-[margin-left] duration-200 ease-out',
        )}
      >
        <AppTopbar
          tree={config.tree}
          isActive={config.isActive}
          homeHref={config.homeHref}
          workspace={config.workspace}
          user={user}
        />
        <PageTransition>{children}</PageTransition>
      </main>
    </>
  );
}
