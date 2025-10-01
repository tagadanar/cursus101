import React, { useState, useEffect } from 'react';
import { Network, Calendar, GitBranch, Menu, X, Edit3, Lock, Undo, Redo, Download, Upload, Plus, Save, Link2, XCircle, BookOpen, FolderOpen, Check } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { ViewMode } from '@/data/types';

interface HeaderProps {
  onToggleSidebar: () => void;
  isSidebarOpen: boolean;
}

const Header: React.FC<HeaderProps> = ({ onToggleSidebar, isSidebarOpen }) => {
  const {
    viewMode,
    setViewMode,
    editMode,
    setEditMode,
    undo,
    redo,
    history,
    historyIndex,
    exportData,
    importData,
    saveToLocalStorage,
    addNode,
    edgeCreationMode,
    setEdgeCreationMode,
    edgeCreationType,
    setEdgeCreationType,
    cancelEdgeCreation,
    semesterEditorOpen,
    setSemesterEditorOpen,
    categoryManagerOpen,
    setCategoryManagerOpen,
    lastSaved,
  } = useStore();

  const [showImportModal, setShowImportModal] = useState(false);
  const [importText, setImportText] = useState('');
  const [importError, setImportError] = useState('');
  const [timeAgo, setTimeAgo] = useState<string>('');

  // Update time ago every second
  useEffect(() => {
    const updateTimeAgo = () => {
      if (!lastSaved) {
        setTimeAgo('');
        return;
      }

      const seconds = Math.floor((Date.now() - lastSaved.getTime()) / 1000);
      if (seconds < 5) {
        setTimeAgo('Saved');
      } else if (seconds < 60) {
        setTimeAgo(`Saved ${seconds}s ago`);
      } else if (seconds < 3600) {
        const minutes = Math.floor(seconds / 60);
        setTimeAgo(`Saved ${minutes}m ago`);
      } else {
        const hours = Math.floor(seconds / 3600);
        setTimeAgo(`Saved ${hours}h ago`);
      }
    };

    updateTimeAgo();
    const interval = setInterval(updateTimeAgo, 1000);
    return () => clearInterval(interval);
  }, [lastSaved]);

  const handleExport = () => {
    const data = exportData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cursus101-export-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    try {
      setImportError('');
      importData(importText);
      setShowImportModal(false);
      setImportText('');
    } catch (error) {
      setImportError(error instanceof Error ? error.message : 'Invalid JSON format');
    }
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const text = event.target?.result as string;
          importData(text);
          e.target.value = '';
        } catch (error) {
          alert('Failed to import file: ' + (error instanceof Error ? error.message : 'Invalid format'));
        }
      };
      reader.readAsText(file);
    }
  };

  const handleAddNode = () => {
    addNode({
      name: 'New Node',
      category: 'Uncategorized',
      year: 1,
      description: 'Add a description...',
      prerequisites: [],
      level: 'foundation',
    });
  };

  const viewModes: { mode: ViewMode; label: string; icon: React.ReactNode }[] = [
    { mode: 'graph', label: 'Graph View', icon: <Network className="w-4 h-4" /> },
    { mode: 'timeline', label: 'Timeline', icon: <Calendar className="w-4 h-4" /> },
    { mode: 'tree', label: 'Tree View', icon: <GitBranch className="w-4 h-4" /> },
  ];

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  return (
    <>
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo and Title */}
            <div className="flex items-center gap-4">
              <button
                onClick={onToggleSidebar}
                className="p-2 rounded-md text-gray-500 hover:text-gray-700 hover:bg-gray-100 lg:hidden"
              >
                {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Cursus101</h1>
                <p className="text-xs text-gray-500 hidden md:block">Interactive Curriculum Visualization</p>
              </div>
            </div>

            {/* Center Controls */}
            <div className="flex items-center gap-2">
              {/* View Mode Switcher */}
              <div className="hidden sm:flex bg-gray-100 rounded-lg p-1">
                {viewModes.map(({ mode, label, icon }) => (
                  <button
                    key={mode}
                    onClick={() => setViewMode(mode)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                      viewMode === mode
                        ? 'bg-white text-blue-600 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    {icon}
                    <span className="hidden md:inline">{label}</span>
                  </button>
                ))}
              </div>

              {/* Mobile View Switcher */}
              <select
                value={viewMode}
                onChange={(e) => setViewMode(e.target.value as ViewMode)}
                className="sm:hidden px-3 py-1.5 border border-gray-300 rounded-md text-sm"
              >
                {viewModes.map(({ mode, label }) => (
                  <option key={mode} value={mode}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            {/* Right Controls */}
            <div className="flex items-center gap-2">
              {/* Edit Mode Controls */}
              {editMode && (
                <div className="hidden md:flex items-center gap-1 mr-2">
                  <button
                    onClick={undo}
                    disabled={!canUndo}
                    className={`p-2 rounded-md ${
                      canUndo
                        ? 'text-gray-700 hover:bg-gray-100'
                        : 'text-gray-300 cursor-not-allowed'
                    }`}
                    title="Undo (Ctrl+Z)"
                  >
                    <Undo className="w-4 h-4" />
                  </button>
                  <button
                    onClick={redo}
                    disabled={!canRedo}
                    className={`p-2 rounded-md ${
                      canRedo
                        ? 'text-gray-700 hover:bg-gray-100'
                        : 'text-gray-300 cursor-not-allowed'
                    }`}
                    title="Redo (Ctrl+Y)"
                  >
                    <Redo className="w-4 h-4" />
                  </button>
                  <div className="w-px h-6 bg-gray-300 mx-1"></div>
                  <button
                    onClick={handleAddNode}
                    className="flex items-center gap-1 px-3 py-1.5 bg-green-500 text-white rounded-md hover:bg-green-600 transition-colors text-sm font-medium"
                    title="Add Node (N)"
                  >
                    <Plus className="w-4 h-4" />
                    <span className="hidden lg:inline">Add Node</span>
                  </button>
                  {edgeCreationMode ? (
                    <>
                      <select
                        value={edgeCreationType}
                        onChange={(e) => setEdgeCreationType(e.target.value as any)}
                        className="text-sm border border-purple-300 bg-purple-50 text-purple-700 rounded-md px-2 py-1.5"
                      >
                        <option value="prerequisite">Prerequisite</option>
                        <option value="builds-upon">Builds Upon</option>
                        <option value="related">Related</option>
                      </select>
                      <button
                        onClick={cancelEdgeCreation}
                        className="flex items-center gap-1 px-3 py-1.5 bg-red-500 text-white rounded-md hover:bg-red-600 transition-colors text-sm font-medium"
                        title="Cancel Edge Creation (ESC)"
                      >
                        <XCircle className="w-4 h-4" />
                        <span className="hidden lg:inline">Cancel</span>
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => setEdgeCreationMode(true)}
                      className="flex items-center gap-1 px-3 py-1.5 bg-purple-500 text-white rounded-md hover:bg-purple-600 transition-colors text-sm font-medium"
                      title="Add Connection"
                    >
                      <Link2 className="w-4 h-4" />
                      <span className="hidden lg:inline">Add Connection</span>
                    </button>
                  )}
                  <div className="w-px h-6 bg-gray-300 mx-1"></div>
                  <button
                    onClick={() => setSemesterEditorOpen(!semesterEditorOpen)}
                    className={`flex items-center gap-1 px-3 py-1.5 rounded-md transition-colors text-sm font-medium ${
                      semesterEditorOpen
                        ? 'bg-indigo-100 text-indigo-700'
                        : 'bg-indigo-500 text-white hover:bg-indigo-600'
                    }`}
                    title="Edit Semesters"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span className="hidden lg:inline">Semesters</span>
                  </button>
                  <button
                    onClick={() => setCategoryManagerOpen(!categoryManagerOpen)}
                    className={`flex items-center gap-1 px-3 py-1.5 rounded-md transition-colors text-sm font-medium ${
                      categoryManagerOpen
                        ? 'bg-teal-100 text-teal-700'
                        : 'bg-teal-500 text-white hover:bg-teal-600'
                    }`}
                    title="Manage Categories"
                  >
                    <FolderOpen className="w-4 h-4" />
                    <span className="hidden lg:inline">Categories</span>
                  </button>
                  <button
                    onClick={saveToLocalStorage}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                    title="Save (Ctrl+S)"
                  >
                    <Save className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Save Status & Import/Export */}
              <div className="hidden md:flex items-center gap-2">
                {lastSaved && (
                  <div className="flex items-center gap-1.5 px-2 py-1 bg-green-50 text-green-700 rounded-md text-xs font-medium">
                    <Check className="w-3 h-3" />
                    <span>{timeAgo}</span>
                  </div>
                )}
                <div className="flex items-center gap-1">
                  <label className="p-2 text-gray-700 hover:bg-gray-100 rounded-md cursor-pointer transition-colors" title="Import">
                    <Upload className="w-4 h-4" />
                    <input
                      type="file"
                      accept=".json"
                      onChange={handleFileImport}
                      className="hidden"
                    />
                  </label>
                  <button
                    onClick={handleExport}
                    className="p-2 text-gray-700 hover:bg-gray-100 rounded-md transition-colors"
                    title="Export"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Edit Mode Toggle */}
              <button
                onClick={() => setEditMode(!editMode)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                  editMode
                    ? 'bg-orange-500 text-white hover:bg-orange-600 shadow-md'
                    : 'bg-blue-500 text-white hover:bg-blue-600'
                }`}
              >
                {editMode ? (
                  <>
                    <Lock className="w-4 h-4" />
                    <span className="hidden sm:inline">Lock</span>
                  </>
                ) : (
                  <>
                    <Edit3 className="w-4 h-4" />
                    <span className="hidden sm:inline">Edit</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Edit Mode Banner */}
        {editMode && (
          <div className={`border-t px-4 py-2 ${edgeCreationMode ? 'bg-purple-50 border-purple-200' : 'bg-orange-50 border-orange-200'}`}>
            <div className="flex items-center justify-between text-sm">
              <div className={`flex items-center gap-2 ${edgeCreationMode ? 'text-purple-700' : 'text-orange-700'}`}>
                {edgeCreationMode ? (
                  <>
                    <Link2 className="w-4 h-4" />
                    <span className="font-medium">Edge Creation Mode</span>
                    <span className={`hidden md:inline ${edgeCreationMode ? 'text-purple-600' : 'text-orange-600'}`}>
                      Click source node, then target node to create connection
                    </span>
                  </>
                ) : (
                  <>
                    <Edit3 className="w-4 h-4" />
                    <span className="font-medium">Edit Mode Active</span>
                    <span className="hidden md:inline text-orange-600">
                      Click nodes to edit, right-click for more options
                    </span>
                  </>
                )}
              </div>
              <div className={`flex items-center gap-4 text-xs ${edgeCreationMode ? 'text-purple-600' : 'text-orange-600'}`}>
                {edgeCreationMode ? (
                  <>
                    <span className="hidden lg:inline">ESC: Cancel</span>
                    <span className="hidden md:inline">Click 2 nodes to connect</span>
                  </>
                ) : (
                  <>
                    <span className="hidden lg:inline">Ctrl+E: Toggle Edit</span>
                    <span className="hidden lg:inline">Ctrl+Z: Undo</span>
                    <span className="hidden lg:inline">Ctrl+Y: Redo</span>
                    <span className="hidden lg:inline">N: Add Node</span>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Import Modal */}
      {showImportModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 max-w-2xl w-full mx-4">
            <h2 className="text-xl font-bold mb-4">Import Data</h2>
            <textarea
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder="Paste JSON data here..."
              className="w-full h-64 p-3 border border-gray-300 rounded-md font-mono text-sm"
            />
            {importError && (
              <p className="text-red-600 text-sm mt-2">{importError}</p>
            )}
            <div className="flex justify-end gap-2 mt-4">
              <button
                onClick={() => {
                  setShowImportModal(false);
                  setImportText('');
                  setImportError('');
                }}
                className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-md"
              >
                Cancel
              </button>
              <button
                onClick={handleImport}
                className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
              >
                Import
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Header;