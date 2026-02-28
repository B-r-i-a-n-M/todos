import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Sign In — TaskFlow',
    description: 'Sign in to your TaskFlow account',
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="min-h-screen flex items-center justify-center bg-bg-primary p-4">
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-1/4 -left-32 w-96 h-96 rounded-full bg-accent/10 blur-3xl" />
                <div className="absolute bottom-1/4 -right-32 w-96 h-96 rounded-full bg-accent/5 blur-3xl" />
            </div>
            <div className="relative w-full max-w-md animate-scale-in">
                {children}
            </div>
        </div>
    );
}
