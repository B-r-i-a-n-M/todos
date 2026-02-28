'use client';

import { useTheme } from '@/components/ThemeProvider';
import { createClient } from '@/lib/supabase/client';
import { useEffect, useState } from 'react';
import type { ThemeName, Profile } from '@/lib/types';
import { signOut } from '@/app/actions';

const themes: { value: ThemeName; label: string; accent: string; bg: string }[] = [
    { value: 'midnight', label: 'Midnight', accent: '#6366f1', bg: '#0f172a' },
    { value: 'emerald', label: 'Emerald', accent: '#10b981', bg: '#022c22' },
    { value: 'sunset', label: 'Sunset', accent: '#f97316', bg: '#1c1017' },
];

export default function SettingsPage() {
    const { theme, setTheme } = useTheme();
    const [profile, setProfile] = useState<Profile | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadProfile = async () => {
            const supabase = createClient();
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                const { data } = await supabase
                    .from('profiles')
                    .select('*')
                    .eq('id', user.id)
                    .single();
                setProfile(data);
            }
            setLoading(false);
        };
        loadProfile();
    }, []);

    const handleToggleSync = async () => {
        if (!profile) return;
        const supabase = createClient();
        const newVal = !profile.google_calendar_sync;
        await supabase
            .from('profiles')
            .update({ google_calendar_sync: newVal, updated_at: new Date().toISOString() })
            .eq('id', profile.id);
        setProfile({ ...profile, google_calendar_sync: newVal });
    };

    const handleConnectGoogle = () => {
        window.location.href = '/api/auth/google';
    };

    return (
        <div className="animate-fade-in">
            <h1 className="text-2xl sm:text-3xl font-bold text-text-primary mb-2">Settings</h1>
            <p className="text-text-muted text-sm mb-8">Customize your TaskFlow experience</p>

            {/* Theme Center */}
            <section className="mb-10">
                <h2 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="5" />
                        <line x1="12" y1="1" x2="12" y2="3" />
                        <line x1="12" y1="21" x2="12" y2="23" />
                        <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                        <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                        <line x1="1" y1="12" x2="3" y2="12" />
                        <line x1="21" y1="12" x2="23" y2="12" />
                        <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                        <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                    </svg>
                    Theme Center
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {themes.map((t) => (
                        <button
                            key={t.value}
                            onClick={() => setTheme(t.value)}
                            className={`glass-card p-5 text-left transition-all duration-300 ${theme === t.value
                                    ? 'ring-2 ring-accent scale-[1.02]'
                                    : 'hover:scale-[1.01]'
                                }`}
                        >
                            <div className="flex items-center gap-3 mb-3">
                                <div
                                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                                    style={{ background: t.accent + '22' }}
                                >
                                    <div className="w-5 h-5 rounded-lg" style={{ background: t.accent }} />
                                </div>
                                <span className="font-semibold text-text-primary">{t.label}</span>
                            </div>
                            <div className="flex gap-2">
                                <div className="w-8 h-4 rounded" style={{ background: t.bg }} />
                                <div className="w-8 h-4 rounded" style={{ background: t.accent }} />
                                <div className="w-8 h-4 rounded" style={{ background: t.accent + '44' }} />
                            </div>
                            {theme === t.value && (
                                <div className="mt-3 text-xs font-medium" style={{ color: t.accent }}>
                                    ✓ Active
                                </div>
                            )}
                        </button>
                    ))}
                </div>
            </section>

            {/* Google Calendar */}
            <section className="mb-10">
                <h2 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                        <line x1="16" y1="2" x2="16" y2="6" />
                        <line x1="8" y1="2" x2="8" y2="6" />
                        <line x1="3" y1="10" x2="21" y2="10" />
                    </svg>
                    Google Calendar
                </h2>

                {loading ? (
                    <div className="glass-card p-6">
                        <div className="h-4 w-48 bg-bg-card rounded animate-pulse" />
                    </div>
                ) : profile?.google_access_token ? (
                    <div className="glass-card p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-text-primary font-medium">Google Calendar Connected</p>
                                <p className="text-text-muted text-sm mt-1">
                                    New tasks will {profile.google_calendar_sync ? '' : 'not '}be synced to your calendar
                                </p>
                            </div>
                            <button
                                onClick={handleToggleSync}
                                className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors duration-200 ${profile.google_calendar_sync ? 'bg-accent' : 'bg-border'
                                    }`}
                            >
                                <span
                                    className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition-transform duration-200 ${profile.google_calendar_sync ? 'translate-x-6' : 'translate-x-1'
                                        }`}
                                />
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="glass-card p-6">
                        <p className="text-text-secondary mb-4">
                            Connect your Google account to sync tasks with Google Calendar.
                        </p>
                        <button onClick={handleConnectGoogle} className="btn btn-primary">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2h-4" />
                                <polyline points="10 17 15 12 10 7" />
                                <line x1="15" y1="12" x2="3" y2="12" />
                            </svg>
                            Connect Google Calendar
                        </button>
                    </div>
                )}
            </section>

            {/* Account */}
            <section>
                <h2 className="text-lg font-semibold text-text-primary mb-4">Account</h2>
                <div className="glass-card p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-text-primary font-medium">{profile?.email || 'Loading...'}</p>
                            <p className="text-text-muted text-sm mt-1">Signed in</p>
                        </div>
                        <button
                            onClick={() => signOut()}
                            className="btn btn-secondary text-sm"
                        >
                            Sign Out
                        </button>
                    </div>
                </div>
            </section>
        </div>
    );
}
