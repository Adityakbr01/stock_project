"use client";
import SignIn from '@/components/pages/SignIn';
import { useAuthStore } from '@/store/auth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

function Page() {
  const { user, loading } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    // Only show toast and redirect when loading is done
    if (!loading && user) {
      router.push('/');
    }
  }, [user, loading, router]);

  if (loading || user) {
    return (
      <div className="min-h-screen w-screen flex items-center justify-center text-white">
        <p>{loading ? 'Loading...' : 'Redirecting...'}</p>
      </div>
    );
  }

  return (
    <main className="min-h-screen w-screen flex items-center justify-center text-white">
      <SignIn />
    </main>
  );
}

export default Page;
