import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Home, BookOpen, PenTool, Mail, Shield, LogOut, Sun, Moon } from 'lucide-react';
import { useAuth } from '../../hooks/useBlogs';
import { useTheme } from '../../hooks/useTheme';

export const Header = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { isAuthenticated, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const isAdminRoute = location.pathname.startsWith('/admin');

    const handleLogout = () => {
        logout();
        navigate('/admin/login');
    };

    const isActive = (path) => location.pathname === path ? 'text-text-primary font-semibold' : 'text-text-secondary';

    const NavLink = ({ to, icon: Icon, label, hiddenOnMobile = false }) => (
        <Link to={to} className={`flex items-center space-x-2 px-4 py-2 rounded-full transition-all duration-200 hover:bg-neutral-300 dark:hover:bg-white/10 ${isActive(to)}`}>
            {Icon && <Icon className="w-4 h-4" />}
            <span className={hiddenOnMobile ? "hidden md:inline text-sm font-medium" : "text-sm font-medium"}>{label}</span>
        </Link>
    );

    return (
        <header className="glass border-b border-border-primary sticky top-0 z-50 transition-colors duration-200">
            <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">
                <Link to="/" className="flex items-center space-x-2.5">
                    <div className="w-8 h-8 rounded-lg bg-text-primary flex items-center justify-center">
                        <BookOpen className="w-4.5 h-4.5 text-bg-primary" />
                    </div>
                    <span className="text-xl font-bold text-text-primary tracking-tight">BlogPost</span>
                </Link>

                <div className="flex items-center gap-4">
                    {!isAdminRoute ? (
                        <nav className="flex items-center space-x-1">
                            <NavLink to="/" icon={Home} label="Home" hiddenOnMobile />
                            <NavLink to="/blogs" icon={BookOpen} label="Blogs" hiddenOnMobile />
                            <NavLink to="/submit" icon={PenTool} label="Write" hiddenOnMobile />
                            <NavLink to="/subscribe" icon={Mail} label="Subscribe" hiddenOnMobile />
                            <div className="w-px h-6 bg-border-primary mx-1" />
                            <Link to="/admin/login" className="flex items-center space-x-2 px-4 py-2 rounded-full hover:bg-neutral-300 dark:hover:bg-white/10 transition-all text-text-tertiary hover:text-text-primary">
                                <Shield className="w-4 h-4" />
                                <span className="hidden md:inline text-sm font-medium">Admin</span>
                            </Link>
                        </nav>
                    ) : (
                        <nav className="flex items-center space-x-1">
                            <NavLink to="/admin/dashboard" label="Dashboard" />
                            <NavLink to="/admin/moderation" label="Moderate" />
                            <NavLink to="/admin/subscribers" label="Subscribers" />
                            {isAuthenticated && (
                                <>
                                    <div className="w-px h-6 bg-border-primary mx-1" />
                                    <button onClick={handleLogout} className="flex items-center space-x-2 px-4 py-2 rounded-full hover:bg-red-100 dark:hover:bg-red-900/10 text-red-500 transition-all text-sm font-medium">
                                        <LogOut className="w-4 h-4" />
                                        <span>Logout</span>
                                    </button>
                                </>
                            )}
                        </nav>
                    )}

                    <button
                        onClick={toggleTheme}
                        className="p-2.5 rounded-full hover:bg-neutral-300 dark:hover:bg-white/10 text-text-secondary transition-all"
                        title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
                    >
                        {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                    </button>
                </div>
            </div>
        </header>
    );
};

export const Footer = () => {
    return (
        <footer className="border-t border-border-primary mt-16 transition-colors duration-200">
            <div className="max-w-6xl mx-auto px-6 py-6">
                <div className="text-center text-text-tertiary">
                    <p className="text-sm">© 2026 BlogPost. Built with Spring Boot & React.</p>
                </div>
            </div>
        </footer>
    );
};
