'use client';
import { useEffect, useState, useCallback } from "react";
import { API_BASE_URL } from "@/config";
import { LS_KEY, RESPONSE_STATUS } from "@/constants";
import { User } from "@/utils/auth";
import { useRouter } from "next/navigation";

const useAuth = () => {
    const router = useRouter();
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [user, setUser] = useState<User | null>(null);

    const logout = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/api/v1/userapp/auth/logout`, {
                method: 'POST',
                headers: {
                    "Authorization": `Bearer ${localStorage.getItem(LS_KEY.auth_token)}`,
                },
            });
            
            if (response.ok) {
                localStorage.removeItem(LS_KEY.auth_token);
                setIsAuthenticated(false);
                setUser(null);
                router.push("/auth");
            }
        } catch (error) {
            console.error("Error during logout:", error);
            // Force logout even if API call fails
            localStorage.removeItem(LS_KEY.auth_token);
            setIsAuthenticated(false);
            setUser(null);
            router.push("/auth");
        }
    };

    const handleUserDetails = useCallback(async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/api/v1/userapp/auth/me`, {
                headers: {
                    "Authorization": `Bearer ${localStorage.getItem(LS_KEY.auth_token)}`,
                },
            });
            const data = await response.json();
            console.log(data);
            if (data && data.status === RESPONSE_STATUS.success) {
                if(data.data.userType === 1){
                    data.data = { ...data.data, role: 'EMPLOYEE' };
                }else if(data.data.userType === 2){
                    data.data = { ...data.data, role: 'ADMIN' };
                }else if(data.data.userType === 3){
                    data.data = { ...data.data, role: 'MANAGER' };
                }
                setUser(data.data);
                setIsAuthenticated(true);
            }else if (data && data.status === RESPONSE_STATUS.unauthorized) {
                setIsAuthenticated(false);
                setUser(null);
                localStorage.removeItem(LS_KEY.auth_token);
                router.push("/auth");
            }
        } catch (error) {
            console.error("Error fetching user details:", error);
        }
    }, [router]);
    useEffect(() => {
        handleUserDetails();
    }, [handleUserDetails]);

    return { isAuthenticated, user, logout };

}

export default useAuth;