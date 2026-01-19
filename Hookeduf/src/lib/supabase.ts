import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

// Validate and clean Supabase URL
let cleanedUrl = supabaseUrl?.trim();
if (cleanedUrl && !cleanedUrl.startsWith('http://') && !cleanedUrl.startsWith('https://')) {
  cleanedUrl = `https://${cleanedUrl}`;
}
// Remove trailing slash if present
cleanedUrl = cleanedUrl?.replace(/\/$/, '');

if (!cleanedUrl || !supabaseAnonKey) {
  const errorMsg = !cleanedUrl 
    ? 'Missing EXPO_PUBLIC_SUPABASE_URL in .env file. Please add your Supabase URL.'
    : 'Missing EXPO_PUBLIC_SUPABASE_ANON_KEY in .env file. Please add your Supabase anon key.';
  
  console.error('Supabase configuration error:', errorMsg);
  throw new Error(errorMsg);
}

// Validate URL format
try {
  new URL(cleanedUrl);
} catch (e) {
  throw new Error(`Invalid Supabase URL format: ${cleanedUrl}. Please check your .env file.`);
}

// Use localStorage for web, AsyncStorage for native
const storage = Platform.OS === 'web' 
  ? {
      getItem: (key: string) => {
        if (typeof window !== 'undefined') {
          return Promise.resolve(window.localStorage.getItem(key));
        }
        return Promise.resolve(null);
      },
      setItem: (key: string, value: string) => {
        if (typeof window !== 'undefined') {
          window.localStorage.setItem(key, value);
        }
        return Promise.resolve();
      },
      removeItem: (key: string) => {
        if (typeof window !== 'undefined') {
          window.localStorage.removeItem(key);
        }
        return Promise.resolve();
      },
    }
  : AsyncStorage;

export const supabase = createClient(cleanedUrl, supabaseAnonKey.trim(), {
  auth: {
    storage: storage as any,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: Platform.OS === 'web',
  },
  global: {
    fetch: (...args) => {
      // Better fetch error handling for web
      return fetch(...args).catch((error) => {
        console.error('Network error:', error);
        throw new Error(`Network error: Unable to connect to Supabase. Please check your internet connection and Supabase URL (${cleanedUrl}).`);
      });
    },
  },
});







