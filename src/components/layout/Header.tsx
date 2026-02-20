import { useLocation } from 'react-router-dom';
import { Bell, Menu, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const routeTitles: Record<string, string> = {
    '/dashboard': 'Dashboard',
    '/uploads': 'Uploads',
    '/uploads/new': 'Upload CSV',
    '/audit-log': 'Audit Log',
};

export function Header() {
    const location = useLocation();

    const getTitle = () => {
        if (location.pathname.includes('/review')) return 'Review Records';
        if (location.pathname.match(/\/uploads\/UPL-/)) return 'Upload Detail';
        return routeTitles[location.pathname] || 'Billing Review Portal';
    };

    return (
        <header className="flex items-center justify-between h-16 px-6 border-b bg-background">
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" className="lg:hidden">
                    <Menu className="h-5 w-5" />
                </Button>
                <div>
                    <h2 className="text-lg font-semibold">{getTitle()}</h2>
                </div>
            </div>

            <div className="flex items-center gap-3">
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="flex items-center gap-2">
                            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary">
                                <User className="h-4 w-4" />
                            </div>
                            <span className="hidden sm:inline text-sm font-medium">Admin</span>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                        <DropdownMenuLabel>
                            <div>
                                <p className="text-sm font-medium">Admin User</p>
                                <p className="text-xs text-muted-foreground">admin@lovuhealth.com</p>
                            </div>
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem>Profile</DropdownMenuItem>
                        <DropdownMenuItem>Settings</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-destructive">Logout</DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </header>
    );
}
