'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/lib/auth';
import { getPendingOrders, getBranches } from '@/lib/api';
import { NiagaPilotLogo } from '@/components/shared/NiagaPilotLogo';

interface NavItem {
  label: string;
  href: string;
  roles: ('owner' | 'cashier')[];
  icon: 'dashboard' | 'pos' | 'inventory' | 'approvals' | 'tax';
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard', roles: ['owner'], icon: 'dashboard' },
  { label: 'Kasir', href: '/pos', roles: ['owner', 'cashier'], icon: 'pos' },
  { label: 'Stok', href: '/inventory', roles: ['owner', 'cashier'], icon: 'inventory' },
  { label: 'Persetujuan', href: '/approvals', roles: ['owner'], icon: 'approvals' },
  { label: 'Pajak', href: '/tax', roles: ['owner'], icon: 'tax' },
];

function NavIcon({ name }: { name: NavItem['icon'] }) {
  const cls = 'w-[22px] h-[22px] shrink-0 fill-none stroke-current [stroke-width:1.8] [stroke-linecap:round] [stroke-linejoin:round]';
  switch (name) {
    case 'dashboard':
      return (
        <svg className={cls} viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3" y="3" width="8" height="8" rx="2" />
          <rect x="13" y="3" width="8" height="5" rx="2" />
          <rect x="13" y="11" width="8" height="10" rx="2" />
          <rect x="3" y="14" width="8" height="7" rx="2" />
        </svg>
      );
    case 'pos':
      return (
        <svg className={cls} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 11h14v9H5z" />
          <path d="M8 11V4h8v7M9 15h.01M12 15h.01M15 15h.01M10.5 7h3" />
        </svg>
      );
    case 'inventory':
      return (
        <svg className={cls} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z" />
          <path d="M4 7.5l8 4.5 8-4.5M12 12v9" />
        </svg>
      );
    case 'approvals':
      return (
        <svg className={cls} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z" />
          <path d="M8.5 12l2.5 2.5 4.5-5" />
        </svg>
      );
    case 'tax':
      return (
        <svg className={cls} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 3h12v18l-3-2-3 2-3-2-3 2z" />
          <path d="M9 14l6-6M9.5 8.5h.01M14.5 13.5h.01" />
        </svg>
      );
  }
}

interface NavigationProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

