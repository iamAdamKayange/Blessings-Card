// src/pages/Reports.tsx

import React, { useState, useEffect } from 'react';
import { 
  Users, Clock, Mail, 
  TrendingUp, Activity,
  UserCheck, Loader
} from 'lucide-react';
import { Project } from '@/types/project';
import { Guest } from '@/types/guest';
import { AttendanceLog } from '@/types/attendance';
import { StatsCard } from '@/components/reports/StatsCard';
import { StatsChart } from '@/components/reports/StatsChart';
import { ExportButtons } from '@/components/reports/ExportButtons';
import { useDatabase } from '@/hooks/useDatabase';
import { generateReport, exportToCSV, exportToJSON, printReport, ReportData } from '@/services/reports';

interface ReportsProps {
  project: Project;
  onUpdate: (project: Project) => void;
}

export const Reports: React.FC<ReportsProps> = ({ project }) => {
  const [guests, setGuests] = useState<Guest[]>([]);
  const [, setLogs] = useState<AttendanceLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [reportData, setReportData] = useState<ReportData | null>(null);
  
  const { getGuestsByProject, getAttendanceLogs } = useDatabase();

  useEffect(() => {
    loadData();
  }, [project.id]);

  const loadData = async () => {
    setLoading(true);
    const guestsList = await getGuestsByProject(project.id);
    const logsList = await getAttendanceLogs(project.id);
    
    setGuests(guestsList);
    setLogs(logsList);
    
    const report = generateReport(project, guestsList, logsList);
    setReportData(report);
    setLoading(false);
  };

  const handleExportCSV = () => {
    if (!reportData) return;
    
    const csvData = guests.map(guest => ({
      Name: guest.name,
      Phone: guest.phoneNumber,
      SerialNumber: guest.serialNumber,
      CardStatus: guest.cardStatus,
      InvitationStatus: guest.invitationStatus,
      AttendanceStatus: guest.attendanceStatus,
      CheckedInAt: guest.attendedAt || 'Not checked in'
    }));
    
    exportToCSV(csvData, `${project.name}_guests_report`);
  };

  const handleExportJSON = () => {
    if (reportData) {
      exportToJSON(reportData, `${project.name}_full_report`);
    }
  };

  const handlePrint = () => {
    if (reportData) {
      printReport(reportData);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <Loader className="w-8 h-8 animate-spin text-purple-600" />
      </div>
    );
  }

  if (!reportData) return null;

  const { summary, breakdown, recentActivity } = reportData;

  // Prepare chart data
  const statusChartData = breakdown.byStatus.map(item => ({
    status: item.status,
    count: item.count,
    percentage: item.percentage
  }));

  const cardTypeChartData = breakdown.byCardType.map(item => ({
    type: item.type,
    count: item.count
  }));

  const hourlyData = breakdown.hourlyCheckins.sort((a, b) => a.hour - b.hour);
  const dailyData = breakdown.dailyCheckins.slice(-7); // Last 7 days

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
      <div className="p-6 lg:p-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Reports & Analytics</h1>
            <p className="text-gray-500 text-sm mt-1">
              Project: <span className="font-medium text-gray-700">{project.name}</span>
            </p>
          </div>
          <ExportButtons
            onExportCSV={handleExportCSV}
            onExportJSON={handleExportJSON}
            onPrint={handlePrint}
          />
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatsCard
            title="Total Guests"
            value={summary.totalGuests}
            icon={<Users className="w-5 h-5" />}
            color="purple"
          />
          <StatsCard
            title="Attended"
            value={summary.attended}
            icon={<UserCheck className="w-5 h-5" />}
            color="green"
            suffix={`/${summary.totalGuests}`}
          />
          <StatsCard
            title="Attendance Rate"
            value={Math.round(summary.attendanceRate)}
            icon={<TrendingUp className="w-5 h-5" />}
            color="blue"
            suffix="%"
          />
          <StatsCard
            title="Invitations Sent"
            value={summary.invitationsSent}
            icon={<Mail className="w-5 h-5" />}
            color="orange"
            suffix={`/${summary.totalGuests}`}
          />
        </div>

        {/* Second Row Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          <div className="bg-gradient-to-r from-pink-500 to-rose-600 rounded-xl p-5 text-white">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm opacity-90">Single Entry</p>
                <p className="text-3xl font-bold">{summary.singleCount}</p>
                <p className="text-xs opacity-80 mt-1">{Math.round(summary.singleCount / summary.totalGuests * 100)}% of total</p>
              </div>
              <UserCheck className="w-8 h-8 opacity-80" />
            </div>
          </div>
          <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl p-5 text-white">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm opacity-90">Double Entry</p>
                <p className="text-3xl font-bold">{summary.doubleCount}</p>
                <p className="text-xs opacity-80 mt-1">{Math.round(summary.doubleCount / summary.totalGuests * 100)}% of total</p>
              </div>
              <Users className="w-8 h-8 opacity-80" />
            </div>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <StatsChart
            data={statusChartData}
            type="pie"
            title="Attendance Status Distribution"
          />
          <StatsChart
            data={cardTypeChartData}
            type="pie"
            title="Card Type Distribution"
            colors={['#8b5cf6', '#ec4899']}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {hourlyData.length > 0 && (
            <StatsChart
              data={hourlyData}
              type="bar"
              title="Check-ins by Hour"
            />
          )}
          {dailyData.length > 0 && (
            <StatsChart
              data={dailyData}
              type="line"
              title="Check-ins Last 7 Days"
            />
          )}
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center gap-2 mb-4">
            <Activity className="w-5 h-5 text-purple-600" />
            <h3 className="text-lg font-semibold text-gray-800">Recent Activity</h3>
          </div>
          
          {recentActivity.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <Clock className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No activity recorded yet</p>
              <p className="text-sm">Check-ins will appear here</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentActivity.map((activity, index) => (
                <div key={index} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                  <div>
                    <p className="font-medium text-gray-800">{activity.guestName}</p>
                    <p className="text-xs text-gray-500">{activity.action}</p>
                  </div>
                  <p className="text-xs text-gray-400">
                    {new Date(activity.timestamp).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Summary Table */}
        <div className="mt-8 bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800">Detailed Summary</h3>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500">Total Guests</p>
                <p className="text-2xl font-bold text-gray-800">{summary.totalGuests}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Invitation Rate</p>
                <p className="text-2xl font-bold text-gray-800">{Math.round(summary.invitationRate)}%</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Pending Attendance</p>
                <p className="text-2xl font-bold text-yellow-600">{summary.pendingAttendance}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Report Generated</p>
                <p className="text-sm font-medium text-gray-800">
                  {new Date(reportData.generatedAt).toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};