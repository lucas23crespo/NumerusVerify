'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { ChevronDownIcon } from '@/components/ui/icons';
import { cn } from '@/lib/cn';
import { isActive, isGroupActive, type NavGroup } from '@/lib/navigation';
import { NAV_ICON } from './nav-icons';

/**
 * The Portal Cliente's accordion navigation.
 *
 * The mockups draw this as `div.acc-header` / `div.acc-item` with
 * `cursor: pointer` and no `href` anywhere. That is not navigation: it cannot
 * be tabbed to, middle-clicked, opened in a new tab, or announced as a link.
 * Here a group that owns a route is a `<Link>`, a group that owns children is a
 * `<button aria-expanded>` controlling a labelled region, and every child is a
 * real `<Link>` carrying `aria-current`.
 *
 * Open state is local and deliberately not persisted. What the user wants open
 * is almost always "the section I am in", and that is derivable from the route;
 * a remembered set of panels mostly serves to hide the page you just navigated
 * to. Manual toggling still works and survives until the route changes.
 *
 * Collapsed, the accordion degrades to the icon rail in `SidebarRail`. This
 * component is only rendered expanded.
 */
export function SidebarAccordion({ groups }: { groups: readonly NavGroup[] }) {
  const pathname = usePathname();

  /**
   * Which groups the user has opened by hand, and where they were when they did
   * it. The route's own group is always open on top of this, so the set only
   * ever has to remember the extras.
   *
   * The route is stored WITH the set rather than reset from an effect: opened
   * panels are derived state, and deriving them during render means the rail
   * never paints one frame of stale panels the way an effect-based reset does.
   */
  const [manual, setManual] = useState<{ path: string; groups: readonly string[] }>({
    path: pathname,
    groups: [],
  });

  // Navigating away discards the hand-opened set — arriving somewhere new is
  // exactly when it should fall away and leave the destination's own group.
  const opened = manual.path === pathname ? manual.groups : [];

  return (
    <ul className="flex flex-col gap-0.5">
      {groups.map((group) => {
        const Icon = NAV_ICON[group.icon];
        const active = isGroupActive(group, pathname);

        // A group is either a destination or a container, never both.
        if (!group.items) {
          const href = group.href ?? '/';
          return (
            <li key={group.label}>
              <Link
                href={href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex items-center gap-2.5 rounded-control px-2.5 py-2 text-[13.5px] transition-colors',
                  active
                    ? 'bg-brand-wash font-semibold text-text-strong'
                    : 'font-medium text-text-muted hover:bg-surface-hover hover:text-text-strong',
                )}
              >
                <Icon
                  width="16"
                  height="16"
                  aria-hidden="true"
                  className={cn('shrink-0', active ? 'text-brand-ink' : 'text-text-faint')}
                />
                {group.label}
              </Link>
            </li>
          );
        }

        const open = active || opened.includes(group.label);
        const panelId = `nav-group-${group.label.toLowerCase().replace(/[^a-z]+/g, '-')}`;

        return (
          <li key={group.label}>
            <button
              type="button"
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() =>
                setManual({
                  path: pathname,
                  groups: opened.includes(group.label)
                    ? opened.filter((label) => label !== group.label)
                    : [...opened, group.label],
                })
              }
              className={cn(
                'flex w-full cursor-pointer items-center gap-2.5 rounded-control px-2.5 py-2',
                'text-[13.5px] transition-colors',
                active
                  ? 'font-semibold text-text-strong'
                  : 'font-medium text-text-muted hover:bg-surface-hover hover:text-text-strong',
              )}
            >
              <Icon
                width="16"
                height="16"
                aria-hidden="true"
                className={cn('shrink-0', active ? 'text-brand-ink' : 'text-text-faint')}
              />
              <span className="min-w-0 flex-1 text-left">{group.label}</span>
              <ChevronDownIcon
                width="13"
                height="13"
                aria-hidden="true"
                className={cn(
                  'shrink-0 text-text-faint transition-transform duration-150',
                  open && 'rotate-180',
                )}
              />
            </button>

            {/* `hidden` rather than unmounting: the children stay in the
                accessibility tree's document order and in-page find still
                reaches them. */}
            <ul
              id={panelId}
              hidden={!open}
              // The rail's own left padding plus the dot's column, so children
              // hang under their parent's label rather than under its dot.
              className="mt-0.5 mb-1 ml-[15px] flex flex-col gap-0.5 border-l border-border pl-2.5"
            >
              {group.items.map((item) => {
                const itemActive = isActive(item.href, pathname);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={itemActive ? 'page' : undefined}
                      className={cn(
                        'relative flex items-center gap-2 rounded-control px-2.5 py-1.5',
                        'text-[12.5px] transition-colors',
                        itemActive
                          ? 'bg-brand-wash font-semibold text-text-strong'
                          : 'font-medium text-text-muted hover:bg-surface-hover hover:text-text-strong',
                      )}
                    >
                      {/* The current page is marked three ways over: this rule,
                          the weight, and `aria-current`. Never the fill alone. */}
                      {itemActive && (
                        <span
                          aria-hidden="true"
                          className="absolute top-1/2 -left-[11px] h-[14px] w-[2px] -translate-y-1/2 rounded-r-full bg-brand-lift"
                        />
                      )}
                      {item.label}
                      {/* Says plainly which destinations are not designed yet,
                          rather than letting the demo dead-end without warning. */}
                      {!item.hasMockup && (
                        <span
                          title="Pantalla pendiente de diseño"
                          className="ml-auto size-1 shrink-0 rounded-full bg-text-faint"
                        >
                          <span className="sr-only">Pantalla pendiente de diseño</span>
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </li>
        );
      })}
    </ul>
  );
}
