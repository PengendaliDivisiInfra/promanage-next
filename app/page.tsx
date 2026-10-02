import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle2, BarChart3, Calculator, Calendar, ShieldCheck } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Navbar */}
      <nav className="border-b bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xl">P</span>
              </div>
              <span className="font-bold text-xl text-gray-900">ProManage</span>
            </div>
            <div className="hidden md:flex items-center gap-8">
              <Link href="#features" className="text-sm font-medium text-gray-600 hover:text-gray-900">Fitur</Link>
              <Link href="#pricing" className="text-sm font-medium text-gray-600 hover:text-gray-900">Harga</Link>
              <Link href="/login">
                <Button variant="outline" size="sm">Masuk</Button>
              </Link>
              <Link href="/login">
                <Button size="sm">Mulai Gratis</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-20 md:py-32 bg-gradient-to-b from-blue-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-6xl font-extrabold text-gray-900 tracking-tight mb-6">
            Kelola Proyek Konstruksi <br className="hidden md:block" />
            <span className="text-blue-600">Lebih Cerdas & Terukur</span>
          </h1>
          <p className="text-lg md:text-xl text-gray-600 max-w-3xl mx-auto mb-10">
            Platform terintegrasi untuk penjadwalan (CPM), Gantt Chart, Kurva S, EVM, dan perhitungan AHSP sesuai standar SE DJBK 68/2024.
          </p>
          <div className="flex justify-center gap-4">
            <Link href="/login">
              <Button size="lg" className="h-12 px-8 text-lg">Coba Gratis Sekarang</Button>
            </Link>
            <Link href="#features">
              <Button variant="outline" size="lg" className="h-12 px-8 text-lg">Lihat Fitur</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Fitur Unggulan</h2>
            <p className="text-lg text-gray-600">Semua yang Anda butuhkan untuk manajemen proyek konstruksi modern.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                  <Calendar className="h-6 w-6 text-blue-600" />
                </div>
                <CardTitle>CPM Scheduler</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">Hitung jalur kritis, ES/EF, LS/LF, dan slack secara otomatis dengan akurasi tinggi.</p>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                  <BarChart3 className="h-6 w-6 text-green-600" />
                </div>
                <CardTitle>Gantt Chart & S-Curve</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">Visualisasi jadwal interaktif dan kurva S untuk memantau progress proyek secara real-time.</p>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
                  <Calculator className="h-6 w-6 text-orange-600" />
                </div>
                <CardTitle>AHSP & HSD</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">Kalkulator AHSP lengkap dengan Master HSD dan compliance SE DJBK 68/2024.</p>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                  <ShieldCheck className="h-6 w-6 text-purple-600" />
                </div>
                <CardTitle>EVM Dashboard</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">Pantau kinerja proyek dengan metrik SPI, CPI, EAC, dan VAC secara instan.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Harga Terjangkau</h2>
            <p className="text-lg text-gray-600">Pilih paket yang sesuai dengan kebutuhan tim Anda.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {/* Starter */}
            <Card className="border shadow-md">
              <CardHeader>
                <CardTitle className="text-2xl">Starter</CardTitle>
                <p className="text-gray-600">Untuk individu & freelancer</p>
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
                <Link href="/login" className="block"><Button className="w-full" variant="outline">Mulai Gratis</Button></Link>
              </CardContent>
            </Card>
            {/* Professional */}
            <Card className="border-2 border-blue-600 shadow-xl relative">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-blue-600 text-white px-4 py-1 rounded-full text-sm font-medium">Paling Populer</div>
              <CardHeader>
                <CardTitle className="text-2xl">Professional</CardTitle>
                <p className="text-gray-600">Untuk kontraktor & konsultan</p>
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
                <Link href="/login" className="block"><Button className="w-full">Pilih Professional</Button></Link>
              </CardContent>
            </Card>
            {/* Enterprise */}
            <Card className="border shadow-md">
              <CardHeader>
                <CardTitle className="text-2xl">Enterprise</CardTitle>
                <p className="text-gray-600">Untuk perusahaan besar</p>
                <div className="text-4xl font-bold mt-4">Custom</div>
              </CardHeader>
              <CardContent className="space-y-4">
                <ul className="space-y-2">
                  {['Semua Fitur Professional', 'Multi-User & Role', 'API Access', 'Custom Integration', 'Dedicated Support'].map((item) => (
                    <li key={item} className="flex items-center gap-2 text-sm text-gray-600">
                      <CheckCircle2 className="h-4 w-4 text-green-500" /> {item}
                    </li>
                  ))}
                </ul>
                <Link href="/login" className="block"><Button className="w-full" variant="outline">Hubungi Sales</Button></Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center">
          <div className="flex items-center gap-2 mb-4 md:mb-0">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xl">P</span>
            </div>
            <span className="font-bold text-xl">ProManage</span>
          </div>
          <p className="text-gray-400 text-sm">© 2026 ProManage. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}