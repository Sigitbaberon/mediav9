
import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../hooks/useAuth';
import * as api from '../../services/api';
import { Task, TaskType } from '../../types';

const CoinIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 ${className}`} viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clipRule="evenodd" />
    </svg>
);

const MyTaskRow: React.FC<{ task: Task }> = ({ task }) => {
    const getStatusChip = (status: Task['status']) => {
        const baseClasses = 'px-2 inline-flex text-xs leading-5 font-semibold rounded-full';
        switch (status) {
            case 'active':
                return `${baseClasses} bg-green-200 text-green-800`;
            case 'completed':
                return `${baseClasses} bg-blue-200 text-blue-800`;
            case 'blocked':
                return `${baseClasses} bg-red-200 text-red-800`;
        }
    };
    return (
        <tr className="bg-surface hover:bg-gray-700/50 transition-colors">
            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-text-primary">{task.type}</td>
            <td className="px-6 py-4 whitespace-nowrap text-sm text-text-secondary">
                <a href={task.link} target="_blank" rel="noopener noreferrer" className="hover:text-brand-light truncate w-40 block">{task.link}</a>
            </td>
            <td className="px-6 py-4 whitespace-nowrap text-sm text-text-secondary">{task.completedCount} / {task.target}</td>
            <td className="px-6 py-4 whitespace-nowrap text-sm text-yellow-400 flex items-center">
                <CoinIcon className="mr-1" /> {task.coinsPerInteraction}
            </td>
            <td className="px-6 py-4 whitespace-nowrap"><span className={getStatusChip(task.status)}>{task.status}</span></td>
            <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-text-secondary">{new Date(task.createdAt).toLocaleDateString()}</td>
        </tr>
    );
};


const DashboardView: React.FC = () => {
    const { user, updateBalance } = useAuth();
    const [myTasks, setMyTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);
    const [formError, setFormError] = useState('');
    const [success, setSuccess] = useState('');
    
    // Form state
    const [link, setLink] = useState('');
    const [type, setType] = useState<TaskType>(TaskType.LIKE);
    const [target, setTarget] = useState(10);
    const [coinsPerInteraction, setCoinsPerInteraction] = useState(5);

    const fetchMyTasks = useCallback(async () => {
        if (user) {
            try {
                setLoading(true);
                const tasks = await api.getMyTasks(user.id);
                setMyTasks(tasks);
            } catch (err) {
                setFormError('Failed to load your tasks.');
            } finally {
                setLoading(false);
            }
        }
    }, [user]);

    useEffect(() => {
        fetchMyTasks();
    }, [fetchMyTasks]);

    const handleCreateTask = async (e: React.FormEvent) => {
        e.preventDefault();
        setFormError('');
        setSuccess('');
        if (!user) return;
        
        const totalCost = target * coinsPerInteraction;
        if (user.coins < totalCost) {
            setFormError(`Insufficient coins. You need ${totalCost} but only have ${user.coins}.`);
            return;
        }

        try {
            setLoading(true);
            const newTask = await api.createTask(user.id, { link, type, target, coinsPerInteraction });
            setMyTasks(prev => [newTask, ...prev]);
            updateBalance(user.coins - totalCost);
            setSuccess(`Task created successfully! ${totalCost} coins have been deducted.`);
            // Reset form
            setLink('');
            setType(TaskType.LIKE);
            setTarget(10);
            setCoinsPerInteraction(5);
        } catch(err: any) {
            setFormError(err.message || 'Failed to create task.');
        } finally {
            setLoading(false);
        }
    }

    if (!user) return null;

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold text-white">Your Dashboard</h1>

            {/* Create Task Form */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="md:col-span-1 bg-surface p-6 rounded-lg shadow-lg">
                    <h2 className="text-xl font-semibold mb-4 text-white">Create a New Task</h2>
                    <form onSubmit={handleCreateTask} className="space-y-4">
                        <div>
                            <label htmlFor="link" className="block text-sm font-medium text-text-secondary">Content Link</label>
                            <div className="mt-1">
                                <input type="url" id="link" value={link} onChange={e => setLink(e.target.value)} required className="block w-full bg-gray-800 border border-gray-700 rounded-md py-2 px-3 text-white focus:outline-none focus:ring-brand-primary focus:border-brand-primary" placeholder="https://..." />
                            </div>
                        </div>
                        
                        <div>
                            <label htmlFor="type" className="block text-sm font-medium text-text-secondary">Task Type</label>
                            <select id="type" value={type} onChange={e => setType(e.target.value as TaskType)} required className="mt-1 block w-full bg-gray-800 border-gray-700 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-brand-primary focus:border-brand-primary">
                                {Object.values(TaskType).map(t => <option key={t} value={t}>{t}</option>)}
                            </select>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                           <div>
                               <label htmlFor="target" className="block text-sm font-medium text-text-secondary">Target</label>
                               <input type="number" id="target" value={target} onChange={e => setTarget(Number(e.target.value))} min="1" required className="mt-1 block w-full bg-gray-800 border-gray-700 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-brand-primary focus:border-brand-primary" />
                           </div>
                           <div>
                               <label htmlFor="coins" className="block text-sm font-medium text-text-secondary">Coins/Action</label>
                               <input type="number" id="coins" value={coinsPerInteraction} onChange={e => setCoinsPerInteraction(Number(e.target.value))} min="1" required className="mt-1 block w-full bg-gray-800 border-gray-700 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-brand-primary focus:border-brand-primary" />
                           </div>
                        </div>
                         <div className="pt-2">
                             <p className="text-sm text-center text-text-secondary">Total Cost: <span className="font-bold text-yellow-400">{target * coinsPerInteraction} Coins</span></p>
                         </div>
                        {formError && <p className="text-red-400 text-sm text-center">{formError}</p>}
                        {success && <p className="text-green-400 text-sm text-center">{success}</p>}
                        <button type="submit" disabled={loading} className="w-full bg-brand-primary hover:bg-brand-light text-white font-bold py-2 px-4 rounded-md transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed">
                           {loading ? 'Creating...' : 'Create Task'}
                        </button>
                    </form>
                </div>

                {/* My Tasks Table */}
                <div className="md:col-span-2 bg-surface p-6 rounded-lg shadow-lg">
                     <h2 className="text-xl font-semibold mb-4 text-white">My Tasks History</h2>
                     <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-700">
                            <thead className="bg-gray-800">
                                <tr>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">Type</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">Link</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">Progress</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">Reward</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">Status</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading && !myTasks.length ? (
                                    <tr><td colSpan={6} className="text-center py-4 text-text-secondary">Loading your tasks...</td></tr>
                                ) : myTasks.length > 0 ? (
                                    myTasks.map(task => <MyTaskRow key={task.id} task={task} />)
                                ) : (
                                    <tr><td colSpan={6} className="text-center py-4 text-text-secondary">You haven't created any tasks yet.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DashboardView;