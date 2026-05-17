// src/hooks/useDatabase.ts

import { useState, useEffect, useCallback } from 'react';
import { db } from '@/services/database';
import { Project, CreateProjectDTO } from '@/types/project';
import { Guest, CreateGuestDTO, GuestStats } from '@/types/guest';
import { CheckInDTO, AttendanceSummary } from '@/types/attendance';
import { useAuth } from '@/context/AuthContext';

export function useDatabase() {
  const [isInitialized, setIsInitialized] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  // Initialize database with timeout
  useEffect(() => {
    let mounted = true;
    let timeoutId: ReturnType<typeof setTimeout>; // ✅ FIXED: Changed from NodeJS.Timeout
    
    const init = async () => {
      try {
        console.log('🔧 Initializing database...');
        
        // Add timeout to force resolve after 3 seconds
        const timeoutPromise = new Promise((resolve) => {
          timeoutId = setTimeout(() => {
            console.warn('⚠️ Database init timeout - forcing ready state');
            resolve(true);
          }, 3000);
        });
        
        const initPromise = db.init();
        await Promise.race([initPromise, timeoutPromise]);
        
        clearTimeout(timeoutId);
        
        if (mounted) {
          setIsInitialized(true);
          console.log('✅ Database ready');
        }
      } catch (err) {
        console.error('❌ Database init error:', err);
        if (mounted) {
          setError(err instanceof Error ? err.message : 'Failed to initialize database');
          setIsInitialized(true); // Still set to true to show UI
        }
      }
    };
    
    init();
    
    return () => {
      mounted = false;
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, []);

  // ============ PROJECT OPERATIONS (User-specific) ============
  
  const createProject = useCallback(async (data: Omit<CreateProjectDTO, 'userId'>): Promise<Project | null> => {
    if (!user) {
      setError('You must be logged in to create a project');
      return null;
    }
    
    setLoading(true);
    setError(null);
    try {
      const project = await db.createProject({ ...data, userId: user.id });
      return project;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create project');
      return null;
    } finally {
      setLoading(false);
    }
  }, [user]);

  const getProjects = useCallback(async (): Promise<Project[]> => {
    if (!user) return [];
    
    setLoading(true);
    setError(null);
    try {
      console.log('📊 Fetching projects for user:', user.id);
      const projects = await db.getProjectsByUser(user.id);
      console.log('✅ Projects fetched:', projects.length);
      return projects;
    } catch (err) {
      console.error('❌ Error fetching projects:', err);
      setError(err instanceof Error ? err.message : 'Failed to get projects');
      return [];
    } finally {
      setLoading(false);
    }
  }, [user]);

  const getProject = useCallback(async (id: string): Promise<Project | null> => {
    if (!user) return null;
    
    setLoading(true);
    setError(null);
    try {
      return await db.getProject(id, user.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to get project');
      return null;
    } finally {
      setLoading(false);
    }
  }, [user]);

  const updateProject = useCallback(async (project: Project): Promise<boolean> => {
    if (!user || project.userId !== user.id) {
      setError('You do not have permission to edit this project');
      return false;
    }
    
    setLoading(true);
    setError(null);
    try {
      await db.updateProject(project);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update project');
      return false;
    } finally {
      setLoading(false);
    }
  }, [user]);

  const deleteProject = useCallback(async (id: string): Promise<boolean> => {
    if (!user) return false;
    
    setLoading(true);
    setError(null);
    try {
      await db.deleteProject(id, user.id);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete project');
      return false;
    } finally {
      setLoading(false);
    }
  }, [user]);

  // ============ GUEST OPERATIONS ============
  
  const addGuest = useCallback(async (projectId: string, data: CreateGuestDTO): Promise<Guest | null> => {
    if (!user) return null;
    
    const project = await db.getProject(projectId, user.id);
    if (!project) {
      setError('Project not found or access denied');
      return null;
    }
    
    setLoading(true);
    setError(null);
    try {
      return await db.addGuest(projectId, data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add guest');
      return null;
    } finally {
      setLoading(false);
    }
  }, [user]);

  const bulkAddGuests = useCallback(async (projectId: string, guestsData: CreateGuestDTO[]): Promise<Guest[]> => {
    if (!user) return [];
    
    const project = await db.getProject(projectId, user.id);
    if (!project) {
      setError('Project not found or access denied');
      return [];
    }
    
    setLoading(true);
    setError(null);
    try {
      return await db.bulkAddGuests(projectId, guestsData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to bulk add guests');
      return [];
    } finally {
      setLoading(false);
    }
  }, [user]);

  const getGuestsByProject = useCallback(async (projectId: string): Promise<Guest[]> => {
    if (!user) return [];
    
    const project = await db.getProject(projectId, user.id);
    if (!project) return [];
    
    setLoading(true);
    setError(null);
    try {
      return await db.getGuestsByProject(projectId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to get guests');
      return [];
    } finally {
      setLoading(false);
    }
  }, [user]);

  const updateGuest = useCallback(async (guest: Guest): Promise<boolean> => {
    if (!user) return false;
    
    const project = await db.getProject(guest.projectId, user.id);
    if (!project) {
      setError('Project not found or access denied');
      return false;
    }
    
    setLoading(true);
    setError(null);
    try {
      await db.updateGuest(guest);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update guest');
      return false;
    } finally {
      setLoading(false);
    }
  }, [user]);

  const deleteGuest = useCallback(async (id: string): Promise<boolean> => {
    if (!user) return false;
    
    const guest = await db.getGuest(id);
    if (!guest) return false;
    
    const project = await db.getProject(guest.projectId, user.id);
    if (!project) {
      setError('Project not found or access denied');
      return false;
    }
    
    setLoading(true);
    setError(null);
    try {
      await db.deleteGuest(id);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete guest');
      return false;
    } finally {
      setLoading(false);
    }
  }, [user]);

  const getGuestStats = useCallback(async (projectId: string): Promise<GuestStats | null> => {
    if (!user) return null;
    
    const project = await db.getProject(projectId, user.id);
    if (!project) return null;
    
    setLoading(true);
    setError(null);
    try {
      return await db.getGuestStats(projectId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to get guest stats');
      return null;
    } finally {
      setLoading(false);
    }
  }, [user]);

  // ============ ATTENDANCE OPERATIONS ============
  
  const checkIn = useCallback(async (data: CheckInDTO): Promise<any> => {
    if (!user) return null;
    
    const project = await db.getProject(data.projectId, user.id);
    if (!project) {
      setError('Project not found or access denied');
      return null;
    }
    
    setLoading(true);
    setError(null);
    try {
      return await db.checkIn(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to check in');
      return null;
    } finally {
      setLoading(false);
    }
  }, [user]);

  const getAttendanceLogs = useCallback(async (projectId: string): Promise<any[]> => {
    if (!user) return [];
    
    const project = await db.getProject(projectId, user.id);
    if (!project) return [];
    
    setLoading(true);
    setError(null);
    try {
      return await db.getAttendanceLogs(projectId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to get attendance logs');
      return [];
    } finally {
      setLoading(false);
    }
  }, [user]);

  const getAttendanceSummary = useCallback(async (projectId: string): Promise<AttendanceSummary | null> => {
    if (!user) return null;
    
    const project = await db.getProject(projectId, user.id);
    if (!project) return null;
    
    setLoading(true);
    setError(null);
    try {
      return await db.getAttendanceSummary(projectId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to get attendance summary');
      return null;
    } finally {
      setLoading(false);
    }
  }, [user]);

  return {
    isInitialized,
    loading,
    error,
    // Projects
    createProject,
    getProjects,
    getProject,
    updateProject,
    deleteProject,
    // Guests
    addGuest,
    bulkAddGuests,
    getGuestsByProject,
    updateGuest,
    deleteGuest,
    getGuestStats,
    // Attendance
    checkIn,
    getAttendanceLogs,
    getAttendanceSummary,
  };
}