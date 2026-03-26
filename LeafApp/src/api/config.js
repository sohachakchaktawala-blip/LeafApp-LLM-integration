import { Platform } from 'react-native';

// Use your computer's local WiFi IP for physical devices or Expo Go
// 10.0.2.2 is usually the default for Android Emulators to reach the host's localhost
const LOCAL_IP = '10.23.169.157'; // Your PC's current WiFi IP Address
const PORT = '8000';

// Detect if we're running in web, Android emulator, or real device
export const BASE_URL = Platform.OS === 'web' 
    ? `http://localhost:${PORT}`
    : `http://${LOCAL_IP}:${PORT}`;

export const API_ENDPOINTS = {
    LOGIN: `${BASE_URL}/auth/login`,
    REGISTER: `${BASE_URL}/auth/register`,
    PREDICT: `${BASE_URL}/predict`,
    HISTORY: `${BASE_URL}/history`,
    CHAT: `${BASE_URL}/chat`,
    // Feedback endpoint doesn't exist yet in backend but preparing it
    FEEDBACK: `${BASE_URL}/feedback`, 
};
