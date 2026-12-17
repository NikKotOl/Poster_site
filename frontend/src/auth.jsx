import { createContext, useContext, useEffect, useState } from 'react';
import { getMe, login, logout, register } from './api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            setLoading(false);
            return;
        }

        getMe()
            .then((me) => setUser(me))
            .catch(() => {
                logout();
                setUser(null);
            })
            .finally(() => setLoading(false));
    }, []);

    async function signIn(email, password) {
        await login({ email, password });
        const me = await getMe();
        setUser(me);
        return me;
    }

    async function signUp(data) {
        await register(data);
        return signIn(data.email, data.password);
    }

    function signOut() {
        logout();
        setUser(null);
    }

    return (
        <AuthContext.Provider value={{ user, loading, signIn, signUp, signOut }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}