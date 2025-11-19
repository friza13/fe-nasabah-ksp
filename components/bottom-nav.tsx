'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { PiggyBank, Wallet } from 'lucide-react';

export const BottomNav = () => {
  const pathname = usePathname();

  const isActive = (path: string) => pathname === path;

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border flex items-center justify-around h-20 max-w-2xl mx-auto w-full">
      <Link
        href="/simpanan"
        className={`flex flex-col items-center justify-center gap-1 py-3 px-6 flex-1 transition-colors ${
          isActive('/simpanan')
            ? 'text-primary'
            : 'text-muted-foreground hover:text-foreground'
        }`}
      >
        <PiggyBank size={24} />
        <span className="text-xs font-medium">Simpanan</span>
      </Link>
      <Link
        href="/pinjaman"
        className={`flex flex-col items-center justify-center gap-1 py-3 px-6 flex-1 transition-colors ${
          isActive('/pinjaman')
            ? 'text-primary'
            : 'text-muted-foreground hover:text-foreground'
        }`}
      >
        <Wallet size={24} />
        <span className="text-xs font-medium">Pinjaman</span>
      </Link>
    </nav>
  );
};
