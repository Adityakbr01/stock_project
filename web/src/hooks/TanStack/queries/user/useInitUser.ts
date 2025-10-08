// hooks/useInitUser.ts
import { useEffect } from "react";
import api from "@/api/axios";
import { useAuthStore } from "@/store/auth";
import { usePathname, useRouter } from "next/navigation";
import { AxiosError } from "axios";

// Public routes that don't require authentication
const publicRoutes = ["/", "/about", "/contact", "/signin", "/signup/newUser"];

export const useInitUser = () => {
    const { setUser, clearAuth, setLoading } = useAuthStore();
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        const loadUser = async () => {
            try {
                setLoading(true); // start loading
                const { data } = await api.get("/auth/profile");
                const userFromApi = data.data.user;
                const currentSubscription = data.data.currentSubscription;

                setUser({
                    ...userFromApi,
                    subscriptions: userFromApi.subscriptions || [],
                    currentSubscription,
                });

            } catch (error: unknown) {
                // Narrow to AxiosError
                if ((error as AxiosError)?.isAxiosError) {
                    const axiosError = error as AxiosError<{ message: string }>;
                    console.error("Error fetching user:", axiosError.response?.data?.message);
                } else {
                    console.error("Unexpected error:", error);
                }

                clearAuth();

                // Only redirect if NOT a public route
                if (!publicRoutes.includes(pathname)) {
                    router.push("/signin");
                }
            } finally {
                setLoading(false); // done loading
            }
        };

        loadUser();
    }, [pathname, router, setUser, clearAuth, setLoading]);
};
