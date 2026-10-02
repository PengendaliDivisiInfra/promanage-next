import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Double-guard: kalau tidak ada user, redirect (meski middleware sudah handle)
  if (!user) {
    redirect('/login');
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-gray-600 mt-1">
            Selamat datang, {user.email}
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>User Info</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="grid grid-cols-2 gap-2 text-sm">
              <span className="text-gray-500">User ID:</span>
              <span className="font-mono">{user.id}</span>

              <span className="text-gray-500">Email:</span>
              <span>{user.email}</span>

              <span className="text-gray-500">Provider:</span>
              <span>{user.app_metadata?.provider || 'unknown'}</span>

              <span className="text-gray-500">Created:</span>
              <span>{new Date(user.created_at).toLocaleString('id-ID')}</span>

              <span className="text-gray-500">Last Sign In:</span>
              <span>
                {user.last_sign_in_at
                  ? new Date(user.last_sign_in_at).toLocaleString('id-ID')
                  : '-'}
              </span>
            </div>
          </CardContent>
        </Card>

        <form action="/auth/signout" method="post">
          <button
            type="submit"
            className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
          >
            Sign Out
          </button>
        </form>
      </div>
    </div>
  );
}