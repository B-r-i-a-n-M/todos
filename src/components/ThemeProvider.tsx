'use client';

import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { ThemeName } from '@/lib/types';

interface ThemeContextType {
    theme: ThemeName;
    setTheme: (theme: ThemeName) => void;
}

const ThemeContext = createContext<ThemeContextType>({
    theme: 'midnight',
    setTheme: () => { },
});

export const useTheme = () => useContext(ThemeContext);

export function ThemeProvider({ children, initialTheme = 'midnight' }: { children: React.ReactNode; initialTheme?: ThemeName }) {
    const [theme, setThemeState] = useState<ThemeName>(initialTheme);

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
    }, [theme]);

    const setTheme = useCallback(async (newTheme: ThemeName) => {
        setThemeState(newTheme);
        document.documentElement.setAttribute('data-theme', newTheme);

        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
            await supabase
                .from('profiles')
                .update({ theme: newTheme, updated_at: new Date().toISOString() })
                .eq('id', user.id);
        }
    }, []);

    return (
        <ThemeContext.Provider value={{ theme, setTheme }}>
            {children}
        </ThemeContext.Provider>
    );
}
