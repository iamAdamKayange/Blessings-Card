// src/services/database.ts

import { supabase } from './supabase';
import { Project, CreateProjectDTO } from '@/types/project';
import { Guest, CreateGuestDTO, GuestStats } from '@/types/guest';
import { AttendanceLog, CheckInDTO, AttendanceSummary } from '@/types/attendance';

class DatabaseService {
  init() {
    throw new Error('Method not implemented.');
  }
  // ============ PROJECT METHODS ============
  
  async createProject(data: CreateProjectDTO): Promise<Project | null> {
    const { data: project, error } = await supabase
      .from('projects')
      .insert({
        user_id: data.userId,
        name: data.name,
        description: data.description || '',
        design: {
          width: 800,
          height: 600,
          backgroundColor: '#ffffff',
          elements: []
        },
        settings: {
          autoSave: true,
          whatsappEnabled: true,
          smsEnabled: false,
          defaultMessageTemplate: `🎉 INVITATION 🎉\n\nDear {guestName},\n\nYou are cordially invited to {projectName}!\n\n🔑 Your Serial Number: {serialNumber}\n📱 Card Status: {cardStatus}\n\nWe look forward to celebrating with you!\n\n- Blessings Tech Solutions`
        },
        stats: {
          totalGuests: 0,
          invitedSent: 0,
          attended: 0
        }
      })
      .select()
      .single();
    
    if (error) {
      console.error('Error creating project:', error);
      return null;
    }
    
    return this.mapToProject(project);
  }
  
  async getProjectsByUser(userId: string): Promise<Project[]> {
    const { data: projects, error } = await supabase
      .from('projects')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    
    if (error) {
      console.error('Error getting projects:', error);
      return [];
    }
    
    return projects.map(p => this.mapToProject(p));
  }
  
  async getProject(id: string, userId: string): Promise<Project | null> {
    const { data: project, error } = await supabase
      .from('projects')
      .select('*')
      .eq('id', id)
      .eq('user_id', userId)
      .single();
    
    if (error) return null;
    return this.mapToProject(project);
  }
  
  async updateProject(project: Project): Promise<boolean> {
    const { error } = await supabase
      .from('projects')
      .update({
        name: project.name,
        description: project.description,
        design: project.design,
        settings: project.settings,
        stats: project.stats,
        updated_at: new Date().toISOString()
      })
      .eq('id', project.id)
      .eq('user_id', project.userId);
    
    if (error) {
      console.error('Error updating project:', error);
      return false;
    }
    return true;
  }
  
  async deleteProject(id: string, userId: string): Promise<boolean> {
    const { error } = await supabase
      .from('projects')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);
    
