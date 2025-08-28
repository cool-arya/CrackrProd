// authAPI.ts - API functions for authentication

export interface SignupData {
    name: string;
    email: string;
    phone: string;
    category: string;
    caste: string;
    state: string;
    target_air: string;
    target_college: string;
}

export interface LoginData {
    email: string;
    phone: string;
}

export interface AuthResponse {
    success: boolean;
    message: string;
    token?: string;
    profile?: any;
}

// Base URL for your API - adjust according to your backend
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/';

export const signupUser = async (userData: SignupData): Promise<AuthResponse> => {
    try {
        const response = await fetch(`${API_BASE_URL}/auth/signup`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(userData),
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Signup failed');
        }

        return {
            success: true,
            message: data.message,
            token: data.token,
            profile: data.profile
        };

    } catch (error: any) {
        return {
            success: false,
            message: error.message || 'Network error occurred'
        };
    }
};

export const loginUser = async (loginData: LoginData): Promise<AuthResponse> => {
    try {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(loginData),
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Login failed');
        }

        return {
            success: true,
            message: data.message,
            token: data.token,
            profile: data.profile
        };

    } catch (error: any) {
        return {
            success: false,
            message: error.message || 'Network error occurred'
        };
    }
};

export const getUserProfile = async (token: string): Promise<any> => {
    try {
        const response = await fetch(`${API_BASE_URL}/auth/profile`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Failed to fetch profile');
        }

        return data.profile;

    } catch (error: any) {
        throw new Error(error.message || 'Network error occurred');
    }
};

// Utility functions for token management
export const saveToken = (token: string): void => {
    localStorage.setItem('crackr_token', token);
};

export const getToken = (): string | null => {
    return localStorage.getItem('crackr_token');
};

export const removeToken = (): void => {
    localStorage.removeItem('crackr_token');
};

export const isTokenValid = (token: string): boolean => {
    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        const currentTime = Date.now() / 1000;
        return payload.exp > currentTime;
    } catch {
        return false;
    }
};