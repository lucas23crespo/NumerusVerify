import type { Metadata } from 'next';
import { VerifyMineducScreen } from '@/components/home/verify-mineduc-screen';
import { PageHeader } from '@/components/shell/page-header';

export const metadata: Metadata = { title: 'Verify vs MINEDUC — Numerus Verify' };

export default function VerifyMineducPage() {
  return (
    <>
      <PageHeader
        breadcrumb={['Portal Cliente', 'Financiamiento', 'Verify vs MINEDUC']}
        title="Verify vs MINEDUC"
        subtitle="Lo que corresponde según Verify contra lo que MINEDUC efectivamente pagó, colegio por colegio."
      />
      <VerifyMineducScreen />
    </>
  );
}
