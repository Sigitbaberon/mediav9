// This file acts as the entire backend API, running on Cloudflare Pages Functions.
// It simulates a database (like D1) with in-memory arrays.
// It handles routing and JWT-based authentication with HttpOnly cookies.

// --- Cloudflare Pages Function Types ---
interface EventContext<Env = any, Params = any, Data = unknown> {
    request: Request;
    env: Env;
    params: Params;
    waitUntil: (promise: Promise<any>) => void;
    next: (input?: Request | string, init?: RequestInit) => Promise<Response>;
    data: Data;
}
type PagesFunction = (context: EventContext) => Promise<Response>;


// --- Types (copied from frontend for consistency) ---
enum TaskType {
  LIKE = 'Like',
  FOLLOW = 'Follow',
  VIEW = 'View',
}

interface Task {
  id: string;
  creatorId: string;
  creatorEmail: string;
  link: string;
  type: TaskType;
  coinsPerInteraction: number;
  target: number;
  completedCount: number;
  status: 'active' | 'completed' | 'blocked';
  createdAt: Date;
}

interface User {
  id: string;
  email: string;
  role: 'user' | 'admin';
  coins: number;
  isBlocked: boolean;
  createdAt: Date;
}

// --- In-Memory Database Simulation (like Cloudflare D1) ---
// In a real app, this data would be in a D1 database.
const users: User[] = [
  { id: '1', email: 'user@example.com', role: 'user', coins: 100, isBlocked: false, createdAt: new Date() },
  { id: '2', email: 'admin@example.com', role: 'admin', coins: 1000, isBlocked: false, createdAt: new Date() },
];

