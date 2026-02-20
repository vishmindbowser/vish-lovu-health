import { NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, Upload, FileText, LogOut } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Separator } from '@/components/ui/separator';

const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/uploads', label: 'Uploads', icon: Upload },
    { to: '/audit-log', label: 'Audit Log', icon: FileText },
];

export function Sidebar() {
    const location = useLocation();

    return (
        <aside className="hidden lg:flex flex-col w-64 border-r bg-sidebar-background min-h-screen">
            {/* Logo */}
            <div className="flex items-center gap-3 px-6 py-5">
                <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-primary text-primary-foreground font-bold text-sm">
                    LH
                </div>
                <div>
                    <h1 className="text-sm font-semibold text-sidebar-primary">Lovu Health</h1>
                    <p className="text-xs text-muted-foreground">Billing Portal</p>
                </div>
            </div>

            <Separator />

            {/* Navigation */}
            <nav className="flex-1 px-3 py-4 space-y-1">
                {navItems.map((item) => {
                    const isActive = location.pathname.startsWith(item.to);
                    return (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            className={cn(
                                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                                isActive
                                    ? 'bg-sidebar-accent text-sidebar-primary'
                                    : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                            )}
                        >
                            <item.icon className="h-4 w-4" />
                            {item.label}
                        </NavLink>
                    );
                })}
            </nav>

        </aside>
    );
}
