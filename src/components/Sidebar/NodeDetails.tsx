import React, { useState, useEffect } from 'react';
import { X, Clock, BookOpen, GitBranch, Layers, ExternalLink, Save, Trash2, Copy } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { KnowledgeNode } from '@/data/types';
import DetailedCourseView from './DetailedCourseView';
import CompleteModuleView from './CompleteModuleView';
import { loadCompleteModule } from '@/data/parser';

const NodeDetails: React.FC = () => {
  const { selectedNode, selectNode, clearHighlight, editMode, updateNode, deleteNode, duplicateNode, graphData } = useStore();
  const [showDetailedCourse, setShowDetailedCourse] = useState(false);
  const [hasCompleteModule, setHasCompleteModule] = useState(false);

  // Editable state
  const [isEditing, setIsEditing] = useState(false);
  const [editedNode, setEditedNode] = useState<KnowledgeNode | null>(null);
  const [newPrereq, setNewPrereq] = useState('');
  const [newProject, setNewProject] = useState('');

  useEffect(() => {
    if (!selectedNode) return;

    const checkForCompleteModule = async () => {
      try {
        const moduleData = await loadCompleteModule(selectedNode.id) || await loadCompleteModule(selectedNode.name);
        setHasCompleteModule(!!moduleData);
      } catch (error) {
        setHasCompleteModule(false);
      }
    };

    checkForCompleteModule();
    setEditedNode(selectedNode);
    setIsEditing(false);
  }, [selectedNode]);

  // Auto-enable editing if in edit mode
  useEffect(() => {
    if (editMode && selectedNode && !isEditing) {
      setIsEditing(true);
    }
  }, [editMode, selectedNode, isEditing]);

  if (!selectedNode) return null;

  const handleClose = () => {
    selectNode(null);
    clearHighlight();
    setIsEditing(false);
  };

  const handleSave = () => {
    if (editedNode) {
      updateNode(selectedNode.id, editedNode);
      setIsEditing(false);
    }
  };

  const handleCancel = () => {
    setEditedNode(selectedNode);
    setIsEditing(false);
  };

  const handleDelete = () => {
    if (confirm(`Are you sure you want to delete "${selectedNode.name}"? This will also remove all connected edges.`)) {
      deleteNode(selectedNode.id);
      handleClose();
    }
  };

  const handleDuplicate = () => {
    duplicateNode(selectedNode.id);
  };

  const handleAddPrereq = () => {
    if (newPrereq.trim() && editedNode) {
      setEditedNode({
        ...editedNode,
        prerequisites: [...editedNode.prerequisites, newPrereq.trim()]
      });
      setNewPrereq('');
    }
  };

  const handleRemovePrereq = (prereq: string) => {
    if (editedNode) {
      setEditedNode({
        ...editedNode,
        prerequisites: editedNode.prerequisites.filter(p => p !== prereq)
      });
    }
  };

  const handleAddProject = () => {
    if (newProject.trim() && editedNode) {
      setEditedNode({
        ...editedNode,
        projects: [...(editedNode.projects || []), newProject.trim()]
      });
      setNewProject('');
    }
  };

  const handleRemoveProject = (project: string) => {
    if (editedNode) {
      setEditedNode({
        ...editedNode,
        projects: (editedNode.projects || []).filter(p => p !== project)
      });
    }
  };

  const displayNode = isEditing && editedNode ? editedNode : selectedNode;

  // Get all unique categories for dropdown
  const allCategories = Array.from(new Set(graphData.nodes.map(n => n.category)));

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'foundation': return 'bg-green-100 text-green-800';
      case 'intermediate': return 'bg-blue-100 text-blue-800';
      case 'advanced': return 'bg-purple-100 text-purple-800';
      case 'expert': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="absolute top-4 right-4 w-96 bg-white rounded-lg shadow-2xl overflow-hidden animate-slide-up max-h-[calc(100vh-2rem)] flex flex-col">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-500 text-white p-4">
        <div className="flex justify-between items-start">
          <div className="flex-1">
            {isEditing && editedNode ? (
              <input
                type="text"
                value={editedNode.name}
                onChange={(e) => setEditedNode({ ...editedNode, name: e.target.value })}
                className="w-full text-xl font-bold mb-2 bg-white/20 rounded px-2 py-1 placeholder-white/60"
                placeholder="Node name"
              />
            ) : (
              <h2 className="text-xl font-bold mb-2">{displayNode.name}</h2>
            )}
            <div className="flex items-center gap-2 text-sm opacity-90">
              <Layers className="w-4 h-4" />
              {isEditing && editedNode ? (
                <select
                  value={editedNode.category}
                  onChange={(e) => setEditedNode({ ...editedNode, category: e.target.value })}
                  className="bg-white/20 rounded px-2 py-0.5 text-white"
                >
                  {allCategories.map(cat => (
                    <option key={cat} value={cat} className="text-gray-900">{cat}</option>
                  ))}
                  <option value="__new__" className="text-gray-900">+ New Category</option>
                </select>
              ) : (
                <span>{displayNode.category}</span>
              )}
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-1 hover:bg-white/20 rounded transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 space-y-4 overflow-y-auto flex-1">
        {/* Level and Year */}
        <div className="flex gap-2 flex-wrap">
          {isEditing && editedNode ? (
            <>
              <select
                value={editedNode.level}
                onChange={(e) => setEditedNode({ ...editedNode, level: e.target.value as any })}
                className={`px-3 py-1 rounded-full text-sm font-medium ${getLevelColor(editedNode.level)}`}
              >
                <option value="foundation">foundation</option>
                <option value="intermediate">intermediate</option>
                <option value="advanced">advanced</option>
                <option value="expert">expert</option>
              </select>
              <input
                type="number"
                min="1"
                max="4"
                value={editedNode.year}
                onChange={(e) => setEditedNode({ ...editedNode, year: parseInt(e.target.value) })}
                className="px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-800 w-20"
                placeholder="Year"
              />
              <input
                type="number"
                min="1"
                max="4"
                value={editedNode.semester || ''}
                onChange={(e) => setEditedNode({ ...editedNode, semester: e.target.value ? parseInt(e.target.value) : undefined })}
                className="px-3 py-1 rounded-full text-sm font-medium bg-indigo-100 text-indigo-800 w-24"
                placeholder="Semester"
              />
            </>
          ) : (
            <>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getLevelColor(displayNode.level)}`}>
                {displayNode.level}
              </span>
              <span className="px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-800">
                Year {displayNode.year}
              </span>
              {displayNode.semester && (
                <span className="px-3 py-1 rounded-full text-sm font-medium bg-indigo-100 text-indigo-800">
                  Semester {displayNode.semester}
                </span>
              )}
            </>
          )}
        </div>

        {/* Hours */}
        <div className="flex items-center gap-2 text-gray-700">
          <Clock className="w-4 h-4" />
          {isEditing && editedNode ? (
            <input
              type="number"
              min="0"
              value={editedNode.hours || ''}
              onChange={(e) => setEditedNode({ ...editedNode, hours: e.target.value ? parseInt(e.target.value) : undefined })}
              className="text-sm border border-gray-300 rounded px-2 py-1 w-24"
              placeholder="Hours"
            />
          ) : (
            <span className="text-sm">{displayNode.hours || 0} hours</span>
          )}
        </div>

        {/* Description */}
        <div>
          <h3 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
            <BookOpen className="w-4 h-4" />
            Description
          </h3>
          {isEditing && editedNode ? (
            <textarea
              value={editedNode.description}
              onChange={(e) => setEditedNode({ ...editedNode, description: e.target.value })}
              className="w-full text-sm text-gray-600 leading-relaxed border border-gray-300 rounded px-3 py-2 min-h-[100px]"
              placeholder="Add a description..."
            />
          ) : (
            <p className="text-sm text-gray-600 leading-relaxed">
              {displayNode.description}
            </p>
          )}
        </div>

        {/* Detailed Course Button */}
        <div>
          <button
            onClick={() => setShowDetailedCourse(true)}
            className="w-full px-4 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg hover:from-blue-600 hover:to-purple-600 transition-all duration-200 flex items-center justify-center gap-2 font-medium"
          >
            <ExternalLink className="w-4 h-4" />
            View complete module
          </button>
        </div>

        {/* Prerequisites */}
        <div>
          <h3 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
            <GitBranch className="w-4 h-4" />
            Prerequisites
          </h3>
          {isEditing && editedNode ? (
            <>
              <div className="flex flex-wrap gap-2 mb-2">
                {editedNode.prerequisites.map((prereq, index) => (
                  <span
                    key={index}
                    className="px-2 py-1 bg-blue-50 text-blue-700 rounded text-sm flex items-center gap-1"
                  >
                    {prereq}
                    <button
                      onClick={() => handleRemovePrereq(prereq)}
                      className="hover:text-red-600"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newPrereq}
                  onChange={(e) => setNewPrereq(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleAddPrereq()}
                  className="flex-1 text-sm border border-gray-300 rounded px-2 py-1"
                  placeholder="Add prerequisite..."
                />
                <button
                  onClick={handleAddPrereq}
                  className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600"
                >
                  Add
                </button>
              </div>
            </>
          ) : displayNode.prerequisites.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {displayNode.prerequisites.map((prereq, index) => (
                <span
                  key={index}
                  className="px-2 py-1 bg-blue-50 text-blue-700 rounded text-sm"
                >
                  {prereq}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500">No prerequisites</p>
          )}
        </div>

        {/* Projects */}
        <div>
          <h3 className="font-semibold text-gray-900 mb-2">Associated Projects</h3>
          {isEditing && editedNode ? (
            <>
              <div className="space-y-1 mb-2">
                {(editedNode.projects || []).map((project, index) => (
                  <div key={index} className="flex items-center gap-2 text-sm text-gray-600">
                    <span className="flex-1">{project}</span>
                    <button
                      onClick={() => handleRemoveProject(project)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newProject}
                  onChange={(e) => setNewProject(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleAddProject()}
                  className="flex-1 text-sm border border-gray-300 rounded px-2 py-1"
                  placeholder="Add project..."
                />
                <button
                  onClick={handleAddProject}
                  className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600"
                >
                  Add
                </button>
              </div>
            </>
          ) : (displayNode.projects && displayNode.projects.length > 0) ? (
            <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
              {displayNode.projects.map((project, index) => (
                <li key={index}>{project}</li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-gray-500">No projects</p>
          )}
        </div>

        {/* Edit Mode Actions */}
        {isEditing && editMode && (
          <div className="sticky bottom-0 bg-white pt-4 border-t border-gray-200 space-y-2">
            <div className="flex gap-2">
              <button
                onClick={handleSave}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors font-medium"
              >
                <Save className="w-4 h-4" />
                Save Changes
              </button>
              <button
                onClick={handleCancel}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleDuplicate}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm"
              >
                <Copy className="w-4 h-4" />
                Duplicate
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm"
              >
                <Trash2 className="w-4 h-4" />
                Delete
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Detailed Course/Module Modal */}
      {showDetailedCourse && (
        <>
          {hasCompleteModule ? (
            <CompleteModuleView
              nodeId={selectedNode.id}
              nodeName={selectedNode.name}
              onClose={() => setShowDetailedCourse(false)}
            />
          ) : (
            <DetailedCourseView
              nodeId={selectedNode.id}
              nodeName={selectedNode.name}
              onClose={() => setShowDetailedCourse(false)}
            />
          )}
        </>
      )}
    </div>
  );
};

export default NodeDetails;