const tasks: Task[] = [
  { id: 't1', creatorId: '1', creatorEmail: 'user@example.com', link: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', type: TaskType.VIEW, coinsPerInteraction: 10, target: 50, completedCount: 23, status: 'active', createdAt: new Date() },
  { id: 't2', creatorId: '2', creatorEmail: 'admin@example.com', link: 'https://www.instagram.com/reactjsofficial', type: TaskType.FOLLOW, coinsPerInteraction: 15, target: 20, completedCount: 5, status: 'active', createdAt: new Date() },
  { id: 't3', creatorId: '1', creatorEmail: 'user@example.com', link: 'https://www.facebook.com/react', type: TaskType.LIKE, coinsPerInteraction: 5, target: 100, completedCount: 100, status: 'completed', createdAt: new Date(Date.now() - 86400000) },
];

const completedTasksByUser: { [userId: string]: string[] } = {
    '1': [],
    '2': ['t1'],
};

// --- Simple JWT & Auth Helpers ---
// In a real app, use a robust library and a real secret stored in Cloudflare's secrets.
const JWT_SECRET = 'your-super-secret-key-that-is-at-least-32-chars-long';

const base64UrlEncode = (data: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(data))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const base64UrlDecode = (str: string) => new Uint8Array(atob(str.replace(/-/g, '+').replace(/_/g, '/')).split('').map(c => c.charCodeAt(0)));

const createJwt = (payload: object) => {
    const header = { alg: 'none', typ: 'JWT' };
    const encodedHeader = btoa(JSON.stringify(header)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    const encodedPayload = btoa(JSON.stringify(payload)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    return `${encodedHeader}.${encodedPayload}.`; // Note the trailing dot for an unsecured JWT
};

const verifyJwt = (token: string): { userId: string } | null => {
    try {
        const [headerB64, payloadB64] = token.split('.');
        if (!headerB64 || !payloadB64) return null;
        const payloadStr = atob(payloadB64.replace(/-/g, '+').replace(/_/g, '/'));
        const payload = JSON.parse(payloadStr);
        return payload; // No signature check for this demo
    } catch (e) {
        return null;
    }
};

const parseCookies = (cookieHeader: string | null) => {
    const cookies: { [key: string]: string } = {};
    if (cookieHeader) {
        cookieHeader.split(';').forEach(cookie => {
            const parts = cookie.match(/(.*?)=(.*)$/)
            if(parts) {
               cookies[parts[1].trim()] = (parts[2] || '').trim();
            }
        });
    }
    return cookies;
};

// --- Request Handler ---
const handleRequest = async (request: Request) => {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method;
    const cookies = parseCookies(request.headers.get('Cookie'));
    const token = cookies.raxnet_token;

    // A simple router
    try {
        // --- PUBLIC ROUTES ---
        if (method === 'POST' && path === '/api/auth/login') {
            const { email } = await request.json();
            const user = users.find(u => u.email === email);
            if (!user || user.isBlocked) {
                return new Response(JSON.stringify({ message: 'Invalid credentials or user blocked.' }), { status: 401 });
            }
            const jwt = createJwt({ userId: user.id });
            const headers = new Headers();
            headers.set('Set-Cookie', `raxnet_token=${jwt}; HttpOnly; Path=/; SameSite=Strict; Max-Age=86400`); // 1 day expiry
            headers.set('Content-Type', 'application/json');
            return new Response(JSON.stringify(user), { status: 200, headers });
        }
        
        if (method === 'POST' && path === '/api/auth/register') {
            const { email } = await request.json();
            if (users.some(u => u.email === email)) {
                return new Response(JSON.stringify({ message: 'User with this email already exists.' }), { status: 409 });
            }
            const newUser: User = { id: String(users.length + 1), email, role: 'user', coins: 50, isBlocked: false, createdAt: new Date() };
            users.push(newUser);
            completedTasksByUser[newUser.id] = [];
            
            const jwt = createJwt({ userId: newUser.id });
            const headers = new Headers();
            headers.set('Set-Cookie', `raxnet_token=${jwt}; HttpOnly; Path=/; SameSite=Strict; Max-Age=86400`);
            headers.set('Content-Type', 'application/json');
            return new Response(JSON.stringify(newUser), { status: 201, headers });
        }
        
        if (method === 'POST' && path === '/api/auth/logout') {
            const headers = new Headers();
            headers.set('Set-Cookie', `raxnet_token=; HttpOnly; Path=/; SameSite=Strict; Max-Age=0`); // Expire cookie
            return new Response(JSON.stringify({ message: 'Logged out' }), { status: 200, headers });
        }

        // --- PROTECTED ROUTES ---
        const decodedToken = verifyJwt(token);
        if (!decodedToken) {
            return new Response(JSON.stringify({ message: 'Unauthorized' }), { status: 401 });
        }
        const currentUser = users.find(u => u.id === decodedToken.userId);
        if (!currentUser) {
            return new Response(JSON.stringify({ message: 'User not found' }), { status: 401 });
        }

        if (method === 'GET' && path === '/api/auth/user') {
            return new Response(JSON.stringify(currentUser), { status: 200 });
        }
        
        if (method === 'GET' && path === '/api/tasks/my') {
            const myTasks = tasks.filter(t => t.creatorId === currentUser.id).sort((a,b) => b.createdAt.getTime() - a.createdAt.getTime());
            return new Response(JSON.stringify(myTasks), { status: 200 });
        }
        
        if (method === 'GET' && path === '/api/tasks/available') {
            const completed = completedTasksByUser[currentUser.id] || [];
            const available = tasks.filter(t => t.status === 'active' && t.creatorId !== currentUser.id && !completed.includes(t.id));
            return new Response(JSON.stringify(available), { status: 200 });
        }

        if (method === 'POST' && path === '/api/tasks/create') {
            const { link, type, target, coinsPerInteraction } = await request.json();
            const totalCost = target * coinsPerInteraction;
            if (currentUser.coins < totalCost) {
                return new Response(JSON.stringify({ message: 'Insufficient coins.' }), { status: 400 });
            }
            currentUser.coins -= totalCost;
            const newTask: Task = { id: `t${tasks.length + 1}`, creatorId: currentUser.id, creatorEmail: currentUser.email, link, type, target, coinsPerInteraction, completedCount: 0, status: 'active', createdAt: new Date() };
            tasks.unshift(newTask);
            return new Response(JSON.stringify(newTask), { status: 201 });
        }
        
        if (method === 'POST' && path === '/api/tasks/complete') {
            const { taskId } = await request.json();
            const task = tasks.find(t => t.id === taskId);
            if (!task || task.status !== 'active' || (completedTasksByUser[currentUser.id] || []).includes(taskId)) {
                return new Response(JSON.stringify({ message: 'Task not available or already completed.' }), { status: 400 });
            }
            currentUser.coins += task.coinsPerInteraction;
            task.completedCount++;
            if (task.completedCount >= task.target) {
                task.status = 'completed';
            }
            if(!completedTasksByUser[currentUser.id]) completedTasksByUser[currentUser.id] = [];
            completedTasksByUser[currentUser.id].push(taskId);
            return new Response(JSON.stringify({ newBalance: currentUser.coins }), { status: 200 });
        }
        
        // --- ADMIN ROUTES ---
        if (currentUser.role !== 'admin' && path.startsWith('/api/admin')) {
           return new Response(JSON.stringify({ message: 'Forbidden' }), { status: 403 });
        }
        
        if(method === 'GET' && path === '/api/admin/stats'){
            const completedTaskCount = tasks.reduce((acc, t) => acc + t.completedCount, 0);
            const stats = { totalUsers: users.length, totalTasks: tasks.length, completedTasks: completedTaskCount };
            return new Response(JSON.stringify(stats), { status: 200 });
        }
        
        if(method === 'GET' && path === '/api/admin/users'){
            return new Response(JSON.stringify(users), { status: 200 });
        }
        
        if(method === 'POST' && path === '/api/admin/add-coins'){
            const { targetUserId, amount } = await request.json();
            const targetUser = users.find(u => u.id === targetUserId);
            if(!targetUser) return new Response(JSON.stringify({message: 'User not found'}), { status: 404 });
            targetUser.coins += amount;
            return new Response(JSON.stringify(targetUser), { status: 200 });
        }
        
        if(method === 'POST' && path === '/api/admin/toggle-block'){
            const { targetUserId } = await request.json();
            const targetUser = users.find(u => u.id === targetUserId);
            if(!targetUser) return new Response(JSON.stringify({message: 'User not found'}), { status: 404 });
            targetUser.isBlocked = !targetUser.isBlocked;
            return new Response(JSON.stringify(targetUser), { status: 200 });
        }

        return new Response(JSON.stringify({ message: 'Not Found' }), { status: 404 });
    } catch (e: any) {
        return new Response(JSON.stringify({ message: 'Server Error', error: e.message }), { status: 500 });
    }
};

// Cloudflare Pages Function entry point
export const onRequest: PagesFunction = async ({ request }) => {
    const response = await handleRequest(request);
    if (!response.headers.has('Content-Type')) {
        response.headers.set('Content-Type', 'application/json');
    }
    return response;
};