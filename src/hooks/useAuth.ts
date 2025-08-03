import { useContext } from 'react';
import { AuthContext } from '../contexts/AuthContext';

// Custom hook to consume AuthContext
// This is a common pattern but the context itself doesn't export a hook.
// So we create our own or use useContext directly.
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
