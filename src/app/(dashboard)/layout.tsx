import { createClient } from '@/lib/supabase/server';
import Sidebar from '@/components/Sidebar';
import BottomNav from '@/components/BottomNav';
import { ThemeProvider } from '@/components/ThemeProvider';
import { redirect } from 'next/navigation';
import type { ThemeName } from '@/lib/types';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        redirect('/login');
    }

    const { data: profile } = await supabase
        .from('profiles')
        .select('theme')
        .eq('id', user.id)
        .single();

    const theme = (profile?.theme as ThemeName) || 'midnight';

    return (
        <ThemeProvider initialTheme={theme}>
            <div className="min-h-screen bg-bg-primary">
                <Sidebar />
                <main className="lg:ml-64 min-h-screen pb-20 lg:pb-0">
                    <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8">
                        {children}
                    </div>
                </main>
                <BottomNav />
            </div>
        </ThemeProvider>
    );
}
