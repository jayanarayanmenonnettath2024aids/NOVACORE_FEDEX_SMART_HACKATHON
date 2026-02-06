import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import api from '../lib/api';

interface AuthContextType {
    user: User | null;
    login: (email: string, password: string) => Promise<User | null>;
    logout: () => void;
    isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);

    // Check for persisted user on mount
    useEffect(() => {
        const storedUser = localStorage.getItem('dca_user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
    }, []);

    const login = async (email: string, password: string): Promise<User | null> => {
        try {
            const { data } = await api.post('/auth/login', { email, password });

            const user: User = {
                id: data._id,
                name: data.name,
                email: data.email,
                role: data.role,
                avatar: data.avatar // Optional if backend sends it
            };

            // Store full data including token in localStorage
            localStorage.setItem('dca_user', JSON.stringify({ ...user, token: data.token, dcaId: data.dcaId }));
            setUser(user);
            return user;
        } catch (error) {
            console.error("Login failed", error);
            return null;
        }
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('dca_user');
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
