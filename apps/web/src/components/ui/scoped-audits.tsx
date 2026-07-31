'use client';

import { AUDIT_STATE_LABEL, RECENT_AUDITS } from '@/lib/demo-data';
import { scopeIncludes } from '@/lib/tenant';
import { useTenantScope } from '../shell/tenant-context';
import { Badge } from './badge';
import { Table, Td, Th, Tr } from './table';

/**
 * "Últimas auditorías", filtered to the selected tenant scope.
 *
 * This exists so the switcher is not a decoration. A control that changes a
 * label and nothing else teaches users that the scope indicator cannot be
 * trusted — which, in a product whose seventh rule is tenant isolation, is the
 * worst habit to build.
 *
 * A client component because the scope lives in context; the surrounding page
 * stays a server component.
 */
export function ScopedAudits() {
  const { scope } = useTenantScope();
  const rows = RECENT_AUDITS.filter((audit) => scopeIncludes(scope, audit.rbd));

  if (rows.length === 0) {
    return (
      <p className="py-9 text-center text-[13px] text-text-muted">
        Sin auditorías registradas para este establecimiento en el periodo.
      </p>
    );
  }

  return (
    <Table caption="Últimas auditorías por establecimiento, con su monto y estado de conciliación.">
      <thead>
        <tr>
          <Th>RBD</Th>
          <Th>Colegio</Th>
          <Th numeric>Monto (UF)</Th>
          <Th>Estado</Th>
        </tr>
      </thead>
      <tbody>
        {rows.map((audit) => (
          <Tr key={audit.rbd}>
            <Td numeric className="text-left">
              {audit.rbd}
            </Td>
            <Td>{audit.colegio}</Td>
            <Td numeric>{audit.monto}</Td>
            <Td>
              <Badge tone={audit.estado}>{AUDIT_STATE_LABEL[audit.estado]}</Badge>
            </Td>
          </Tr>
        ))}
      </tbody>
    </Table>
  );
}
