// src/services/api.ts

import { supabase } from './supabase';

// API Request wrapper with security
export const api = {
  // Rate limiting tracker
  _requestCount: 0,
  _lastResetTime: Date.now(),
  
  // Check rate limit
  _checkRateLimit: () => {
    const now = Date.now();
    if (now - api._lastResetTime > 60000) {
      api._requestCount = 0;
      api._lastResetTime = now;
    }
    
    api._requestCount++;
    if (api._requestCount > 60) {
      throw new Error('Rate limit exceeded. Please try again later.');
    }
  },
  
  // ✅ FIXED: Generic request with better type handling
  async request<T>(
    table: string,
    operation: 'select' | 'insert' | 'update' | 'delete',
    options: any = {}
  ): Promise<T | null> {
    try {
      api._checkRateLimit();
      
      // Get current session
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        throw new Error('No active session');
      }
      
      const query = supabase.from(table);
      let result;
      
      switch (operation) {
        case 'select':
          const selectQuery = query.select(options.select || '*');
          if (options.field && options.value !== undefined) {
            result = await (selectQuery as any).eq(options.field, options.value);
          } else {
            result = await selectQuery;
          }
          break;
          
        case 'insert':
          result = await (query.insert(options.data) as any).select();
          break;
          
        case 'update':
          result = await (query.update(options.data).eq('id', options.id) as any).select();
          break;
          
        case 'delete':
          await (query.delete() as any).eq('id', options.id);
          return null;
          
        default:
          return null;
      }
      
      return result?.data || null;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  },
  
  // Validate project ownership
  async validateProjectAccess(projectId: string): Promise<boolean> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;
    
    const { data, error } = await supabase
      .from('projects')
      .select('id')
      .eq('id', projectId)
      .eq('user_id', user.id)
      .single();
    
    return !error && !!data;
  },
  
  // ✅ ADDED: Safe select with type safety
  async safeSelect<T>(
    table: string,
    columns: string = '*',
    filters?: Record<string, any>
  ): Promise<T[]> {
    try {
      api._checkRateLimit();
      
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        throw new Error('No active session');
      }
      
      let query = supabase.from(table).select(columns);
      
      if (filters) {
        Object.entries(filters).forEach(([key, value]) => {
          query = (query as any).eq(key, value);
        });
      }
      
      const { data, error } = await query;
      
      if (error) throw error;
      return (data as T[]) || [];
    } catch (error) {
      console.error('Safe select error:', error);
      return [];
    }
  },
  
  // ✅ ADDED: Safe insert
  async safeInsert<T>(
    table: string,
    data: Record<string, any>
  ): Promise<T | null> {
    try {
      api._checkRateLimit();
      
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        throw new Error('No active session');
      }
      
      const { data: result, error } = await supabase
        .from(table)
        .insert(data)
        .select()
        .single();
      
      if (error) throw error;
      return result as T;
    } catch (error) {
      console.error('Safe insert error:', error);
      return null;
    }
  },
  
  // ✅ ADDED: Safe update
  async safeUpdate<T>(
    table: string,
    id: string,
    data: Record<string, any>
  ): Promise<T | null> {
    try {
      api._checkRateLimit();
      
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        throw new Error('No active session');
      }
      
      const { data: result, error } = await supabase
        .from(table)
        .update(data)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return result as T;
    } catch (error) {
      console.error('Safe update error:', error);
      return null;
    }
  },
  
  // ✅ ADDED: Safe delete
  async safeDelete(
    table: string,
    id: string
  ): Promise<boolean> {
    try {
      api._checkRateLimit();
      
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        throw new Error('No active session');
      }
      
      const { error } = await supabase
        .from(table)
        .delete()
        .eq('id', id);
      
      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Safe delete error:', error);
      return false;
    }
  }
};