'use client';

import { useAuth } from '@/lib/auth-context';
import { LogOut, User } from 'lucide-react';
import { useRouter } from 'next/navigation';

export const Header = () => {
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <header className="sticky top-0 z-50 bg-card border-b border-border">
      <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex-1">
          <h1 className="text-sm font-semibold text-muted-foreground">Selamat datang,</h1>
          <h2 className="text-xl font-bold text-foreground">{user?.name || 'User'}</h2>
        </div>
        <div className="flex items-center gap-2">
          <button className="p-2 hover:bg-secondary rounded-lg transition-colors">
            <User size={20} className="text-foreground" />
          </button>
          <button
            onClick={handleLogout}
            className="p-2 hover:bg-secondary rounded-lg transition-colors"
            title="Logout"
          >
            <LogOut size={20} className="text-foreground" />
          </button>
        </div>
      </div>
    </header>
  );
};
