import { useState, useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { LayoutDashboard, Plus, Settings, Menu, X, Sun, Moon } from 'lucide-react';

export default function Layout() {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isDark, setIsDark] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();

    // Initialize theme from localStorage or system preference
    useEffect(() => {
        const savedTheme = localStorage.getItem('theme');
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        const shouldBeDark = savedTheme === 'dark' || (!savedTheme && prefersDark);
        setIsDark(shouldBeDark);

        if (shouldBeDark) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    }, []);

    const toggleTheme = () => {
        const newValue = !isDark;
        setIsDark(newValue);

        if (newValue) {
            document.documentElement.classList.add('dark');
            localStorage.setItem('theme', 'dark');
        } else {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('theme', 'light');
        }
    };

    const closeSidebar = () => setIsSidebarOpen(false);

    return (
        <div className="flex h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-slate-900 dark:to-slate-800 text-gray-900 dark:text-gray-100 overflow-hidden transition-colors duration-300">
            {/* Mobile Header */}
            <div className="md:hidden fixed top-0 w-full z-30 flex items-center justify-between p-4 bg-white/90 dark:bg-slate-800/90 backdrop-blur-lg border-b border-gray-200 dark:border-gray-700 transition-colors">
                <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-500 to-purple-600">NoteBook</h1>
                <div className="flex items-center gap-2">
                    <button
                        onClick={toggleTheme}
                        className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                        aria-label="Toggle theme"
                    >
                        {isDark ? <Sun size={20} className="text-yellow-500" /> : <Moon size={20} className="text-slate-600" />}
                    </button>
                    <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                        {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>
            </div>

            {/* Mobile Overlay */}
            {isSidebarOpen && (
                <div
                    className="md:hidden fixed inset-0 bg-black/50 z-20 transition-opacity"
                    onClick={closeSidebar}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fixed md:relative z-20 w-64 h-full bg-white/95 dark:bg-slate-800/95 backdrop-blur-lg border-r border-gray-200 dark:border-gray-700 flex flex-col transition-all duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
                    }`}
            >
                <div className="p-6 hidden md:flex items-center justify-between">
                    <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-500 to-purple-600">NoteBook</h1>
                    <button
                        onClick={toggleTheme}
                        className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                        aria-label="Toggle theme"
                    >
                        {isDark ? <Sun size={20} className="text-yellow-500" /> : <Moon size={20} className="text-slate-600" />}
                    </button>
                </div>

                <nav className="flex-1 px-4 mt-20 md:mt-0 space-y-2">
                    <NavItem
                        to="/"
                        icon={<LayoutDashboard size={20} />}
                        label="Dashboard"
                        isActive={location.pathname === '/'}
                        onClick={closeSidebar}
                    />
                    <NavItem
                        to="/settings"
                        icon={<Settings size={20} />}
                        label="Settings"
                        isActive={location.pathname === '/settings'}
                        onClick={closeSidebar}
                    />
                </nav>
            </aside>

            {/* Main Content */}
            <main className="flex-1 h-full overflow-y-auto pt-20 md:pt-0 p-4 md:p-8 transition-colors">
                <Outlet />
            </main>

            {/* Floating Action Button (Mobile) - Removed from here, it's in Dashboard */}
        </div>
    );
}

function NavItem({ to, icon, label, isActive, onClick }) {
    const navigate = useNavigate();

    const handleClick = () => {
        navigate(to);
        if (onClick) onClick();
    };

    return (
        <button
            onClick={handleClick}
            className={`flex items-center w-full px-4 py-3 rounded-lg transition-all duration-200 ${isActive
                    ? 'bg-gradient-to-r from-primary-500/10 to-purple-600/10 text-primary-600 dark:text-primary-400 font-medium border-l-4 border-primary-500'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700/50'
                }`}
        >
            <span className="mr-3">{icon}</span>
            {label}
        </button>
    );
}
