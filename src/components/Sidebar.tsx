import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  AlertTriangle,
  Calendar,
  FileText,
  Upload,
  X,
  Layers,
  BookOpen,
} from 'lucide-react';
import { cn } from '@/utils/cn';

const menuItems = [
  { icon: LayoutDashboard, label: 'Dashboard',    path: '/' },
  { icon: Package,         label: 'Inventory',    path: '/inventory' },
  { icon: ShoppingCart,    label: 'Sales',        path: '/sales' },
  { icon: Layers,          label: 'Bin Cards',    path: '/bins' },
  { icon: BookOpen,        label: 'Reference DB', path: '/reference' },
  { icon: AlertTriangle,   label: 'Low Stock',    path: '/low-stock' },
  { icon: Calendar,        label: 'Expiry Monitor', path: '/expiry' },
  { icon: FileText,        label: 'Reports',      path: '/reports' },
  { icon: Upload,          label: 'JSON Import',  path: '/import' },
];

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export function Sidebar({ isOpen = true, onClose }: SidebarProps) {
  const location = useLocation();

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <div className={cn(
        "fixed lg:static inset-y-0 left-0 z-50 flex h-screen w-64 flex-col border-r bg-card transition-transform duration-300 lg:translate-x-0",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex h-16 items-center justify-between border-b px-6">
          <h1 className="text-xl font-bold text-primary">PharmaCare</h1>
          <button
            onClick={onClose}
            className="lg:hidden p-2 hover:bg-accent rounded-lg"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-4 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            // Mark /bins/:id as active for /bins
            const isActive = item.path === '/'
              ? location.pathname === '/'
              : location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                )}
              >
                <Icon className="h-5 w-5" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t p-4">
          <p className="text-xs text-muted-foreground text-center">
            Bin Card + Reference System
          </p>
        </div>
      </div>
    </>
  );
}
