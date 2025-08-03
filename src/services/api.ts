import { User, Task, TaskType } from '../types';

// Helper to handle API responses and errors
const handleResponse = async (response: Response) => {
    // Handle cases like 204 No Content
    if (response.status === 204 || response.headers.get('content-length') === '0') {
      return;
    }
    
    const data = await response.json();

    if (!response.ok) {
        // Use the error message from the backend, or a default
        throw new Error(data.message || 'An API error occurred');
    }

    return data;
};

// --- AUTH API ---
export const login = async (email: string, password: string): Promise<User> => {
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  return handleResponse(response);
};

export const register = async (email: string, password: string): Promise<User> => {
  const response = await fetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  return handleResponse(response);
};

export const logout = async (): Promise<void> => {
  await fetch('/api/auth/logout', { method: 'POST' });
};

export const getCurrentUser = async (): Promise<User> => {
  const response = await fetch('/api/auth/user');
  return handleResponse(response);
};

// --- TASK API ---
export const getAvailableTasks = async (): Promise<Task[]> => {
    const response = await fetch('/api/tasks/available');
    return handleResponse(response);
};

export const getMyTasks = async (userId: string): Promise<Task[]> => {
    return handleResponse(await fetch('/api/tasks/my'));
};

export const createTask = async (userId: string, data: { link: string, type: TaskType, target: number, coinsPerInteraction: number }): Promise<Task> => {
    const response = await fetch('/api/tasks/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });
    return handleResponse(response);
};

export const completeTask = async (userId: string, taskId: string): Promise<{newBalance: number}> => {
    const response = await fetch('/api/tasks/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ taskId }),
    });
    return handleResponse(response);
}

// --- ADMIN API ---
export const getAllUsers = async (): Promise<User[]> => {
    const response = await fetch('/api/admin/users');
    return handleResponse(response);
};

export const getGlobalStats = async (): Promise<{ totalUsers: number, totalTasks: number, completedTasks: number }> => {
    const response = await fetch('/api/admin/stats');
    return handleResponse(response);
};

export const adminAddCoins = async (targetUserId: string, amount: number): Promise<User> => {
    const response = await fetch('/api/admin/add-coins', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetUserId, amount }),
    });
    return handleResponse(response);
};

export const adminToggleBlockUser = async (targetUserId: string): Promise<User> => {
    const response = await fetch('/api/admin/toggle-block', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetUserId }),
    });
    return handleResponse(response);
};
