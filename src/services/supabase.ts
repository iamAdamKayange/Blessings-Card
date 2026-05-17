// src/services/supabase.ts

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase credentials. Please check your .env file');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database types
export interface DbUser {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'user';
  created_at: string;
  updated_at: string;
}

export interface DbProject {
  id: string;
  user_id: string;
  name: string;
  description: string;
  design: any;
  settings: any;
  stats: any;
  created_at: string;
  updated_at: string;
}

export interface DbGuest {
  id: string;
  project_id: string;
  serial_number: string;
  name: string;
  phone_number: string;
  email: string;
  card_status: 'Single' | 'Double';
  qr_code_data: string;
  invitation_status: string;
  attendance_status: string;
  attended_at: string;
  notes: string;
  created_at: string;
  updated_at: string;
}