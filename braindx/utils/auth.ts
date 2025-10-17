
import { LS_KEY } from "@/constants";

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'MANAGER' | 'EMPLOYEE';
  userType: number;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  role?: 'ADMIN' | 'MANAGER' | 'EMPLOYEE';
}

class AuthService {
  private token: string | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      this.token = localStorage.getItem(LS_KEY.auth_token);
    }
  }
  setToken(token: string): void {
    this.token = token;
    if (typeof window !== 'undefined') {
      localStorage.setItem(LS_KEY.auth_token, token);
    }
  }

  getToken(): string | null {
    // Ensure token is synchronized with localStorage
    if (typeof window !== 'undefined' && !this.token) {
      this.token = localStorage.getItem(LS_KEY.auth_token);
    }
    return this.token;
  }


  async fetchWithAuth(url: string, options: RequestInit = {}): Promise<Response> {
    const token = this.getToken();
    
    if (!token) {
      throw new Error('No authentication token available');
    }

    const response = await fetch(url, {
      ...options,
      headers: {
        ...options.headers,
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (response.status === 401) {
      throw new Error('Authentication expired');
    }

    return response;
  }
}

export const authService = new AuthService();