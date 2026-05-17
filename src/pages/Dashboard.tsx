// src/pages/Dashboard.tsx

import React, { useState, useEffect } from 'react';
import { Plus, Calendar, Users, CheckCircle, Mail, AlertCircle } from 'lucide-react';
import { ProjectCard } from '@/components/dashboard/ProjectCard';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { NewProjectModal } from '@/components/dashboard/NewProjectModal';
import { useDatabase } from '@/hooks/useDatabase';
import { Project } from '@/types/project';

interface DashboardProps {
  onSelectProject: (project: Project) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onSelectProject }) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [showNewProjectModal, setShowNewProjectModal] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { getProjects, createProject, deleteProject, loading } = useDatabase();

  // Load projects
  useEffect(() => {
    console.log('📊 Dashboard mounted, loading projects...');
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      setError(null);
      console.log('🔄 Calling getProjects...');
      const allProjects = await getProjects();
      console.log('✅ Projects loaded:', allProjects?.length || 0);
      setProjects(allProjects || []);
    } catch (err) {
      console.error('❌ Error loading projects:', err);
      setError('Failed to load projects. Please refresh the page.');
    }
  };

  const handleCreateProject = async (name: string, description: string) => {
    console.log('📝 Creating project:', name);
    const newProject = await createProject({ name, description });
    if (newProject) {
      console.log('✅ Project created:', newProject.id);
      setProjects([newProject, ...projects]);
    } else {
      console.error('❌ Failed to create project');
      alert('Failed to create project. Please try again.');
    }
  };

  const handleDeleteProject = async (project: Project) => {
    if (confirm(`Are you sure you want to delete "${project.name}"? This will also delete all guests and data.`)) {
      console.log('🗑️ Deleting project:', project.id);
      const success = await deleteProject(project.id);
      if (success) {
        console.log('✅ Project deleted');
        setProjects(projects.filter(p => p.id !== project.id));
      } else {
        console.error('❌ Failed to delete project');
        alert('Failed to delete project. Please try again.');
      }
    }
  };

  const handleDuplicateProject = async (project: Project) => {
    console.log('📋 Duplicating project:', project.name);
    const newProject = await createProject({
      name: `${project.name} (Copy)`,
      description: project.description
    });
    if (newProject) {
      console.log('✅ Project duplicated:', newProject.id);
      setProjects([newProject, ...projects]);
    } else {
      console.error('❌ Failed to duplicate project');
      alert('Failed to duplicate project. Please try again.');
    }
  };

  // Calculate stats
  const totalProjects = projects.length;
  const totalGuests = projects.reduce((sum, p) => sum + (p.stats?.totalGuests || 0), 0);
  const totalAttended = projects.reduce((sum, p) => sum + (p.stats?.attended || 0), 0);
  const totalInvited = projects.reduce((sum, p) => sum + (p.stats?.invitedSent || 0), 0);

  // Show error state
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
        <div className="p-6 lg:p-8">
          <div className="bg-red-50 border border-red-200 rounded-lg p-8 text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-red-800 mb-2">Error Loading Dashboard</h3>
            <p className="text-red-600 mb-4">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
            >
              Refresh Page
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
      <div className="p-6 lg:p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Dashboard</h1>
          <p className="text-gray-500">Manage all your invitation projects in one place</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Total Projects"
            value={totalProjects}
            icon={<Calendar className="w-5 h-5" />}
            color="primary"
          />
          <StatsCard
            title="Total Guests"
            value={totalGuests}
            icon={<Users className="w-5 h-5" />}
            color="blue"
          />
          <StatsCard
            title="Invitations Sent"
            value={totalInvited}
            icon={<Mail className="w-5 h-5" />}
            color="yellow"
          />
          <StatsCard
            title="Total Attended"
            value={totalAttended}
            icon={<CheckCircle className="w-5 h-5" />}
            color="green"
            trend={totalAttended > 0 ? Math.round((totalAttended / totalGuests) * 100) : 0}
          />
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-800">Recent Activity</h2>
          </div>
          <div className="space-y-3">
            {projects.slice(0, 3).map((project) => (
              <div key={project.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                <div>
                  <p className="font-medium text-gray-800">{project.name}</p>
                  <p className="text-xs text-gray-500">
                    Created {new Date(project.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-700">{project.stats?.totalGuests || 0} guests</p>
                  <p className="text-xs text-green-600">{project.stats?.attended || 0} attended</p>
                </div>
              </div>
            ))}
            {projects.length === 0 && !loading && (
              <p className="text-gray-500 text-center py-4">No recent activity</p>
            )}
            {loading && (
              <p className="text-gray-500 text-center py-4">Loading activities...</p>
            )}
          </div>
        </div>

        {/* Projects Section */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-xl font-semibold text-gray-800">Your Projects</h2>
            <p className="text-sm text-gray-500 mt-1">
              {loading ? 'Loading...' : `${projects.length} project${projects.length !== 1 ? 's' : ''} total`}
            </p>
          </div>
          <button
            onClick={() => setShowNewProjectModal(true)}
            disabled={loading}
            className="px-4 py-2 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-lg hover:from-primary-700 hover:to-primary-800 transition shadow-md hover:shadow-lg flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Plus className="w-4 h-4" />
            New Project
          </button>
        </div>

        {/* Projects Grid */}
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            <p className="ml-3 text-gray-500">Loading your projects...</p>
          </div>
        ) : projects.length === 0 ? (
          <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-2xl p-12 text-center">
            <div className="w-20 h-20 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
              <Calendar className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">No projects yet</h3>
            <p className="text-gray-500 mb-6">Create your first invitation design project to get started.</p>
            <button
              onClick={() => setShowNewProjectModal(true)}
              className="px-6 py-2 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-lg hover:from-primary-700 hover:to-primary-800 transition shadow-md"
            >
              Start Designing
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onSelect={onSelectProject}
                onEdit={(p) => {
                  onSelectProject(p);
                }}
                onDelete={handleDeleteProject}
                onDuplicate={handleDuplicateProject}
              />
            ))}
          </div>
        )}
      </div>

      {/* New Project Modal */}
      <NewProjectModal
        isOpen={showNewProjectModal}
        onClose={() => setShowNewProjectModal(false)}
        onCreate={handleCreateProject}
      />
    </div>
  );
};