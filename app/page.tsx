import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle2, BarChart3, Calculator, Calendar, ShieldCheck, Users } from 'lucide-react';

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
              <Link href="#about" className="text-sm font-medium text-gray-600 hover:text-gray-900">Tentang</Link>
              <Link href="/login">
                <Button variant="outline" size="sm">Masuk</Button>
              </Link>
              <Link href="/login">
                <Button size="sm">Mulai Sekarang</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-20 md:py-32 bg-gradient-to-b from-blue-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 bg-green-100 text-green-700 px-4 py-1 rounded-full text-sm font-medium mb-6">
            <CheckCircle2 className="h-4 w-4" /> 100% Gratis untuk Selamanya
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold text-gray-900 tracking-tight mb-6">
            Kelola Proyek Konstruksi <br className="hidden md:block" />
            <span className="text-blue-600">Lebih Cerdas & Terukur</span>
          </h1>
          <p className="text-lg md:text-xl text-gray-600 max-w-3xl mx-auto mb-10">
            Platform terintegrasi untuk penjadwalan (CPM), Gantt Chart, Kurva S, EVM, dan perhitungan AHSP sesuai standar SE DJBK 68/2024. Tanpa biaya, tanpa batasan.
          </p>
          <div className="flex justify-center gap-4">
            <Link href="/login">
              <Button size="lg" className="h-12 px-8 text-lg">Mulai Sekarang - Gratis</Button>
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

      {/* About / Multi-User Section */}
      <section id="about" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Multi-User Tanpa Batas</h2>
              <p className="text-lg text-gray-600 mb-6">
                ProManage dirancang untuk kolaborasi tim. Setiap anggota tim bisa mendaftar dengan akun Google mereka sendiri, dan langsung terhubung ke organisasi Anda.
              </p>
              <ul className="space-y-4">
                {[
                  'Login cepat dengan Google OAuth',
                  'Setiap user punya data terisolasi (aman)',
                  'Kolaborasi real-time antar anggota tim',
                  'Tidak ada batasan jumlah user',
                ].map((item) => (
                  <li key={item} className="flex items-center gap-3">
                    <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0" />
                    <span className="text-gray-700">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex justify-center">
              <div className="w-32 h-32 bg-blue-100 rounded-full flex items-center justify-center">
                <Users className="h-16 w-16 text-blue-600" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-blue-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">Siap Memulai?</h2>
          <p className="text-lg text-blue-100 mb-8">
            Daftar sekarang dan rasakan kemudahan mengelola proyek konstruksi Anda.
          </p>
          <Link href="/login">
            <Button size="lg" variant="secondary" className="h-12 px-8 text-lg">
              Masuk dengan Google
            </Button>
          </Link>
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
          <p className="text-gray-400 text-sm">© 2026 ProManage. Free for everyone.</p>
        </div>
      </footer>
    </div>
  );
}