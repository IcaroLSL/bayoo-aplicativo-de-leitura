import { useEffect, useState } from 'react';

export interface ThemeManagerInterface {
    status: boolean;
    toggle: () => void;
}

export function useTheme(): ThemeManagerInterface {
    const [isDark, setIsDark] = useState<boolean>(() => {
        try {
            if (typeof window === 'undefined') return false;
            const saved = localStorage.getItem('theme');
            if (saved) return saved === 'dark';
            const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
            return !!prefersDark;
        } catch {
            return false;
        }
    });

    useEffect(() => {
        if (typeof document !== 'undefined') {
            if (isDark) document.documentElement.classList.add('dark');
            else document.documentElement.classList.remove('dark');
        }

        try {
            if (typeof window !== 'undefined') localStorage.setItem('theme', isDark ? 'dark' : 'light');
        } catch {}
    }, [isDark]);

    const toggle = () => setIsDark((v) => !v);

    return { status: isDark, toggle };
}