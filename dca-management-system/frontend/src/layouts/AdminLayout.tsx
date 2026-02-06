import { Outlet, useNavigate } from 'react-router-dom';
import HamburgerMenuOverlay, { MenuItem } from '../components/ui/HamburgerMenuOverlay';
import { IconLayoutDashboard, IconBriefcase, IconUsers, IconSearch, IconBrain, IconClipboardCheck, IconLogout, IconCurrencyDollar, IconGavel } from '@tabler/icons-react';
import { useAuth } from '../context/AuthContext';

export default function AdminLayout() {
    const navigate = useNavigate();

    const { logout } = useAuth();

    const menuItems: MenuItem[] = [
        {
            label: "Dashboard",
            icon: <IconLayoutDashboard className="h-6 w-6" />,
            onClick: () => navigate("/admin/dashboard")
        },
        {
            label: "DCA Management",
            icon: <IconUsers className="h-6 w-6" />,
            onClick: () => navigate("/admin/dca")
        },
        {
            label: "All Cases",
            icon: <IconBriefcase className="h-6 w-6" />,
            onClick: () => navigate("/admin/all-cases")
        },
        {
            label: "Import Cases",
            icon: <IconClipboardCheck className="h-6 w-6" />,
            onClick: () => navigate("/admin/import-cases")
        },
        {
            label: "AI Insights",
            icon: <IconBrain className="h-6 w-6" />,
            onClick: () => navigate("/admin/ai-insights")
        },
        {
            label: "Audit",
            icon: <IconClipboardCheck className="h-6 w-6" />,
            onClick: () => navigate("/admin/audit")
        },
        {
            label: "Search",
            icon: <IconSearch className="h-6 w-6" />,
            onClick: () => navigate("/admin/search")
        },

        {
            label: "Settlements",
            icon: <IconGavel className="h-6 w-6" />,
            onClick: () => navigate("/admin/financials/settlements")
        },
        {
            label: "Non-Payment / Hardship",
            icon: <IconClipboardCheck className="h-6 w-6" />,
            onClick: () => navigate("/admin/financials/non-payments")
        },
        {
            label: "Reconciliation",
            icon: <IconCurrencyDollar className="h-6 w-6" />, // Reusing icon for now
            onClick: () => navigate("/admin/financials/reconciliation")
        },
        {
            label: "Logout",
            icon: <IconLogout className="h-6 w-6 text-red-400" />,
            onClick: () => {
                logout();
                navigate("/login");
            }
        }
    ];

    return (
        <div className="min-h-screen bg-background relative w-full">
            <HamburgerMenuOverlay
                items={menuItems}
                buttonColor="#1F3A5F"
                overlayBackground="rgba(31, 58, 95, 0.95)"
                menuAlignment="center"
                enableBlur={true}
            />
            <main className="pt-8 px-4 lg:px-8 max-w-7xl mx-auto">
                <Outlet />
            </main>
        </div>
    );
}
