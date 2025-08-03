import React, { useState, useEffect, useCallback } from 'react';
import * as api from '../../services/api';
import { User } from '../../types';

interface StatCardProps {
    title: string;
    value: string | number;
    icon: React.ReactNode;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon }) => (
    <div className="bg-surface p-6 rounded-lg shadow-lg flex items-center space-x-4">
        <div className="bg-brand-dark p-3 rounded-full">{icon}</div>
        <div>
            <p className="text-sm text-text-secondary font-medium">{title}</p>
            <p className="text-2xl font-bold text-white">{value}</p>
        </div>
    </div>
);

const UserRow: React.FC<{ user: User; onUpdate: () => void }> = ({ user, onUpdate }) => {
    const [coinsToAdd, setCoinsToAdd] = useState(100);
    const [isProcessing, setIsProcessing] = useState(false);

    const handleAddCoins = async () => {
        if (!window.confirm(`Add ${coinsToAdd} coins to ${user.email}?`)) return;
        setIsProcessing(true);
        try {
            await api.adminAddCoins(user.id, coinsToAdd);
            alert('Coins added successfully!');
            onUpdate();
        } catch (err: any) {
            alert(`Error: ${err.message}`);
        } finally {
            setIsProcessing(false);
        }
    };
    
    const handleToggleBlock = async () => {
        if (!window.confirm(`${user.isBlocked ? 'Unblock' : 'Block'} user ${user.email}?`)) return;
        setIsProcessing(true);
        try {
            await api.adminToggleBlockUser(user.id);
            alert(`User ${user.isBlocked ? 'unblocked' : 'blocked'} successfully!`);
            onUpdate();
        } catch (err: any) {
            alert(`Error: ${err.message}`);
        } finally {
            setIsProcessing(false);
        }
    };


    return (
        <tr className="bg-surface hover:bg-gray-700/50 transition-colors">
            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-text-primary">{user.email}</td>
            <td className="px-6 py-4 whitespace-nowrap text-sm text-yellow-300">{user.coins.toLocaleString()}</td>
            <td className="px-6 py-4 whitespace-nowrap text-sm text-text-secondary">{user.role}</td>
            <td className="px-6 py-4 whitespace-nowrap text-sm text-text-secondary">{new Date(user.createdAt).toLocaleDateString()}</td>
            <td className="px-6 py-4 whitespace-nowrap"><span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${user.isBlocked ? 'bg-red-200 text-red-800' : 'bg-green-200 text-green-800'}`}>{user.isBlocked ? 'Blocked' : 'Active'}</span></td>
            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                 <input type="number" value={coinsToAdd} onChange={e => setCoinsToAdd(Number(e.target.value))} className="w-20 bg-gray-800 border-gray-700 rounded-md py-1 px-2 text-white text-xs" disabled={isProcessing} />
                 <button onClick={handleAddCoins} className="text-indigo-400 hover:text-indigo-300 disabled:text-gray-500" disabled={isProcessing}>Add Coins</button>
                 <button onClick={handleToggleBlock} className={user.isBlocked ? "text-green-400 hover:text-green-300 disabled:text-gray-500" : "text-red-400 hover:text-red-300 disabled:text-gray-500"} disabled={isProcessing}>{user.isBlocked ? 'Unblock' : 'Block'}</button>
            </td>
        </tr>
    );
};

const AdminView: React.FC = () => {
    const [stats, setStats] = useState({ totalUsers: 0, totalTasks: 0, completedTasks: 0 });
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchData = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const [statsData, usersData] = await Promise.all([
                api.getGlobalStats(),
                api.getAllUsers(),
            ]);
            setStats(statsData);
            setUsers(usersData.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
        } catch (err) {
            setError('Failed to load admin data.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    if (loading) return <div className="text-center py-10">Loading Admin Panel...</div>;
    if (error) return <div className="text-center py-10 text-red-400">{error}</div>;

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold text-white">Admin Panel</h1>
            
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <StatCard title="Total Users" value={stats.totalUsers} icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>} />
                <StatCard title="Total Tasks Created" value={stats.totalTasks} icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>} />
                <StatCard title="Total Tasks Completed" value={stats.completedTasks.toLocaleString()} icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>} />
            </div>

            {/* Users Table */}
            <div className="bg-surface shadow-lg rounded-lg overflow-hidden">
                 <h2 className="text-xl font-semibold text-white p-6">Manage Users</h2>
                 <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-700">
                        <thead className="bg-gray-800">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">Email</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">Coins</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">Role</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">Joined</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">Status</th>
                                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-text-secondary uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map(user => <UserRow key={user.id} user={user} onUpdate={fetchData} />)}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminView;
