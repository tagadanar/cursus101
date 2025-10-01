import React, { useState } from 'react';
import { X, Save, Plus, Trash2, Edit2, ChevronDown, ChevronRight } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { SemesterData, Module } from '@/data/types';

const SemesterEditor: React.FC = () => {
  const { semesterData, updateSemester, addModule, updateModule, deleteModule } = useStore();
  const [selectedSemester, setSelectedSemester] = useState<number>(1);
  const [editingSemester, setEditingSemester] = useState<SemesterData | null>(null);
  const [editingModule, setEditingModule] = useState<Module | null>(null);
  const [expandedModules, setExpandedModules] = useState<Set<string>>(new Set());
  const [newModuleName, setNewModuleName] = useState('');

  const currentSemester = semesterData.find(s => s.semester === selectedSemester);

  if (!currentSemester) {
    return null;
  }

  const handleSaveSemester = () => {
    if (!editingSemester) return;

    updateSemester(editingSemester.semester, {
      title: editingSemester.title,
      theme: editingSemester.theme,
      capstoneProject: editingSemester.capstoneProject,
      totalHours: editingSemester.totalHours,
    });

    setEditingSemester(null);
  };

  const handleSaveModule = () => {
    if (!editingModule) return;

    updateModule(editingModule.id, {
      name: editingModule.name,
      hours: editingModule.hours,
      theme: editingModule.theme,
      description: editingModule.description,
      project: editingModule.project,
      trailer: editingModule.trailer,
      prerequisites: editingModule.prerequisites,
    });

    setEditingModule(null);
  };

  const handleAddModule = () => {
    if (!newModuleName.trim()) return;

    addModule(selectedSemester, {
      name: newModuleName,
      hours: 80,
      theme: '',
      description: 'Add description...',
      project: '',
      prerequisites: [],
    });

    setNewModuleName('');
  };

  const handleDeleteModule = (moduleId: string, moduleName: string) => {
    if (confirm(`Delete module "${moduleName}"?`)) {
      deleteModule(moduleId);
    }
  };

  const toggleModuleExpand = (moduleId: string) => {
    const newExpanded = new Set(expandedModules);
    if (newExpanded.has(moduleId)) {
      newExpanded.delete(moduleId);
    } else {
      newExpanded.add(moduleId);
    }
    setExpandedModules(newExpanded);
  };

  return (
    <div className="fixed top-20 right-4 w-[600px] max-h-[80vh] bg-white rounded-lg shadow-2xl border border-gray-200 overflow-hidden animate-slide-up z-40">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white p-4 flex justify-between items-center">
        <h2 className="text-lg font-bold">📚 Semester Editor</h2>
      </div>

      {/* Semester Tabs */}
      <div className="flex border-b border-gray-200 bg-gray-50">
        {[1, 2, 3, 4].map(num => (
          <button
            key={num}
            onClick={() => setSelectedSemester(num)}
            className={`flex-1 py-3 px-4 font-medium transition-colors ${
              selectedSemester === num
                ? 'bg-white text-indigo-600 border-b-2 border-indigo-600'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            S{num}
          </button>
        ))}
      </div>

      <div className="overflow-y-auto max-h-[calc(80vh-140px)] p-4 space-y-4">
        {/* Semester Info Section */}
        <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-bold text-gray-900">Semester {selectedSemester} Info</h3>
            {!editingSemester ? (
              <button
                onClick={() => setEditingSemester({ ...currentSemester })}
                className="text-sm text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
              >
                <Edit2 className="w-4 h-4" />
                Edit
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={handleSaveSemester}
                  className="text-sm bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600 flex items-center gap-1"
                >
                  <Save className="w-4 h-4" />
                  Save
                </button>
                <button
                  onClick={() => setEditingSemester(null)}
                  className="text-sm bg-gray-400 text-white px-3 py-1 rounded hover:bg-gray-500"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>

          {editingSemester ? (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Title</label>
                <input
                  type="text"
                  value={editingSemester.title}
                  onChange={(e) => setEditingSemester({ ...editingSemester, title: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Theme</label>
                <input
                  type="text"
                  value={editingSemester.theme}
                  onChange={(e) => setEditingSemester({ ...editingSemester, theme: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Capstone Project</label>
                <input
                  type="text"
                  value={editingSemester.capstoneProject}
                  onChange={(e) => setEditingSemester({ ...editingSemester, capstoneProject: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Total Hours</label>
                <input
                  type="number"
                  value={editingSemester.totalHours}
                  onChange={(e) => setEditingSemester({ ...editingSemester, totalHours: parseInt(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-2 text-sm">
              <p><span className="font-medium">Title:</span> {currentSemester.title}</p>
              <p><span className="font-medium">Theme:</span> {currentSemester.theme}</p>
              <p><span className="font-medium">Capstone:</span> {currentSemester.capstoneProject}</p>
              <p><span className="font-medium">Total Hours:</span> {currentSemester.totalHours}h</p>
            </div>
          )}
        </div>

        {/* Modules Section */}
        <div className="border border-gray-200 rounded-lg p-4">
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-bold text-gray-900">Modules ({currentSemester.modules.length})</h3>
          </div>

          {/* Add Module */}
          <div className="flex gap-2 mb-4">
            <input
              type="text"
              value={newModuleName}
              onChange={(e) => setNewModuleName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddModule()}
              placeholder="New module name..."
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
            />
            <button
              onClick={handleAddModule}
              className="bg-indigo-500 text-white px-4 py-2 rounded hover:bg-indigo-600 flex items-center gap-1"
            >
              <Plus className="w-4 h-4" />
              Add
            </button>
          </div>

          {/* Module List */}
          <div className="space-y-2">
            {currentSemester.modules.map((module) => (
              <div key={module.id} className="border border-gray-200 rounded-lg">
                {/* Module Header */}
                <div className="flex items-center justify-between p-3 bg-gray-50 hover:bg-gray-100 transition-colors">
                  <div className="flex items-center gap-2 flex-1">
                    <button
                      onClick={() => toggleModuleExpand(module.id)}
                      className="text-gray-500 hover:text-gray-700"
                    >
                      {expandedModules.has(module.id) ? (
                        <ChevronDown className="w-4 h-4" />
                      ) : (
                        <ChevronRight className="w-4 h-4" />
                      )}
                    </button>
                    <div className="flex-1">
                      <p className="font-medium text-sm">{module.name}</p>
                      <p className="text-xs text-gray-500">{module.hours}h</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setEditingModule({ ...module })}
                      className="text-indigo-600 hover:text-indigo-700"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteModule(module.id, module.name)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Module Details (Expanded) */}
                {expandedModules.has(module.id) && (
                  <div className="p-3 border-t border-gray-200 bg-white text-sm space-y-2">
                    <p><span className="font-medium">Theme:</span> {module.theme || 'N/A'}</p>
                    <p><span className="font-medium">Description:</span> {module.description}</p>
                    <p><span className="font-medium">Project:</span> {module.project || 'N/A'}</p>
                    {module.prerequisites.length > 0 && (
                      <p><span className="font-medium">Prerequisites:</span> {module.prerequisites.join(', ')}</p>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Module Edit Modal */}
      {editingModule && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-2xl w-[500px] max-h-[80vh] overflow-y-auto animate-fade-in">
            <div className="bg-indigo-600 text-white p-4 flex justify-between items-center">
              <h3 className="font-bold">Edit Module</h3>
              <button onClick={() => setEditingModule(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Name</label>
                <input
                  type="text"
                  value={editingModule.name}
                  onChange={(e) => setEditingModule({ ...editingModule, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Hours</label>
                <input
                  type="number"
                  value={editingModule.hours}
                  onChange={(e) => setEditingModule({ ...editingModule, hours: parseInt(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Theme</label>
                <input
                  type="text"
                  value={editingModule.theme}
                  onChange={(e) => setEditingModule({ ...editingModule, theme: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={editingModule.description}
                  onChange={(e) => setEditingModule({ ...editingModule, description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm h-24 resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Project</label>
                <input
                  type="text"
                  value={editingModule.project}
                  onChange={(e) => setEditingModule({ ...editingModule, project: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Trailer (optional)</label>
                <input
                  type="text"
                  value={editingModule.trailer || ''}
                  onChange={(e) => setEditingModule({ ...editingModule, trailer: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                />
              </div>

              <div className="flex gap-2 pt-4">
                <button
                  onClick={handleSaveModule}
                  className="flex-1 bg-green-500 text-white py-2 rounded hover:bg-green-600 font-medium"
                >
                  Save Changes
                </button>
                <button
                  onClick={() => setEditingModule(null)}
                  className="flex-1 bg-gray-400 text-white py-2 rounded hover:bg-gray-500 font-medium"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SemesterEditor;
