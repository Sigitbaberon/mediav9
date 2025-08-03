
import { User, Task, TaskType } from '../types';

// --- MOCK DATABASE ---
let users: User[] = [
  { id: '1', email: 'user@example.com', role: 'user', coins: 100, isBlocked: false, createdAt: new Date() },
  { id: '2', email: 'admin@example.com', role: 'admin', coins: 1000, isBlocked: false, createdAt: new Date() },
];

let tasks: Task[] = [
  { id: 't1', creatorId: '1', creatorEmail: 'user@example.com', link: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', type: TaskType.VIEW, coinsPerInteraction: 10, target: 50, completedCount: 23, status: 'active', createdAt: new Date() },
  { id: 't2', creatorId: '2', creatorEmail: 'admin@example.com', link: 'https://www.instagram.com/reactjsofficial', type: TaskType.FOLLOW, coinsPerInteraction: 15, target: 20, completedCount: 5, status: 'active', createdAt: new Date() },
  { id: 't3', creatorId: '1', creatorEmail: 'user@example.com', link: 'https://www.facebook.com/react', type: TaskType.LIKE, coinsPerInteraction: 5, target: 100, completedCount: 100, status: 'completed', createdAt: new Date(Date.now() - 86400000) },
];

let completedTasksByUser: { [userId: string]: string[] } = {
    '1': [],
    '2': ['t1'],
};

const FAKE_DELAY = 500;
const SESSION_KEY = 'raxnet_pro_session';

// Helper to simulate async operations
const delayed = <T,>(data: T): Promise<T> => new Promise(res => setTimeout(() => res(data), FAKE_DELAY));
const delayedError = (message: string): Promise<never> => new Promise((_, rej) => setTimeout(() => rej(new Error(message)), FAKE_DELAY));

// --- AUTH API ---
export const login = async (email: string, password: string): Promise<User> => {
  const user = users.find(u => u.email === email);
  if (user && !user.isBlocked) {
    localStorage.setItem(SESSION_KEY, user.id);
    return delayed(user);
  }
  return delayedError('Invalid credentials or user blocked.');
};

export const register = async (email: string, password: string): Promise<User> => {
  if (users.some(u => u.email === email)) {
    return delayedError('User with this email already exists.');
  }
  const newUser: User = { id: String(users.length + 1), email, role: 'user', coins: 50, isBlocked: false, createdAt: new Date() };
  users.push(newUser);
  completedTasksByUser[newUser.id] = [];
  localStorage.setItem(SESSION_KEY, newUser.id);
  return delayed(newUser);
};

export const logout = (): void => {
  localStorage.removeItem(SESSION_KEY);
};

export const getCurrentUser = async (): Promise<User> => {
  const userId = localStorage.getItem(SESSION_KEY);
  if (!userId) return delayedError('No active session.');
  const user = users.find(u => u.id === userId);
  if (user) return delayed(user);
  return delayedError('User not found.');
};

// --- TASK API ---
export const getAvailableTasks = async (userId: string): Promise<Task[]> => {
    const completed = completedTasksByUser[userId] || [];
    const available = tasks.filter(t => t.status === 'active' && t.creatorId !== userId && !completed.includes(t.id));
    return delayed(available);
};

export const getMyTasks = async (userId: string): Promise<Task[]> => {
    return delayed(tasks.filter(t => t.creatorId === userId).sort((a,b) => b.createdAt.getTime() - a.createdAt.getTime()));
};

export const createTask = async (userId: string, data: { link: string, type: TaskType, target: number, coinsPerInteraction: number }): Promise<Task> => {
    const user = users.find(u => u.id === userId);
    if(!user) return delayedError('User not found');

    const totalCost = data.target * data.coinsPerInteraction;
    if(user.coins < totalCost) return delayedError('Insufficient coins.');

    user.coins -= totalCost;

    const newTask: Task = {
        id: `t${tasks.length + 1}`,
        creatorId: userId,
        creatorEmail: user.email,
        link: data.link,
        type: data.type,
        target: data.target,
        coinsPerInteraction: data.coinsPerInteraction,
        completedCount: 0,
        status: 'active',
        createdAt: new Date(),
    };
    tasks.unshift(newTask);
    return delayed(newTask);
};

export const completeTask = async (userId: string, taskId: string): Promise<{newBalance: number}> => {
    const user = users.find(u => u.id === userId);
    const task = tasks.find(t => t.id === taskId);

    if(!user || !task) return delayedError('User or Task not found');
    if(task.status !== 'active') return delayedError('Task is no longer active');
    if((completedTasksByUser[userId] || []).includes(taskId)) return delayedError('Task already completed');

    user.coins += task.coinsPerInteraction;
    task.completedCount++;
    if(task.completedCount >= task.target) {
        task.status = 'completed';
    }
    
    if(!completedTasksByUser[userId]) completedTasksByUser[userId] = [];
    completedTasksByUser[userId].push(taskId);

    return delayed({ newBalance: user.coins });
}

// --- ADMIN API ---
export const getAllUsers = async (): Promise<User[]> => delayed(users);

export const getGlobalStats = async (): Promise<{ totalUsers: number, totalTasks: number, completedTasks: number }> => {
    const completedTasks = tasks.reduce((acc, t) => acc + t.completedCount, 0);
    return delayed({
        totalUsers: users.length,
        totalTasks: tasks.length,
        completedTasks,
    });
};

export const adminAddCoins = async (targetUserId: string, amount: number): Promise<User> => {
    const user = users.find(u => u.id === targetUserId);
    if(!user) return delayedError('User not found.');
    user.coins += amount;
    return delayed(user);
};

export const adminToggleBlockUser = async (targetUserId: string): Promise<User> => {
    const user = users.find(u => u.id === targetUserId);
    if(!user) return delayedError('User not found.');
    user.isBlocked = !user.isBlocked;
    return delayed(user);
};