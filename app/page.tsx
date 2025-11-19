'use client';

import { ProtectedRoute } from '@/components/protected-route';
import { Header } from '@/components/header';
import { BottomNav } from '@/components/bottom-nav';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PiggyBank, Wallet, TrendingUp } from 'lucide-react';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { apiService } from '@/lib/api-service';

interface Activity {
  id: string;
  type: 'simpanan' | 'pinjaman';
  action: string;
  amount?: number;
  status?: string;
  date: string;
}

export default function Home() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loadingActivities, setLoadingActivities] = useState(true);

  useEffect(() => {
    fetchActivities();
  }, []);

  const fetchActivities = async () => {
    try {
      setLoadingActivities(true);
      
      // Fetch simpanan
      const simpananRes = await apiService.getSimpananList();
      let simpananList = [];
      if (simpananRes.success && simpananRes.data) {
        simpananList = simpananRes.data;
      } else if ((simpananRes as any).simpanan && Array.isArray((simpananRes as any).simpanan)) {
        simpananList = (simpananRes as any).simpanan;
      }

      // Fetch pinjaman
      const pinjamanRes = await apiService.getPinjamanList();
      let pinjamanList = [];
      if (pinjamanRes.success && pinjamanRes.data) {
        pinjamanList = pinjamanRes.data;
      } else if ((pinjamanRes as any).pinjaman && Array.isArray((pinjamanRes as any).pinjaman)) {
        pinjamanList = (pinjamanRes as any).pinjaman;
      }

      // Combine and format activities
      const allActivities: Activity[] = [];

      // Add simpanan activities
      simpananList.forEach((item: any) => {
        allActivities.push({
          id: item.id,
          type: 'simpanan',
          action: 'Simpanan baru dibuat',
          amount: item.nominal_simpanan,
          status: item.status,
          date: item.created_at,
        });
      });

      // Add pinjaman activities
      pinjamanList.forEach((item: any) => {
        let action = 'Pinjaman baru dibuat';
        if (item.status === 'disetujui') action = 'Pinjaman disetujui';
        if (item.status === 'ditolak') action = 'Pinjaman ditolak';
        if (item.status === 'dokumen_diupload') action = 'Dokumen pinjaman diupload';

        allActivities.push({
          id: item.id,
          type: 'pinjaman',
          action: action,
          amount: item.jumlah_pinjaman,
          status: item.status,
          date: item.created_at,
        });
      });

      // Sort by date (newest first)
      allActivities.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

      // Take only last 5
      setActivities(allActivities.slice(0, 5));
    } catch (error) {
      console.error('Error fetching activities:', error);
      setActivities([]);
    } finally {
      setLoadingActivities(false);
    }
  };

  const getStatusColor = (type: string, status?: string) => {
    if (type === 'simpanan') return 'text-green-600';
    if (status === 'disetujui') return 'text-green-600';
    if (status === 'ditolak') return 'text-red-600';
    if (status === 'dokumen_diupload') return 'text-yellow-600';
    return 'text-blue-600';
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-background pb-28">
        <Header />

        <main className="max-w-2xl mx-auto px-4 py-6 space-y-6">
          {/* Quick Actions */}
          <section className="space-y-4">
            <h3 className="text-lg font-semibold text-foreground">Menu Utama</h3>
            <div className="grid grid-cols-2 gap-4">
              {/* Simpanan Card */}
              <Link href="/simpanan">
                <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer h-full">
                  <div className="flex flex-col items-center text-center gap-3">
                    <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                      <PiggyBank size={24} className="text-primary" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground">Simpanan</h4>
                      <p className="text-xs text-muted-foreground mt-1">Mulai menabung</p>
                    </div>
                  </div>
                </Card>
              </Link>

              {/* Pinjaman Card */}
              <Link href="/pinjaman">
                <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer h-full">
                  <div className="flex flex-col items-center text-center gap-3">
                    <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                      <Wallet size={24} className="text-primary" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground">Pinjaman</h4>
                      <p className="text-xs text-muted-foreground mt-1">Ajukan pinjaman</p>
                    </div>
                  </div>
                </Card>
              </Link>
            </div>
          </section>

          {/* Recent Activity */}
          <section className="space-y-4">
            <h3 className="text-lg font-semibold text-foreground">Aktivitas Terbaru</h3>
            <Card className="p-6">
              {loadingActivities ? (
                <p className="text-center text-muted-foreground text-sm">Memuat aktivitas...</p>
              ) : activities.length === 0 ? (
                <p className="text-center text-muted-foreground text-sm">Belum ada aktivitas</p>
              ) : (
                <div className="space-y-3">
                  {activities.map((activity) => (
                    <div key={activity.id} className="flex items-start justify-between pb-3 border-b last:border-0">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-foreground">{activity.action}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className={`text-xs font-semibold ${getStatusColor(activity.type, activity.status)}`}>
                            {activity.type === 'simpanan' ? '💰 Simpanan' : '📋 Pinjaman'}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {new Date(activity.date).toLocaleDateString('id-ID')}
                          </span>
                        </div>
                      </div>
                      {activity.amount && (
                        <div className="text-right">
                          <p className="text-sm font-semibold text-foreground">
                            Rp {activity.amount.toLocaleString('id-ID')}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </section>
        </main>

        <BottomNav />
      </div>
    </ProtectedRoute>
  );
}
