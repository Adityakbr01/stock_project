"use client";

import SignUp from '@/components/pages/SignUp';
import { useAuthStore } from '@/store/auth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

function Page() {
    const user = useAuthStore((state) => state.user);
    const router = useRouter();

    useEffect(() => {
        if (user) {
            router.push('/')
        }
    }, [user,router]);

    if (user) {
        return (
            <div className="min-h-screen w-full flex items-center justify-center text-white">
                <p>Redirecting...</p>
            </div>
        );
    }

    return (
        <main className="min-h-screen w-full flex items-center justify-center text-white">
            <SignUp />
        </main>
    );
}

export default Page;
