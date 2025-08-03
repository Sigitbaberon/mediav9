import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../hooks/useAuth';
import * as api from '../../services/api';
import { Task, TaskType } from '../../types';

const TaskTypeIcon: React.FC<{ type: TaskType, className?: string }> = ({ type, className = "h-6 w-6" }) => {
    switch (type) {
        case TaskType.LIKE:
            return <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.085a2 2 0 00-1.736.97l-2.062 3.65A1 1 0 015 10V7a2 2 0 00-2-2H2a1 1 0 00-1 1v10a1 1 0 001 1h1a2 2 0 002-2v-3.382l6.536 2.451A2 2 0 0014 18V10z" /></svg>;
        case TaskType.FOLLOW:
            return <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" /></svg>;
        case TaskType.VIEW:
            return <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>;
        default:
            return null;
    }
};

const TaskCard: React.FC<{ task: Task, onComplete: (taskId: string, reward: number) => void }> = ({ task, onComplete }) => {
    const [status, setStatus] = useState<'idle' | 'working' | 'verifying' | 'completed'>('idle');
    const [timer, setTimer] = useState(0);
    const [error, setError] = useState('');

    useEffect(() => {
        let interval: NodeJS.Timeout | null = null;
        if (status === 'working' && timer > 0) {
            interval = setInterval(() => {
                setTimer(prev => prev - 1);
            }, 1000);
        } else if (status === 'working' && timer === 0) {
            setStatus('verifying');
        }
        return () => {
            if (interval) clearInterval(interval);
        };
    }, [status, timer]);

    const handleStart = () => {
        window.open(task.link, '_blank');
        setTimer(8); // 8 second timer
        setStatus('working');
    };

    const handleVerify = async () => {
        setError('');
        try {
            onComplete(task.id, task.coinsPerInteraction);
            setStatus('completed');
        } catch (err: any) {
            setError(err.message || 'Verification failed.');
            setStatus('idle');
        }
    };

    const renderButton = () => {
        switch (status) {
            case 'idle':
                return <button onClick={handleStart} className="w-full bg-brand-primary hover:bg-brand-light text-white font-bold py-2 px-4 rounded-md transition-colors">Kerjakan</button>;
            case 'working':
                return <button disabled className="w-full bg-gray-600 text-white font-bold py-2 px-4 rounded-md cursor-not-allowed">Please wait... {timer}s</button>;
            case 'verifying':
                return <button onClick={handleVerify} className="w-full bg-yellow-500 hover:bg-yellow-400 text-black font-bold py-2 px-4 rounded-md transition-colors">Verify</button>;
            case 'completed':
                 return <button disabled className="w-full bg-green-600 text-white font-bold py-2 px-4 rounded-md">Completed</button>;
        }
    };

    return (
        <div className="bg-surface rounded-lg shadow-lg p-5 flex flex-col justify-between transition-all hover:shadow-brand-primary/20 hover:-translate-y-1">
            <div>
                <div className="flex justify-between items-start">
                    <div className="flex items-center space-x-3">
                        <div className="bg-brand-dark p-2 rounded-full"><TaskTypeIcon type={task.type} className="h-6 w-6 text-brand-light" /></div>
                        <div>
                            <h3 className="text-lg font-bold text-white">{task.type} Task</h3>
                            <p className="text-xs text-text-secondary">by {task.creatorEmail}</p>
                        </div>
                    </div>
                    <div className="flex items-center bg-yellow-400/10 text-yellow-300 px-3 py-1 rounded-full text-sm font-bold">
                        +{task.coinsPerInteraction}
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 ml-1" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clipRule="evenodd" /></svg>
                    </div>
                </div>
                 {error && <p className="text-red-400 text-xs text-center mt-2">{error}</p>}
            </div>
            <div className="mt-4">
                {renderButton()}
            </div>
        </div>
    );
};


const EarnCoinsView: React.FC = () => {
    const { user, updateBalance } = useAuth();
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    const fetchTasks = useCallback(async () => {
        if (user) {
            try {
                setLoading(true);
                const availableTasks = await api.getAvailableTasks();
                setTasks(availableTasks);
            } catch (err) {
                setError('Failed to load tasks.');
            } finally {
                setLoading(false);
            }
        }
    }, [user]);

    useEffect(() => {
        fetchTasks();
    }, [fetchTasks]);

    const handleCompleteTask = async (taskId: string, reward: number) => {
        if (!user) return;
        try {
            const { newBalance } = await api.completeTask(user.id, taskId);
            updateBalance(newBalance);
            setTasks(prevTasks => prevTasks.filter(t => t.id !== taskId));
            setSuccessMessage(`Task completed! You earned ${reward} coins.`);
            setTimeout(() => setSuccessMessage(''), 3000); // Clear message after 3 seconds
        } catch (err: any) {
            // Rethrow the error so the TaskCard can catch it and display it
            throw err;
        }
    };
    
    if (loading) return <div className="text-center py-10">Loading available tasks...</div>;
    if (error) return <div className="text-center py-10 text-red-400">{error}</div>;

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-white">Earn Coins</h1>
            <p className="text-text-secondary">Complete tasks from other users to earn coins. Click 'Kerjakan', complete the action in the new tab, then come back and click 'Verify'.</p>
            
            {successMessage && <div className="bg-green-500/20 text-green-300 p-3 rounded-lg text-center animate-fade-in">{successMessage}</div>}

            {tasks.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {tasks.map(task => (
                        <TaskCard key={task.id} task={task} onComplete={handleCompleteTask} />
                    ))}
                </div>
            ) : (
                <div className="text-center py-20 bg-surface rounded-lg">
                    <h3 className="text-xl font-semibold text-white">No tasks available right now.</h3>
                    <p className="text-text-secondary mt-2">Check back later or create your own task in the dashboard!</p>
                </div>
            )}
        </div>
    );
};

export default EarnCoinsView;
