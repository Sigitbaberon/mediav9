import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const CoinIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clipRule="evenodd" />
    </svg>
);

const Navbar: React.FC = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    const navLinkClass = ({ isActive }: { isActive: boolean }) =>
        `px-3 py-2 rounded-md text-sm font-medium transition-colors ${
        isActive ? 'bg-brand-primary text-white' : 'text-text-secondary hover:bg-surface hover:text-white'
    }`;

    return (
        <nav className="bg-gray-800 shadow-lg">
            <div className="container mx-auto px-4">
                <div className="flex items-center justify-between h-16">
                    <div className="flex items-center">
                        <span className="text-2xl font-bold text-white tracking-wider">Raxnet<span className="text-brand-light">Pro</span></span>
                        <div className="hidden md:block">
                            <div className="ml-10 flex items-baseline space-x-4">
                                {user && (
                                    <>
                                        <NavLink to="/dashboard" className={navLinkClass}>Dashboard</NavLink>
                                        <NavLink to="/earn" className={navLinkClass}>Earn Coins</NavLink>
                                        {user.role === 'admin' && (
                                            <NavLink to="/admin" className={navLinkClass}>Admin Panel</NavLink>
                                        )}
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center">
                        {user ? (
                            <div className="flex items-center space-x-4">
                                <div className="flex items-center bg-surface px-3 py-2 rounded-full">
                                    <CoinIcon />
                                    <span className="ml-2 font-semibold text-yellow-300">{user.coins.toLocaleString()}</span>
                                </div>
                                <span className="text-text-secondary hidden sm:block">{user.email}</span>
                                <button
                                    onClick={handleLogout}
                                    className="bg-brand-secondary hover:bg-brand-primary text-white font-bold py-2 px-4 rounded-md transition-colors"
                                >
                                    Logout
                                </button>
                            </div>
                        ) : (
                            <div className="space-x-2">
                                <NavLink to="/login" className="px-3 py-2 rounded-md text-sm font-medium text-text-secondary hover:bg-surface hover:text-white">Login</NavLink>
                                <NavLink to="/register" className="bg-brand-primary hover:bg-brand-light text-white font-bold py-2 px-4 rounded-md transition-colors">Register</NavLink>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
