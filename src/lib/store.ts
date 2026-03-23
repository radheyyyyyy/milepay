'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface User {
    id: string;
    name: string;
    email: string;
    role: 'CLIENT' | 'FREELANCER';
    bio?: string;
    portfolioLink?: string;
    upiId?: string;
    bankAccountNumber?: string;    // ← add
    razorpayLinkedAccount?: string; // ← add
}

interface AuthStore {
    user: User | null;
    token: string | null;
    _hasHydrated: boolean;
    setHasHydrated: (val: boolean) => void;
    setAuth: (user: User, token: string) => void;
    logout: () => void;
    isAuthenticated: () => boolean;
}

export const useAuthStore = create<AuthStore>()(
    persist(
        (set, get) => ({
            user: null,
            token: null,
            _hasHydrated: false,
            setHasHydrated: (val) => set({ _hasHydrated: val }),
            setAuth: (user, token) => {
                set({ user, token });
                document.cookie = `token=${token}; path=/; max-age=${7 * 24 * 60 * 60}; SameSite=Lax`;
            },
            logout: () => {
                set({ user: null, token: null });
                document.cookie = 'token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT';
                window.location.href = '/login';
            },
            isAuthenticated: () => !!get().token,
        }),
        {
            name: 'milepay-auth',
            onRehydrateStorage: () => (state) => {
                state?.setHasHydrated(true);
            },
        }
    )
);