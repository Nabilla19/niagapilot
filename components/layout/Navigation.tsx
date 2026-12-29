'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';

interface NavItem {
  label: string;
  href: string;
  roles: ('owner' | 'cashier')[];
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard', roles: ['owner'] },
  { label: 'Kasir', href: '/pos', roles: ['owner', 'cashier'] },
  { label: 'Stok', href: '/inventory', roles: ['owner', 'cashier'] },
  { label: 'Persetujuan', href: '/approvals', roles: ['owner'] },
  { label: 'Pajak', href: '/tax', roles: ['owner'] },
];

export function Navigation() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  if (!user) return null;

  const allowedItems = NAV_ITEMS.filter((item) =>
    item.roles.includes(user.role)
  );

  const handleLogout = async () => {
    await logout();
    router.replace('/login');
  };

  return (
    <>
      {/* Mobile: bar bawah */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-bg border-t border-line z-10">
        <div className="flex">
          {allowedItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex-1 py-3 text-center text-sm font-medium transition-colors ${
                  isActive
                    ? 'text-primary'
                    : 'text-muted hover:text-ink'
                }`}
                aria-current={isActive ? 'page' : undefined}
              >
                {item.label}
              </Link>
            );
          })}
          <button
            onClick={handleLogout}
            className="flex-1 py-3 text-center text-sm font-medium text-muted"
          >
            Keluar
          </button>
        </div>
      </nav>

      {/* Desktop: sidebar kiri */}
      <nav className="hidden lg:block fixed top-0 left-0 bottom-0 w-[220px] bg-bg border-r border-line">
        <div className="p-6 flex flex-col h-full">
          <div className="text-lg font-semibold mb-8">NiagaPilot AI</div>
          <ul className="space-y-1 flex-1">
            {allowedItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`block px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-primary text-primary-ink'
                        : 'text-ink hover:bg-line'
                    }`}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
          <button
            onClick={handleLogout}
            className="mt-4 text-sm text-muted hover:text-ink text-left px-3 py-2"
          >
            Keluar
          </button>
        </div>
      </nav>
    </>
  );
}