export function Navigation({ isCollapsed, onToggleCollapse }: NavigationProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const { data: pendingOrders } = useQuery({
    queryKey: ['pending-orders'],
    queryFn: getPendingOrders,
    enabled: user?.role === 'owner',
  });

  const { data: branches } = useQuery({
    queryKey: ['branches'],
    queryFn: getBranches,
    enabled: !!user,
  });

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth >= 1024) setDrawerOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
    };
  }, [drawerOpen]);

  if (!user) return null;

  const allowedItems = NAV_ITEMS.filter((item) => item.roles.includes(user.role));
  const pendingCount = pendingOrders?.length ?? 0;
  const branchCount = branches?.length ?? 0;

  const activeLabel =
    allowedItems.find(
      (item) => pathname === item.href || pathname.startsWith(`${item.href}/`)
    )?.label ??
    (pathname.startsWith('/agent') ? 'Langkah Agen' : 'NiagaPilot');

  const handleLogout = async () => {
    setDrawerOpen(false);
    await logout();
    router.replace('/login');
  };

  const initial = user.name.trim().charAt(0).toUpperCase() || 'N';
  const roleLabel = user.role === 'owner' ? 'Pemilik' : 'Kasir';

  return (
    <>
      {/* Mobile sticky top bar */}
      <header className="lg:hidden sticky top-0 z-20 flex items-center gap-2 bg-forest text-cream px-3 py-2.5">
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-label="Buka menu"
          aria-expanded={drawerOpen}
          className="w-11 h-11 grid place-items-center rounded-[14px] hover:bg-cream/10 active:bg-cream/15 transition-colors"
        >
          <svg
            className="w-[22px] h-[22px] fill-none stroke-current [stroke-width:1.8] [stroke-linecap:round]"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path d="M4 7h16M4 12h16M4 17h10" />
          </svg>
        </button>

        <strong className="flex-1 font-display text-lg font-bold tracking-tight truncate">
          {activeLabel}
        </strong>

        {user.role === 'owner' && (
          <Link
            href="/approvals"
            aria-label={`${pendingCount} pesanan menunggu persetujuan`}
            className="relative w-11 h-11 grid place-items-center rounded-[14px] hover:bg-cream/10 active:bg-cream/15 transition-colors"
          >
            <NavIcon name="approvals" />
            {pendingCount > 0 && (
              <span className="absolute top-1 right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-lime text-ink font-bold text-[11px] leading-[18px] text-center tabular-nums">
                {pendingCount}
              </span>
            )}
          </Link>
        )}
      </header>

      {/* Mobile scrim */}
      <div
        onClick={() => setDrawerOpen(false)}
        aria-hidden="true"
        className={`lg:hidden fixed inset-0 bg-ink/60 z-30 transition-opacity duration-300 ${
          drawerOpen ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'
        }`}
      />

      {/* Sidebar (desktop) & slide-in drawer (mobile) */}
      <nav
        aria-label="Menu utama"
        className={`fixed top-0 bottom-0 left-0 z-40 bg-ink text-cream/80 flex flex-col gap-1 py-5 px-3.5 transition-[transform,width] duration-300 [transition-timing-function:var(--ease)] ${
          drawerOpen
            ? 'translate-x-0 w-[min(290px,82vw)] rounded-r-[24px]'
            : '-translate-x-full w-[min(290px,82vw)] rounded-r-[24px]'
        } lg:translate-x-0 lg:rounded-none ${
          isCollapsed ? 'lg:w-[76px] lg:px-3' : 'lg:w-[232px] lg:px-3.5'
        }`}
      >
        {/* Brand */}
        <div
          className={`flex items-center gap-2.5 text-cream font-display font-bold text-[22px] min-h-[34px] whitespace-nowrap overflow-hidden mb-5 ${
            isCollapsed ? 'lg:justify-center lg:mx-0' : 'mx-2'
          }`}
        >
          <NiagaPilotLogo size={32} />
          <span className={isCollapsed ? 'lg:hidden' : ''}>NiagaPilot</span>
        </div>

        {/* Collapse toggle (desktop only) */}
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={isCollapsed ? 'Lebarkan menu' : 'Ciutkan menu'}
          aria-expanded={!isCollapsed}
          title={isCollapsed ? 'Lebarkan menu' : 'Ciutkan menu'}
          className={`hidden lg:flex items-center gap-3 px-4 py-2.5 rounded-full text-[13px] text-cream/60 hover:text-cream hover:bg-cream/10 min-h-[44px] transition-colors mb-1 ${
            isCollapsed ? 'justify-center px-0' : ''
          }`}
        >
          <svg
            className={`w-[22px] h-[22px] shrink-0 fill-none stroke-current [stroke-width:1.8] [stroke-linecap:round] [stroke-linejoin:round] transition-transform duration-300 ${
              isCollapsed ? 'rotate-180' : ''
            }`}
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <rect x="3" y="4" width="18" height="16" rx="3" />
            <path d="M9 4v16M16 9l-3 3 3 3" />
          </svg>
          <span className={isCollapsed ? 'hidden' : ''}>Ciutkan</span>
        </button>

        {/* Nav Links */}
        <div className="flex flex-col gap-1">
          {allowedItems.map((item) => {
            const isActive =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                title={item.label}
                aria-label={item.label}
                aria-current={isActive ? 'page' : undefined}
                className={`flex items-center gap-3.5 lg:gap-3 px-4 py-3 lg:py-2.5 rounded-full text-base lg:text-[15px] min-h-[48px] lg:min-h-[44px] whitespace-nowrap transition-colors duration-200 ${
                  isActive
                    ? 'bg-cream text-ink font-bold'
                    : 'text-cream/80 hover:text-cream hover:bg-cream/10 font-medium'
                } ${isCollapsed ? 'lg:justify-center lg:px-0' : ''}`}
              >
                <NavIcon name={item.icon} />
                <span className={isCollapsed ? 'lg:hidden' : ''}>{item.label}</span>
                {item.icon === 'approvals' && pendingCount > 0 && (
                  <span
                    className={`ml-auto min-w-[22px] h-[22px] px-1.5 rounded-full bg-lime text-ink font-bold text-xs leading-[22px] text-center tabular-nums ${
                      isCollapsed ? 'lg:hidden' : ''
                    }`}
                  >
                    {pendingCount}
                  </span>
                )}
              </Link>
            );
          })}
        </div>

        {/* Mobile user info */}
        <div className="lg:hidden flex items-center gap-3 mt-auto pt-4 px-2 pb-3 border-t border-cream/15 text-cream">
          <span className="w-10 h-10 rounded-full bg-lime text-ink grid place-items-center font-display font-bold text-[17px] shrink-0">
            {initial}
          </span>
          <span className="min-w-0">
            <b className="block text-sm font-semibold truncate">{user.name}</b>
            <small className="block text-xs text-cream/65">
              {roleLabel} · {branchCount} cabang
            </small>
          </span>
        </div>

        {/* Logout */}
        <button
          type="button"
          onClick={handleLogout}
          title="Keluar"
          aria-label="Keluar"
          className={`flex items-center gap-3.5 lg:gap-3 px-4 py-3 lg:py-2.5 rounded-full text-[15px] text-cream/75 hover:text-cream hover:bg-cream/10 min-h-[44px] whitespace-nowrap transition-colors lg:mt-auto ${
            isCollapsed ? 'lg:justify-center lg:px-0' : ''
          }`}
        >
          <svg
            className="w-[22px] h-[22px] shrink-0 fill-none stroke-current [stroke-width:1.8] [stroke-linecap:round] [stroke-linejoin:round]"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9" />
          </svg>
          <span className={isCollapsed ? 'lg:hidden' : ''}>Keluar</span>
        </button>
      </nav>
    </>
  );
}
