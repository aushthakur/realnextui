import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../contexts/AuthContext';

export default function DashboardRedirect() {
    const router = useRouter();
    const { user, loading } = useAuth(); // Need loading state

    useEffect(() => {
        if (loading) return; // Wait for initial auth check to finish

        if (!user) {
            router.replace('/auth/login');
            return;
        }

        if (user.is_super_admin) {
            router.replace('/admin');
        } else if (user.context?.partner) {
            router.replace('/partner');
        } else {
            router.replace('/analytics');
        }
    }, [router, user, loading]);

    return (
        <div className="min-h-screen bg-[#0E1117] flex items-center justify-center">
            <div className="flex flex-col items-center">
                <div className="w-16 h-16 border-4 border-primary/20 border-t-primary rounded-full animate-spin mb-6" />
                <p className="text-primary font-medium tracking-normal text-[10px] animate-pulse">Routing...</p>
            </div>
        </div>
    );
}
