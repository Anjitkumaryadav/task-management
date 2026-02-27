import { create } from 'zustand';
import Cookies from 'js-cookie';
import { User } from '../api/auth';

interface AuthState {
    user: User | null;
    token: string | null;
    setAuth: (user: User, token: string) => void;
    logout: () => void;
}

const getInitialState = () => {
    const token = Cookies.get('token');
    const userStr = Cookies.get('user');
    let user = null;

    if (userStr) {
        try {
            user = JSON.parse(userStr);
        } catch (e) {
            console.error('Failed to parse user from cookies');
        }
    }

    return { token: token || null, user };
};

export const useAuthStore = create<AuthState>((set) => ({
    ...getInitialState(),
    setAuth: (user, token) => {
        Cookies.set('token', token, { expires: 7 }); // 7 days
        Cookies.set('user', JSON.stringify(user), { expires: 7 });
        set({ user, token });
    },
    logout: () => {
        Cookies.remove('token');
        Cookies.remove('user');
        set({ user: null, token: null });
    },
}));
