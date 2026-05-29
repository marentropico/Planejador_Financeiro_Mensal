
import React, { createContext, useState, useEffect, useContext, ReactNode } from 'react';
import { auth, googleProvider } from '../firebase/config';
import { SimpleUser, LocalProfileInfo } from '../types';
import { LocalDataService } from '../services/dataService';

interface AuthContextType {
    user: SimpleUser | null;
    localProfile: LocalProfileInfo | null;
    loading: boolean;
    handleSignup: (email: string, password: string) => Promise<void>;
    handleLogin: (email: string, password: string) => Promise<void>;
    handleGoogleLogin: () => Promise<void>;
    handleLocalProfileSelect: (profile: LocalProfileInfo) => void;
    handleLogout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<SimpleUser | null>(null);
    const [localProfile, setLocalProfile] = useState<LocalProfileInfo | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = auth.onAuthStateChanged(async (currentUser) => {
            setLoading(true);
            if (currentUser) {
                setUser({
                    uid: currentUser.uid,
                    email: currentUser.email,
                    displayName: currentUser.displayName,
                });
                setLocalProfile(null); // Clear local profile on cloud login
            } else {
                setUser(null);
            }
            setLoading(false);
        });
        return () => unsubscribe();
    }, []);

    const handleSignup = async (email: string, password: string): Promise<void> => {
        await auth.createUserWithEmailAndPassword(email, password);
    };

    const handleLogin = async (email: string, password: string): Promise<void> => {
        await auth.signInWithEmailAndPassword(email, password);
    };

    const handleGoogleLogin = async (): Promise<void> => {
        await auth.signInWithPopup(googleProvider);
    };

    const handleLocalProfileSelect = (profile: LocalProfileInfo) => {
        setLocalProfile(profile);
    };

    const handleLogout = async () => {
        if (user) {
            await auth.signOut();
        }
        if (localProfile) {
            setLocalProfile(null);
        }
    };

    const value = {
        user,
        localProfile,
        loading,
        handleSignup,
        handleLogin,
        handleGoogleLogin,
        handleLocalProfileSelect,
        handleLogout,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
