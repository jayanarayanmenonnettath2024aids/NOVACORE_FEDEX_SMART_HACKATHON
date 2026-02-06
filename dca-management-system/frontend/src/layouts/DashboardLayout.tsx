import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    LayoutDashboard,
    Users,
    Briefcase,
    LogOut,
    Search,
    Bell,
    TrendingUp,
    AlertCircle,
    Activity
} from 'lucide-react';
import HamburgerMenuOverlay, { MenuItem } from '../components/ui/HamburgerMenuOverlay';
import NotificationPopover from '../components/ui/NotificationPopover';

export default function DashboardLayout() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const baseMenuItems: MenuItem[] = (user?.role === 'MANAGER' || user?.role === 'DCA_MANAGER') ? [
        { icon: <LayoutDashboard size={24} />, label: 'Dashboard', onClick: () => navigate('/dca/dashboard') },
        { icon: <Briefcase size={24} />, label: 'A. Cases', onClick: () => navigate('/dca/cases') },
        { icon: <Users size={24} />, label: 'Agents', onClick: () => navigate('/dca/agents') },
        { icon: <TrendingUp size={24} />, label: 'Performance', onClick: () => navigate('/dca/performance/agents') },
        { icon: <AlertCircle size={24} />, label: 'SLA Alerts', onClick: () => navigate('/dca/sla') },
        { icon: <Activity size={24} />, label: 'Activity Logs', onClick: () => navigate('/dca/logs') },
    ] : [
        { icon: <LayoutDashboard size={24} />, label: 'Agent Home', onClick: () => navigate('/agent/dashboard') },
        { icon: <Briefcase size={24} />, label: 'My Cases', onClick: () => navigate('/agent/cases') },
    ];

    const menuItems: MenuItem[] = [
        ...baseMenuItems,
        { icon: <LogOut size={24} className="text-red-400" />, label: 'Sign Out', onClick: handleLogout }
    ];

    return (
        <div className="min-h-screen bg-background text-foreground flex relative">
            <HamburgerMenuOverlay
                items={menuItems}
                buttonColor="#EF4444"
                overlayBackground="rgba(31, 58, 95, 0.95)"
                menuAlignment="center"
                enableBlur={true}
                buttonTop="8px"
                buttonLeft="16px"
            />

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0">
                <header className="h-16 bg-primary border-b border-primary/20 flex items-center justify-end px-4 lg:px-8 shadow-md pl-20">

                    <div className="flex items-center space-x-4">
                        <NotificationPopover />
                        <div className="flex items-center space-x-3 pl-4 border-l border-primary-foreground/20">
                            <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center text-sm font-bold text-white">
                                {user?.name.charAt(0)}
                            </div>
                            <div className="hidden md:block text-sm text-white">
                                <p className="font-medium text-primary-foreground">{user?.name}</p>
                                <p className="text-primary-foreground/70 text-xs">{user?.email}</p>
                            </div>
                        </div>
                    </div>
                </header>

                <main className="flex-1 overflow-auto p-4 lg:p-8">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
