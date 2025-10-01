import React, { useState, useMemo } from 'react';
import { X, Edit2, Trash2, Save, FolderOpen, Users } from 'lucide-react';
import { useStore } from '@/store/useStore';

const CategoryManager: React.FC = () => {
  const { graphData, updateNode } = useStore();
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [newName, setNewName] = useState('');
  const [mergingFrom, setMergingFrom] = useState<string | null>(null);

  // Get all categories with node counts
  const categories = useMemo(() => {
    const categoryMap = new Map<string, number>();
    graphData.nodes.forEach(node => {
      const count = categoryMap.get(node.category) || 0;
      categoryMap.set(node.category, count + 1);
    });
    return Array.from(categoryMap.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, [graphData.nodes]);

  const handleRename = (oldName: string) => {
    if (!newName.trim() || newName === oldName) {
      setEditingCategory(null);
      return;
    }

    // Update all nodes with this category
    graphData.nodes
      .filter(node => node.category === oldName)
      .forEach(node => {
        updateNode(node.id, { category: newName });
      });

    setEditingCategory(null);
    setNewName('');
  };

  const handleDelete = (categoryName: string) => {
    if (!confirm(`Delete category "${categoryName}"? All nodes will be moved to "Uncategorized".`)) {
      return;
    }

    // Move all nodes to Uncategorized
    graphData.nodes
      .filter(node => node.category === categoryName)
      .forEach(node => {
        updateNode(node.id, { category: 'Uncategorized' });
      });
  };

  const handleMerge = (fromCategory: string, toCategory: string) => {
    if (!confirm(`Merge "${fromCategory}" into "${toCategory}"?`)) {
      return;
    }

    // Update all nodes from the source category
    graphData.nodes
      .filter(node => node.category === fromCategory)
      .forEach(node => {
        updateNode(node.id, { category: toCategory });
      });

    setMergingFrom(null);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in">
      <div className="bg-white rounded-lg shadow-2xl w-[600px] max-h-[80vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-teal-500 to-cyan-600 text-white p-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <FolderOpen className="w-5 h-5" />
            <h2 className="text-lg font-bold">Category Manager</h2>
          </div>
          <button onClick={() => useStore.getState().setCategoryManagerOpen(false)}>
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Stats */}
        <div className="p-4 bg-gray-50 border-b border-gray-200">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white p-3 rounded-lg shadow-sm">
              <p className="text-xs text-gray-500">Total Categories</p>
              <p className="text-2xl font-bold text-teal-600">{categories.length}</p>
            </div>
            <div className="bg-white p-3 rounded-lg shadow-sm">
              <p className="text-xs text-gray-500">Total Nodes</p>
              <p className="text-2xl font-bold text-cyan-600">{graphData.nodes.length}</p>
            </div>
          </div>
        </div>

        {/* Category List */}
        <div className="overflow-y-auto max-h-[calc(80vh-200px)] p-4">
          <div className="space-y-2">
            {categories.map(({ name, count }) => (
              <div
                key={name}
                className={`border rounded-lg p-3 transition-colors ${
                  mergingFrom === name
                    ? 'border-orange-400 bg-orange-50'
                    : mergingFrom
                    ? 'hover:border-green-400 hover:bg-green-50 cursor-pointer'
                    : 'border-gray-200 bg-white'
                }`}
                onClick={() => {
                  if (mergingFrom && mergingFrom !== name) {
                    handleMerge(mergingFrom, name);
                  }
                }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    {editingCategory === name ? (
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newName}
                          onChange={(e) => setNewName(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleRename(name)}
                          className="flex-1 px-3 py-1 border border-gray-300 rounded-md text-sm"
                          placeholder="New category name..."
                          autoFocus
                        />
                        <button
                          onClick={() => handleRename(name)}
                          className="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600 text-sm"
                        >
                          <Save className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            setEditingCategory(null);
                            setNewName('');
                          }}
                          className="px-3 py-1 bg-gray-400 text-white rounded hover:bg-gray-500 text-sm"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <div>
                        <p className="font-semibold text-gray-900">{name}</p>
                        <p className="text-sm text-gray-500 flex items-center gap-1">
                          <Users className="w-3 h-3" />
                          {count} node{count !== 1 ? 's' : ''}
                        </p>
                      </div>
                    )}
                  </div>

                  {!editingCategory && !mergingFrom && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setEditingCategory(name);
                          setNewName(name);
                        }}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                        title="Rename category"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setMergingFrom(name)}
                        className="p-2 text-orange-600 hover:bg-orange-50 rounded transition-colors text-sm"
                        title="Merge with another category"
                      >
                        Merge
                      </button>
                      <button
                        onClick={() => handleDelete(name)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded transition-colors"
                        title="Delete category"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>

                {mergingFrom === name && (
                  <div className="mt-2 p-2 bg-orange-100 rounded text-sm text-orange-800">
                    Click another category to merge into it, or click here to cancel
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setMergingFrom(null);
                      }}
                      className="ml-2 text-xs underline"
                    >
                      Cancel
                    </button>
                  </div>
                )}

                {mergingFrom && mergingFrom !== name && (
                  <div className="mt-2 text-sm text-gray-500">
                    ← Click to merge "{mergingFrom}" into "{name}"
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-gray-50 border-t border-gray-200">
          <p className="text-sm text-gray-600">
            💡 <strong>Tip:</strong> Renaming or merging categories updates all associated nodes automatically.
          </p>
        </div>
      </div>
    </div>
  );
};

export default CategoryManager;
