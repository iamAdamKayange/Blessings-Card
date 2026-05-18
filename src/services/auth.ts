// src/services/auth.ts

import { supabase } from './supabase';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'user';
  createdAt: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

// src/services/auth.ts - Updated login

export const loginUser = async (email: string, password: string, rememberMe: boolean | undefined): Promise<User | null> => {
  console.log('📧 Attempting login for:', email);
  
  try {
    // First, authenticate with Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (authError) {
      console.error('❌ Auth error:', authError.message);
      // Show user-friendly error message
      if (authError.message.includes('Invalid login credentials')) {
        alert('Invalid email or password. Please try again.');
      } else if (authError.message.includes('Email not confirmed')) {
        alert('Please confirm your email address before logging in. Check your inbox.');
      }
      return null;
    }

    if (!authData.user) {
      console.error('❌ No user data returned');
      return null;
    }

    console.log('✅ Auth successful, user ID:', authData.user.id);

    // Get or create user profile
    let userData;
    const { data: existingUser, error: fetchError } = await supabase
      .from('users')
      .select('*')
      .eq('id', authData.user.id)
      .single();

    if (fetchError && fetchError.code === 'PGRST116') {
      // User doesn't exist, create it
      const { data: newUser, error: createError } = await supabase
        .from('users')
        .insert({
          id: authData.user.id,
          email: authData.user.email,
          name: authData.user.user_metadata?.name || email.split('@')[0],
          role: email === 'admin@blessings.com' ? 'admin' : 'user'
        })
        .select()
        .single();
      
      if (createError) {
        console.error('❌ Error creating user:', createError);
        return null;
      }
      userData = newUser;
    } else if (fetchError) {
      console.error('❌ Error fetching user:', fetchError);
      return null;
    } else {
      userData = existingUser;
    }

    const user: User = {
      id: userData.id,
      name: userData.name,
      email: userData.email,
      role: userData.role,
      createdAt: userData.created_at
    };

    localStorage.setItem('blessings_current_user', JSON.stringify(user));
    console.log('✅ User logged in:', user.email);
    
    return user;
  } catch (error) {
    console.error('❌ Login exception:', error);
    return null;
  }
};
// Register new user
export const registerUser = async (data: RegisterData): Promise<User | null> => {
  try {
    // Check if passwords match
    if (data.password !== data.confirmPassword) {
      throw new Error('Passwords do not match');
    }

    // Create user in Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: {
          name: data.name
        }
      }
    });

    if (authError) {
      console.error('Registration error:', authError);
      return null;
    }

    if (!authData.user) return null;

    // Create user profile in users table
    const { data: userData, error: userError } = await supabase
      .from('users')
      .insert({
        id: authData.user.id,
        email: data.email,
        name: data.name,
        role: 'user'
      })
      .select()
      .single();

    if (userError) {
      console.error('Error creating user profile:', userError);
      return null;
    }

    const user: User = {
      id: userData.id,
      name: userData.name,
      email: userData.email,
      role: userData.role,
      createdAt: userData.created_at
    };

    localStorage.setItem('blessings_current_user', JSON.stringify(user));
    
    return user;
  } catch (error) {
    console.error('Registration error:', error);
    return null;
  }
};

// Get current logged in user
export const getCurrentUser = (): User | null => {
  const stored = localStorage.getItem('blessings_current_user');
  if (stored) {
    return JSON.parse(stored);
  }
  return null;
};

// Logout user
export const logoutUser = async (): Promise<void> => {
  await supabase.auth.signOut();
  localStorage.removeItem('blessings_current_user');
};

// Check if user is admin
export const isAdmin = (user: User | null): boolean => {
  return user?.role === 'admin';
};

// Get user role
export const getUserRole = (user: User | null): string => {
  return user?.role || 'user';
};