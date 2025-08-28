// // src/api/studentApi.ts
// import axios from "axios";

// const API_BASE_URL = import.meta.env.VITE_API_URL;
 
// // Change to your deployed backend URL when in production

// export const createReferral = async (customCode: string, referredBy?: string) => {
//   try {
//     const response = await axios.post(`${API_BASE_URL}/create-referral`, {
//       customCode,
//       referred_by: referredBy || null
//     });
//     return response.data;
//   } catch (error: any) {
//     throw error.response?.data || { message: "Server error" };
//   }
// };


// API Configuration
export const API_BASE_URL = 'http://localhost:3001/api'; // Adjust according to your backend

// API Response Types
interface ApiResponse {
  success: boolean;
  message: string;
  token?: string;
  profile?: any;
  referral_code?: string;
}

interface ReferralResponse {
  referral_code: string;
}

// API Functions
export const signupUser = async (userData: any): Promise<ApiResponse> => {
    try {
        const response = await fetch(`${API_BASE_URL}/signup`, {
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
            profile: data.profile,
            referral_code: data.referral_code
        };

    } catch (error: any) {
        return {
            success: false,
            message: error.message || 'Network error occurred'
        };
    }
};

export const createReferral = async (customCode: string, referred_by: string | null = null): Promise<ReferralResponse> => {
    try {
        const response = await fetch(`${API_BASE_URL}/create-referral`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ customCode, referred_by }),
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Failed to create referral');
        }

        return data;

    } catch (error: any) {
        throw new Error(error.message || 'Network error occurred');
    }
};