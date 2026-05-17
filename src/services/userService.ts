// src/services/userService.ts

import { supabase } from './supabase';
import { UserProfile } from '@/types/notification';
import { User } from '@/types/auth';

// Get user profile from Supabase
export const getUserProfile = async (user: User | null): Promise<UserProfile> => {
  if (!user) {
    return {
      id: '',
      name: '',
      email: '',
      theme: 'light',
      notificationsEnabled: true,
      emailNotifications: true,
    };
  }

  try {
    // Try to get existing profile
    const { data: existingProfile, error: fetchError } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();

    if (fetchError && fetchError.code !== 'PGRST116') {
      console.error('Error fetching profile:', fetchError);
    }

    // If profile exists, return it
    if (existingProfile) {
      return {
        id: existingProfile.id,
        name: existingProfile.name || user.name,
        email: existingProfile.email || user.email,
        phone: existingProfile.phone || '',
        company: existingProfile.company || '',
        bio: existingProfile.bio || '',
        theme: existingProfile.theme || 'light',
        notificationsEnabled: existingProfile.notifications_enabled ?? true,
        emailNotifications: existingProfile.email_notifications ?? true,
      };
    }

    // If no profile exists, return default
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      theme: 'light',
      notificationsEnabled: true,
      emailNotifications: true,
    };
  } catch (error) {
    console.error('Error in getUserProfile:', error);
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      theme: 'light',
      notificationsEnabled: true,
      emailNotifications: true,
    };
  }
};

// Update user profile
export const updateUserProfile = async (userId: string, updates: Partial<UserProfile>): Promise<UserProfile> => {
  try {
    // Check if profile exists
    const { data: existingProfile } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    // Convert frontend field names to database field names
    const dbUpdates: any = {};
    if (updates.name !== undefined) dbUpdates.name = updates.name;
    if (updates.phone !== undefined) dbUpdates.phone = updates.phone;
    if (updates.company !== undefined) dbUpdates.company = updates.company;
    if (updates.bio !== undefined) dbUpdates.bio = updates.bio;
    if (updates.theme !== undefined) dbUpdates.theme = updates.theme;
    if (updates.notificationsEnabled !== undefined) dbUpdates.notifications_enabled = updates.notificationsEnabled;
    if (updates.emailNotifications !== undefined) dbUpdates.email_notifications = updates.emailNotifications;

    let result;
    
    if (existingProfile) {
      // Update existing profile
      const { data, error } = await supabase
        .from('user_profiles')
        .update(dbUpdates)
        .eq('id', userId)
        .select()
        .single();

      if (error) throw error;
      result = data;
    } else {
      // Create new profile
      const { data, error } = await supabase
        .from('user_profiles')
        .insert({
          id: userId,
          name: updates.name || '',
          email: updates.email || '',
          ...dbUpdates
        })
        .select()
        .single();

      if (error) throw error;
      result = data;
    }

    return {
      id: result.id,
      name: result.name,
      email: result.email,
      phone: result.phone || '',
      company: result.company || '',
      bio: result.bio || '',
      theme: result.theme || 'light',
      notificationsEnabled: result.notifications_enabled ?? true,
      emailNotifications: result.email_notifications ?? true,
    };
  } catch (error) {
    console.error('Error in updateUserProfile:', error);
    throw error;
  }
};