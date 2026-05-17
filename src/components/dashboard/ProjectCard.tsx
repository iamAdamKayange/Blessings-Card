// src/components/dashboard/ProjectCard.tsx

import React from 'react';
import { Calendar, Users, CheckCircle, MoreVertical, Edit, Trash2, Copy } from 'lucide-react';
import { Project } from '@/types/project';

interface ProjectCardProps {
  project: Project;
  onSelect: (project: Project) => void;
  onEdit: (project: Project) => void;
  onDelete: (project: Project) => void;
  onDuplicate: (project: Project) => void;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  onSelect,
  onEdit,
  onDelete,
  onDuplicate
}) => {
  const [showMenu, setShowMenu] = React.useState(false);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const getStatusColor = () => {
    if (project.stats.attended > 0) return 'text-green-600 bg-green-50';
    if (project.stats.invitedSent > 0) return 'text-blue-600 bg-blue-50';
    return 'text-yellow-600 bg-yellow-50';
  };

  const getStatusText = () => {
    if (project.stats.attended > 0) return 'In Progress';
    if (project.stats.invitedSent > 0) return 'Invitations Sent';
    return 'Draft';
  };

  return (
    <div className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group">
      {/* Card Preview */}
      <div 
        className="h-32 bg-gradient-to-br from-gray-100 to-gray-200 relative cursor-pointer"
        onClick={() => onSelect(project)}
      >
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition" />
        <div className="absolute bottom-2 right-2">
          <div className={`px-2 py-1 rounded-lg text-xs font-medium ${getStatusColor()}`}>
            {getStatusText()}
          </div>
        </div>
      </div>
      
      {/* Card Content */}
      <div className="p-4">
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-semibold text-gray-800 text-lg">{project.name}</h3>
          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-1 rounded-lg hover:bg-gray-100 transition"
            >
              <MoreVertical className="w-4 h-4 text-gray-500" />
            </button>
            
            {showMenu && (
              <div className="absolute right-0 mt-1 w-36 bg-white rounded-lg shadow-lg border border-gray-100 py-1 z-10">
                <button
                  onClick={() => { onEdit(project); setShowMenu(false); }}
                  className="w-full px-3 py-1.5 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                >
                  <Edit className="w-3 h-3" /> Edit
                </button>
                <button
                  onClick={() => { onDuplicate(project); setShowMenu(false); }}
                  className="w-full px-3 py-1.5 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                >
                  <Copy className="w-3 h-3" /> Duplicate
                </button>
                <hr className="my-1" />
                <button
                  onClick={() => { onDelete(project); setShowMenu(false); }}
                  className="w-full px-3 py-1.5 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                >
                  <Trash2 className="w-3 h-3" /> Delete
                </button>
              </div>
            )}
          </div>
        </div>
        
        <p className="text-sm text-gray-500 mb-3 line-clamp-2">
          {project.description || 'No description provided'}
        </p>
        
        {/* Stats */}
        <div className="flex items-center justify-between text-xs text-gray-500 border-t border-gray-100 pt-3">
          <div className="flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            <span>{formatDate(project.createdAt)}</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              <Users className="w-3 h-3" />
              <span>{project.stats.totalGuests}</span>
            </div>
            <div className="flex items-center gap-1">
              <CheckCircle className="w-3 h-3 text-green-500" />
              <span>{project.stats.attended}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};