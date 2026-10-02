'use client';

import { useState, useTransition } from 'react';
import { createCheckoutSession } from '@/app/actions/stripe';
import { PageHeader } from '@/components/shared/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function BillingPage() {
  const [isPending, startTransition] = useTransition();

  const handleSubscribe = () => {
    startTransition(async () => {
      const result = await createCheckoutSession();
      if (result.ok && result.url) {
        window.location.href = result.url;
      } else {
        toast.error(result.error || 'Gagal memulai pembayaran');
      }
    });
  };

  return (
    <div className="p-6 space-y-6">
      <PageHeader 
        title="Billing & Subscription" 
        description="Kelola langganan dan metode pembayaran Anda" 
      />

      <div className="grid md:grid-cols-2 gap-6 max-w-4xl">
        {/* Paket Starter (Current) */}
        <Card className="border-2">
          <CardHeader>
            <CardTitle className="text-2xl">Starter</CardTitle>
            <p className="text-gray-600">Paket Anda saat ini</p>
            <div className="text-4xl font-bold mt-4">Rp 0<span className="text-lg font-normal text-gray-500">/bulan</span></div>
          </CardHeader>
          <CardContent className="space-y-4">
            <ul className="space-y-2">
              {['1 Proyek Aktif', 'Task Management', 'Gantt Chart Dasar', 'Export PDF/Excel'].map((item) => (
                <li key={item} className="flex items-center gap-2 text-sm text-gray-600">
                  <CheckCircle2 className="h-4 w-4 text-green-500" /> {item}
                </li>
              ))}
            </ul>
            <Button className="w-full" variant="outline" disabled>Paket Aktif</Button>
          </CardContent>
        </Card>

        {/* Paket Professional */}
        <Card className="border-2 border-blue-600 shadow-xl">
          <CardHeader>
            <CardTitle className="text-2xl">Professional</CardTitle>
            <p className="text-gray-600">Tingkatkan produktivitas tim</p>
            <div className="text-4xl font-bold mt-4">Rp 499K<span className="text-lg font-normal text-gray-500">/bulan</span></div>
          </CardHeader>
          <CardContent className="space-y-4">
            <ul className="space-y-2">
              {['Unlimited Proyek', 'CPM Scheduler', 'S-Curve & EVM', 'AHSP & HSD Compliance', 'Priority Support'].map((item) => (
                <li key={item} className="flex items-center gap-2 text-sm text-gray-600">
                  <CheckCircle2 className="h-4 w-4 text-green-500" /> {item}
                </li>
              ))}
            </ul>
            <Button 
              className="w-full" 
              onClick={handleSubscribe} 
              disabled={isPending}
            >
              {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Berlangganan Sekarang
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}