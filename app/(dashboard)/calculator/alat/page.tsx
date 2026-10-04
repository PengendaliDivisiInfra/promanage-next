import { listAlat } from '@/app/actions/alat';
import { AlatProduktivitasClient } from '@/components/calculator/AlatProduktivitasClient';
import { PageHeader } from '@/components/shared/page-header';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function AlatProduktivitasPage() {
  const result = await listAlat();
  const alatList = result.ok && result.data ? result.data : [];

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/calculator"
          className="inline-flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-700 mb-2"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali ke AHSP
        </Link>
        <PageHeader
          title="Kalkulator Produktivitas Alat"
          description="Hitung Q (m3/jam) dari kapasitas, cycle time, fill factor, dan efisiensi"
        />
      </div>

      <AlatProduktivitasClient alatList={alatList} />
    </div>
  );
}