import { getCalculatorRows } from '@/app/actions/calculator';
import { PageHeader } from '@/components/shared/page-header';
import { CalculatorFormDialog } from '@/components/calculator/CalculatorFormDialog';
import { EmptyState } from '@/components/shared/empty-state';
import { Calculator } from 'lucide-react';

export default async function CalculatorPage() {
  const rows = await getCalculatorRows();

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <PageHeader 
          title="Calculator AHSP" 
          description="Analisis Harga Satuan Pekerjaan dan Estimasi Biaya"
        />
        <CalculatorFormDialog />
      </div>
      
      {rows.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm p-8 border">
          <EmptyState 
            title="Belum Ada Baris Kalkulasi" 
            description="Silakan tambahkan baris baru untuk mulai menghitung AHSP."
            icon={Calculator}
          />
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-4 py-3 font-medium">WBS</th>
                <th className="px-4 py-3 font-medium">Kode AHSP</th>
                <th className="px-4 py-3 font-medium">Deskripsi</th>
                <th className="px-4 py-3 font-medium">Satuan</th>
                <th className="px-4 py-3 font-medium text-right">Volume</th>
                <th className="px-4 py-3 font-medium text-right">Harga Satuan</th>
                <th className="px-4 py-3 font-medium text-right">Total Harga</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((item: any) => (
                <tr key={item.id} className="border-b last:border-0 hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono text-xs">{item.wbs || '-'}</td>
                  <td className="px-4 py-3 font-mono text-xs">{item.ahsp_code || '-'}</td>
                  <td className="px-4 py-3 font-medium">{item.description}</td>
                  <td className="px-4 py-3 text-gray-500">{item.unit}</td>
                  <td className="px-4 py-3 text-right font-mono">{item.volume}</td>
                  <td className="px-4 py-3 text-right font-mono">
                    {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(item.unit_price)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-bold text-blue-600">
                    {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(item.total_price)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}