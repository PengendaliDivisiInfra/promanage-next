import { getHSDList } from '@/app/actions/hsd';
import { PageHeader } from '@/components/shared/page-header';
import { HSDFormDialog } from '@/components/hsd/HSDFormDialog';
import { HSDAlatDetailDialog } from '@/components/hsd/HSDAlatDetailDialog';
import { EmptyState } from '@/components/shared/empty-state';
import { FileSpreadsheet } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function HSDPage() {
  const hsdList = await getHSDList();

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <PageHeader 
          title="Daftar HSD" 
          description="Master Harga Satuan Dasar (Bahan, Upah, Alat)"
        />
        <HSDFormDialog />
      </div>
      
      {hsdList.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm p-8 border">
          <EmptyState 
            title="Belum Ada Data HSD" 
            description="Silakan tambahkan data Harga Satuan Dasar untuk memulai perhitungan AHSP."
            icon={FileSpreadsheet}
          />
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-4 py-3 font-medium">Kategori</th>
                <th className="px-4 py-3 font-medium">Kode</th>
                <th className="px-4 py-3 font-medium">Nama</th>
                <th className="px-4 py-3 font-medium">Satuan</th>
                <th className="px-4 py-3 font-medium text-right">Harga Dasar</th>
                <th className="px-4 py-3 font-medium text-right">Harga Aktual</th>
                <th className="px-4 py-3 font-medium text-center">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {hsdList.map((item: any) => (
                <tr key={item.id} className="border-b last:border-0 hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      item.category === 'Bahan' ? 'bg-blue-100 text-blue-700' :
                      item.category === 'Upah' ? 'bg-green-100 text-green-700' :
                      'bg-orange-100 text-orange-700'
                    }`}>
                      {item.category}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">{item.code}</td>
                  <td className="px-4 py-3 font-medium">{item.name}</td>
                  <td className="px-4 py-3 text-gray-500">{item.unit}</td>
                  <td className="px-4 py-3 text-right font-mono">
                    {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(item.base_price)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-gray-500">
                    {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(item.actual_price)}
                  </td>
                  <td className="px-4 py-3 text-center">
                    {item.category === 'Alat' && (
                      <HSDAlatDetailDialog
                        hsdId={item.id}
                        hsdName={`${item.code} — ${item.name}`}
                      />
                    )}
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