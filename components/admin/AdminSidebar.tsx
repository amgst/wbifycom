import React, { useContext } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, FolderOpen, Settings, LogOut, Globe, Store, Inbox, X, Bell, MessageSquare } from 'lucide-react';
import { NotificationContext } from './NotificationProvider';
import { useAuth } from './AuthProvider';
import InstallAppButton from '../InstallAppButton';

interface AdminSidebarProps {
    isOpen?: boolean;
    onClose?: () => void;
}

const AdminSidebar: React.FC<AdminSidebarProps> = ({ isOpen = false, onClose }) => {
    const location = useLocation();
    const navigate = useNavigate();
    const { permission, requestPermission } = useContext(NotificationContext);
    const { logout } = useAuth();

    const isActive = (path: string) => location.pathname === path;

    const handleLogout = async () => {
        try {
            await logout();
            navigate('/admin/login');
        } catch (error) {
            console.error("Logout error:", error);
        }
    };

    const menuItems = [
        { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
        { name: 'CRM & Funnel', path: '/admin/crm', icon: Globe },
        { name: 'Messages', path: '/admin/messages', icon: Inbox },
        { name: 'Tools', path: '/admin/tools', icon: FolderOpen },
        { name: 'Subwebs', path: '/admin/subwebs', icon: Globe },
        { name: 'Portfolio', path: '/admin/portfolio', icon: FolderOpen },
        { name: 'Web Registry', path: '/admin/web-registry', icon: Globe },
        { name: 'Print Portfolio', path: '/admin/print-portfolio', icon: FolderOpen },
        { name: 'Services', path: '/admin/services', icon: FolderOpen },
        { name: 'Blog', path: '/admin/blog', icon: FolderOpen },
        { name: 'Testimonials', path: '/admin/testimonials', icon: MessageSquare },
        { name: 'Ready Sites', path: '/admin/ready-sites', icon: Store },
        { name: 'Shop Products', path: '/admin/shop', icon: Store },
        { name: 'Orders', path: '/admin/orders', icon: Inbox },
        { name: 'Settings', path: '/admin/settings', icon: Settings },
    ];

    const sidebarClasses = `
        bg-slate-900 text-white h-screen flex flex-col shrink-0
        fixed md:sticky top-0 left-0 z-50 w-56 transform transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
    `;

    return (
        <>
            {/* Mobile Backdrop */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 md:hidden"
                    onClick={onClose}
                />
            )}

            <div className={sidebarClasses}>
                <div className="h-16 px-5 shrink-0 border-b border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-2 font-bold text-lg">
                        <span>Wbify Admin</span>
                    </div>
                    {/* Mobile Close Button */}
                    <button
                        onClick={onClose}
                        className="md:hidden text-slate-400 hover:text-white"
                    >
                        <X size={24} />
                    </button>
                </div>

                <nav className="flex-1 min-h-0 px-3 py-2 space-y-0.5 overflow-y-auto">
                    {menuItems.map((item) => (
                        <Link
                            key={item.path}
                            to={item.path}
                            onClick={() => onClose && onClose()} // Close sidebar on navigation on mobile
                            className={`flex items-center gap-2.5 px-3 py-2.5 md:py-1.5 rounded-md text-sm transition-colors ${isActive(item.path)
                                ? 'bg-blue-600 text-white'
                                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                                }`}
                        >
                            <item.icon size={16} />
                            <span className="font-medium">{item.name}</span>
                        </Link>
                    ))}
                </nav>

                <div className="px-3 py-2 shrink-0 border-t border-slate-800 space-y-0.5">
                    {permission === 'default' && (
                        <button
                            onClick={requestPermission}
                            className="w-full flex items-center gap-2.5 px-3 py-2.5 md:py-1.5 rounded-md text-sm text-yellow-400 hover:bg-slate-800 hover:text-yellow-300 transition-colors"
                        >
                            <Bell size={16} />
                            <span className="font-medium">Enable Alerts</span>
                        </button>
                    )}
                    <InstallAppButton
                        className="w-full flex items-center gap-2.5 px-3 py-2.5 md:py-1.5 rounded-md text-sm text-slate-400 hover:bg-slate-800 hover:text-white transition-colors [&_svg]:h-4 [&_svg]:w-4"
                        hintClassName="px-3 py-1.5 text-xs text-slate-400"
                    />
                    <Link
                        to="/"
                        className="flex items-center gap-2.5 px-3 py-2.5 md:py-1.5 rounded-md text-sm text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
                    >
                        <Globe size={16} />
                        <span className="font-medium">View Website</span>
                    </Link>
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-3 py-2.5 md:py-1.5 rounded-md text-sm text-red-400 hover:bg-red-900/20 transition-colors"
                    >
                        <LogOut size={16} />
                        <span className="font-medium">Logout</span>
                    </button>
                </div>
            </div>
        </>
    );
};

export default AdminSidebar;
