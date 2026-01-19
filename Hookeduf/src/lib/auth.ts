import { supabase } from './supabase';
import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';

// Complete auth session for Google OAuth
WebBrowser.maybeCompleteAuthSession();

export interface AuthUser {
  id: string;
  email?: string;
  user_metadata?: {
    full_name?: string;
    avatar_url?: string;
  };
}

export const signUpWithEmail = async (email: string, password: string) => {
  try {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
      options: {
        emailRedirectTo: typeof window !== 'undefined' ? window.location.origin : undefined,
        // Auto-confirm if possible (requires email confirmation to be disabled in Supabase)
      },
    });
    
    if (error) {
      console.error('Supabase signup error:', error);
      
      // Handle network/fetch errors
      if (error.message?.includes('Failed to fetch') || error.message?.includes('NetworkError') || error.message?.includes('fetch')) {
        throw new Error('Network error: Unable to connect to Supabase. Please check:\n1. Your internet connection\n2. Your Supabase URL in .env file\n3. That your Supabase project is active');
      }
      
      // Handle specific error cases
      if (error.status === 429) {
        throw new Error('Too many requests. Please wait a few minutes before trying again.');
      }
      if (error.message.includes('already registered') || error.message.includes('already exists')) {
        throw new Error('This email is already registered. Please sign in instead or use a different email.');
      }
      throw error;
    }
    
    return data;
  } catch (error: any) {
    // Re-throw with better error messages
    if (error.message) {
      throw error;
    }
    throw new Error('Sign up failed. Please try again.');
  }
};

export const signInWithEmail = async (email: string, password: string) => {
  try {
    const trimmedEmail = email.trim().toLowerCase();
    
    if (!trimmedEmail || !password) {
      throw new Error('Email and password are required.');
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: trimmedEmail,
      password: password,
    });
    
    if (error) {
      console.error('Supabase auth error:', error);
      
      // Handle network/fetch errors
      if (error.message?.includes('Failed to fetch') || error.message?.includes('NetworkError') || error.message?.includes('fetch')) {
        throw new Error('Network error: Unable to connect to Supabase. Please check:\n1. Your internet connection\n2. Your Supabase URL in .env file\n3. That your Supabase project is active');
      }
      
      // Handle specific error cases
      if (error.status === 429) {
        throw new Error('Too many requests. Please wait a few minutes before trying again.');
      }
      
      if (error.status === 400) {
        // Parse the error message to give better feedback
        const errorMsg = error.message || '';
        
        if (errorMsg.includes('Invalid login credentials') || 
            errorMsg.includes('invalid_credentials') ||
            errorMsg.includes('Invalid credentials')) {
          throw new Error('Invalid email or password. Please check your credentials.');
        }
        
        if (errorMsg.includes('Email not confirmed') || 
            errorMsg.includes('email_not_confirmed') ||
            errorMsg.includes('not confirmed')) {
          throw new Error('Please check your email and click the confirmation link. Or disable email confirmation in Supabase Dashboard → Authentication → Settings.');
        }
        
        // Generic 400 error
        throw new Error(`Sign in failed: ${errorMsg || 'Invalid credentials or email not confirmed. Please check your email for confirmation link or sign up again.'}`);
      }
      
      throw error;
    }
    
    if (!data || !data.user) {
      throw new Error('Sign in failed. No user data returned.');
    }
    
    return data;
  } catch (error: any) {
    // Re-throw with better error messages
    if (error.message) {
      throw error;
    }
    throw new Error('Sign in failed. Please try again.');
  }
};

export const signInWithGoogle = async () => {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: AuthSession.makeRedirectUri({
        scheme: 'hookeduf',
      }),
    },
  });
  
  if (error) throw error;
  return data;
};

export const signOut = async () => {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
};

export const getCurrentUser = async (): Promise<AuthUser | null> => {
  const { data: { user } } = await supabase.auth.getUser();
  return user;
};

export const onAuthStateChange = (callback: (user: AuthUser | null) => void) => {
  return supabase.auth.onAuthStateChange((_event, session) => {
    callback(session?.user ?? null);
  });
};







