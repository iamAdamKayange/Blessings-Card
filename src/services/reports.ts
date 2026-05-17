// src/services/reports.ts

import { Project } from '@/types/project';
import { Guest } from '@/types/guest';
import { AttendanceLog } from '@/types/attendance';

export interface ReportData {
  projectId: string;
  projectName: string;
  generatedAt: string;
  summary: {
    totalGuests: number;
    singleCount: number;
    doubleCount: number;
    invitationsSent: number;
    attended: number;
    pendingAttendance: number;
    attendanceRate: number;
    invitationRate: number;
  };
  breakdown: {
    byStatus: Array<{ status: string; count: number; percentage: number }>;
    byCardType: Array<{ type: string; count: number; percentage: number }>;
    hourlyCheckins: Array<{ hour: number; count: number }>;
    dailyCheckins: Array<{ date: string; count: number }>;
  };
  recentActivity: Array<{
    guestName: string;
    action: string;
    timestamp: string;
  }>;
}

export function generateReport(project: Project, guests: Guest[], logs: AttendanceLog[]): ReportData {
  const totalGuests = guests.length;
  const singleCount = guests.filter(g => g.cardStatus === 'Single').length;
  const doubleCount = guests.filter(g => g.cardStatus === 'Double').length;
  const invitationsSent = guests.filter(g => g.invitationStatus === 'sent').length;
  const attended = guests.filter(g => g.attendanceStatus === 'attended').length;
  const pendingAttendance = totalGuests - attended;

  // Calculate check-in hours
  const hourlyCheckins: Record<number, number> = {};
  const dailyCheckins: Record<string, number> = {};
  
  logs.forEach(log => {
    const hour = new Date(log.scannedAt).getHours();
    const date = new Date(log.scannedAt).toLocaleDateString();
    hourlyCheckins[hour] = (hourlyCheckins[hour] || 0) + 1;
    dailyCheckins[date] = (dailyCheckins[date] || 0) + 1;
  });

  // Format status breakdown
  const byStatus = [
    { status: 'Attended', count: attended, percentage: (attended / totalGuests) * 100 || 0 },
    { status: 'Pending', count: pendingAttendance, percentage: (pendingAttendance / totalGuests) * 100 || 0 },
    { status: 'Invited', count: invitationsSent, percentage: (invitationsSent / totalGuests) * 100 || 0 },
  ];

  const byCardType = [
    { type: 'Single', count: singleCount, percentage: (singleCount / totalGuests) * 100 || 0 },
    { type: 'Double', count: doubleCount, percentage: (doubleCount / totalGuests) * 100 || 0 },
  ];

  // Recent activity
  const recentActivity = logs
    .sort((a, b) => new Date(b.scannedAt).getTime() - new Date(a.scannedAt).getTime())
    .slice(0, 20)
    .map(log => {
      const guest = guests.find(g => g.id === log.guestId);
      return {
        guestName: guest?.name || 'Unknown',
        action: `Checked in via ${log.method.toUpperCase()}`,
        timestamp: log.scannedAt,
      };
    });

  return {
    projectId: project.id,
    projectName: project.name,
    generatedAt: new Date().toISOString(),
    summary: {
      totalGuests,
      singleCount,
      doubleCount,
      invitationsSent,
      attended,
      pendingAttendance,
      attendanceRate: (attended / totalGuests) * 100 || 0,
      invitationRate: (invitationsSent / totalGuests) * 100 || 0,
    },
    breakdown: {
      byStatus,
      byCardType,
      hourlyCheckins: Object.entries(hourlyCheckins).map(([hour, count]) => ({
        hour: parseInt(hour),
        count,
      })),
      dailyCheckins: Object.entries(dailyCheckins).map(([date, count]) => ({
        date,
        count,
      })),
    },
    recentActivity,
  };
}

export function exportToCSV(data: any[], filename: string) {
  if (data.length === 0) return;
  
  const headers = Object.keys(data[0]);
  const csvRows = [
    headers.join(','),
    ...data.map(row => headers.map(header => JSON.stringify(row[header] || '')).join(','))
  ];
  
  const csvString = csvRows.join('\n');
  const blob = new Blob([csvString], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filename}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export function exportToJSON(data: any, filename: string) {
  const jsonString = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filename}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

export function printReport(reportData: ReportData) {
  const printWindow = window.open('', '_blank');
  if (!printWindow) return;
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>${reportData.projectName} - Attendance Report</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 40px; }
        h1 { color: #333; border-bottom: 2px solid #8b5cf6; padding-bottom: 10px; }
        h2 { color: #555; margin-top: 30px; }
        .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; margin: 20px 0; }
        .stat-card { background: #f3f4f6; padding: 15px; border-radius: 10px; text-align: center; }
        .stat-value { font-size: 28px; font-weight: bold; color: #8b5cf6; }
        .stat-label { font-size: 12px; color: #666; margin-top: 5px; }
        table { width: 100%; border-collapse: collapse; margin: 15px 0; }
        th, td { padding: 10px; text-align: left; border-bottom: 1px solid #ddd; }
        th { background: #f3f4f6; }
        .footer { margin-top: 40px; text-align: center; font-size: 12px; color: #999; border-top: 1px solid #ddd; padding-top: 20px; }
      </style>
    </head>
    <body>
      <h1>${reportData.projectName}</h1>
      <p>Generated: ${new Date(reportData.generatedAt).toLocaleString()}</p>
      
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-value">${reportData.summary.totalGuests}</div>
          <div class="stat-label">Total Guests</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${reportData.summary.attended}</div>
          <div class="stat-label">Attended</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${Math.round(reportData.summary.attendanceRate)}%</div>
          <div class="stat-label">Attendance Rate</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${reportData.summary.singleCount} / ${reportData.summary.doubleCount}</div>
          <div class="stat-label">Single / Double</div>
        </div>
      </div>
      
      <h2>Recent Activity</h2>
      <table>
        <thead><tr><th>Guest</th><th>Action</th><th>Time</th></tr></thead>
        <tbody>
          ${reportData.recentActivity.map(activity => `
            <tr>
              <td>${activity.guestName}</td>
              <td>${activity.action}</td>
              <td>${new Date(activity.timestamp).toLocaleString()}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
      
      <div class="footer">
        <p>Generated by Blessings Tech Soln Cards - Professional Event Management System</p>
      </div>
    </body>
    </html>
  `;
  
  printWindow.document.write(html);
  printWindow.document.close();
  printWindow.print();
}