    if (error) {
      console.error('Error deleting project:', error);
      return false;
    }
    return true;
  }
  
  // ============ GUEST METHODS ============
  
  async addGuest(projectId: string, data: CreateGuestDTO): Promise<Guest | null> {
    const serialNumber = this.generateSerialNumber();
    
    const { data: guest, error } = await supabase
      .from('guests')
      .insert({
        project_id: projectId,
        serial_number: serialNumber,
        name: data.name,
        phone_number: data.phoneNumber,
        email: data.email,
        card_status: data.cardStatus,
        notes: data.notes
      })
      .select()
      .single();
    
    if (error) {
      console.error('Error adding guest:', error);
      return null;
    }
    
    return this.mapToGuest(guest);
  }
  
  async getGuestsByProject(projectId: string): Promise<Guest[]> {
    const { data: guests, error } = await supabase
      .from('guests')
      .select('*')
      .eq('project_id', projectId)
      .order('created_at', { ascending: false });
    
    if (error) {
      console.error('Error getting guests:', error);
      return [];
    }
    
    return guests.map(g => this.mapToGuest(g));
  }
  
  async bulkAddGuests(projectId: string, guestsData: CreateGuestDTO[]): Promise<Guest[]> {
    const guests: Guest[] = [];
    
    for (const data of guestsData) {
      const guest = await this.addGuest(projectId, data);
      if (guest) guests.push(guest);
    }
    
    return guests;
  }
  
  async updateGuest(guest: Guest): Promise<boolean> {
    const { error } = await supabase
      .from('guests')
      .update({
        name: guest.name,
        phone_number: guest.phoneNumber,
        email: guest.email,
        card_status: guest.cardStatus,
        invitation_status: guest.invitationStatus,
        attendance_status: guest.attendanceStatus,
        attended_at: guest.attendedAt,
        qr_code_data: guest.qrCodeData,
        notes: guest.notes,
        updated_at: new Date().toISOString()
      })
      .eq('id', guest.id);
    
    if (error) {
      console.error('Error updating guest:', error);
      return false;
    }
    return true;
  }
  
  async deleteGuest(id: string): Promise<boolean> {
    const { error } = await supabase
      .from('guests')
      .delete()
      .eq('id', id);
    
    if (error) {
      console.error('Error deleting guest:', error);
      return false;
    }
    return true;
  }
  
  async getGuestStats(projectId: string): Promise<GuestStats> {
    const guests = await this.getGuestsByProject(projectId);
    
    const single = guests.filter(g => g.cardStatus === 'Single').length;
    const double = guests.filter(g => g.cardStatus === 'Double').length;
    const invited = guests.filter(g => g.invitationStatus === 'sent').length;
    const attended = guests.filter(g => g.attendanceStatus === 'attended').length;
    
    return {
      total: guests.length,
      single,
      double,
      invited,
      attended,
      attendanceRate: guests.length > 0 ? (attended / guests.length) * 100 : 0
    };
  }
  
  async getGuestBySerialNumber(serialNumber: string): Promise<Guest | null> {
    const { data: guest, error } = await supabase
      .from('guests')
      .select('*')
      .eq('serial_number', serialNumber)
      .single();
    
    if (error) return null;
    return this.mapToGuest(guest);
  }
  
  async getGuest(id: string): Promise<Guest | null> {
    const { data: guest, error } = await supabase
      .from('guests')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) return null;
    return this.mapToGuest(guest);
  }
  
  // ============ ATTENDANCE METHODS ============
  
  async checkIn(data: CheckInDTO): Promise<{ guest: Guest; log: AttendanceLog } | null> {
    let guest: Guest | null = null;
    
    if (data.method === 'serial') {
      guest = await this.getGuestBySerialNumber(data.identifier);
    } else {
      guest = await this.findGuestByQRData(data.identifier);
    }
    
    if (!guest) {
      throw new Error('Guest not found');
    }
    
    if (guest.attendanceStatus === 'attended') {
      throw new Error('Guest already checked in');
    }
    
    // Update guest status
    guest.attendanceStatus = 'attended';
    guest.attendedAt = new Date().toISOString();
    await this.updateGuest(guest);
    
    // Create attendance log
    const { data: log, error } = await supabase
      .from('attendance_logs')
      .insert({
        guest_id: guest.id,
        project_id: data.projectId,
        scanned_by: data.scannedBy || 'system',
        method: data.method,
        notes: data.method === 'serial' ? `Entered manually: ${data.identifier}` : 'Scanned via QR'
      })
      .select()
      .single();
    
    if (error) {
      console.error('Error creating attendance log:', error);
    }
    
    // Update project stats
    await this.updateProjectStats(data.projectId);
    
    return { guest, log: this.mapToAttendanceLog(log) };
  }
  
  async getAttendanceLogs(projectId: string): Promise<AttendanceLog[]> {
    const { data: logs, error } = await supabase
      .from('attendance_logs')
      .select('*')
      .eq('project_id', projectId)
      .order('scanned_at', { ascending: false });
    
    if (error) {
      console.error('Error getting attendance logs:', error);
      return [];
    }
    
    return logs.map(l => this.mapToAttendanceLog(l));
  }
  
  async getAttendanceSummary(projectId: string): Promise<AttendanceSummary> {
    const project = await this.getProject(projectId, '');
    const guests = await this.getGuestsByProject(projectId);
    const logs = await this.getAttendanceLogs(projectId);
    
    const attended = guests.filter(g => g.attendanceStatus === 'attended').length;
    
    return {
      projectId,
      projectName: project?.name || 'Unknown',
      totalGuests: guests.length,
      attended,
      pending: guests.length - attended,
      attendancePercentage: guests.length > 0 ? (attended / guests.length) * 100 : 0,
      recentCheckIns: logs.slice(0, 10)
    };
  }
  
  // ============ HELPER METHODS ============
  
  private async findGuestByQRData(qrData: string): Promise<Guest | null> {
    const { data: guests, error } = await supabase
      .from('guests')
      .select('*')
      .eq('qr_code_data', qrData);
    
    if (error || !guests || guests.length === 0) return null;
    return this.mapToGuest(guests[0]);
  }
  
  private async updateProjectStats(projectId: string): Promise<void> {
    const stats = await this.getGuestStats(projectId);
    
    await supabase
      .from('projects')
      .update({
        stats: {
          totalGuests: stats.total,
          invitedSent: stats.invited,
          attended: stats.attended
        }
      })
      .eq('id', projectId);
  }
  
  private mapToProject(data: any): Project {
    return {
      id: data.id,
      userId: data.user_id,
      name: data.name,
      description: data.description || '',
      createdAt: data.created_at,
      updatedAt: data.updated_at,
      design: data.design,
      settings: data.settings,
      stats: data.stats
    };
  }
  
  private mapToGuest(data: any): Guest {
    return {
      id: data.id,
      projectId: data.project_id,
      serialNumber: data.serial_number,
      name: data.name,
      phoneNumber: data.phone_number,
      email: data.email || '',
      cardStatus: data.card_status,
      qrCodeData: data.qr_code_data || '',
      invitationStatus: data.invitation_status,
      attendanceStatus: data.attendance_status,
      attendedAt: data.attended_at,
      notes: data.notes || '',
      createdAt: data.created_at,
      updatedAt: data.updated_at
    };
  }
  
  private mapToAttendanceLog(data: any): AttendanceLog {
    return {
      id: data.id,
      guestId: data.guest_id,
      projectId: data.project_id,
      scannedAt: data.scanned_at,
      scannedBy: data.scanned_by,
      method: data.method,
      notes: data.notes
    };
  }
  
  private generateSerialNumber(): string {
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `BTS-${timestamp}-${random}`;
  }
}

export const db = new DatabaseService();