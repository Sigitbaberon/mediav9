
import { useContext } from 'react';
// Correctly import the context from the .tsx file.
// The file path should match the actual location of your AuthContext file.
// Assuming it's in `../contexts/AuthContext.tsx`
import { useAuth as useAuthContext } from '../contexts/AuthContext';

export const useAuth = () => {
    return useAuthContext();
};
