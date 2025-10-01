import React, { useState, useEffect } from 'react';
import { X, GitBranch, Trash2, ArrowLeftRight } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { Edge } from '@/data/types';

const EdgeEditor: React.FC = () => {
  const { selectedEdge, selectEdge, updateEdge, deleteEdge, graphData } = useStore();
  const [editedEdge, setEditedEdge] = useState<Edge | null>(null);

  useEffect(() => {
    if (selectedEdge) {
      setEditedEdge(selectedEdge);
    }
  }, [selectedEdge]);

  if (!selectedEdge || !editedEdge) return null;

  // Find the source and target nodes
  const sourceNode = graphData.nodes.find(n => n.id === selectedEdge.source);
  const targetNode = graphData.nodes.find(n => n.id === selectedEdge.target);

  const handleClose = () => {
    selectEdge(null);
  };

  const handleSave = () => {
    if (editedEdge) {
      const sourceId = typeof selectedEdge.source === 'string' ? selectedEdge.source : (selectedEdge.source as any).id;
      const targetId = typeof selectedEdge.target === 'string' ? selectedEdge.target : (selectedEdge.target as any).id;
      updateEdge(
        sourceId,
        targetId,
        {
          type: editedEdge.type,
          weight: editedEdge.weight,
        }
      );
      handleClose();
    }
  };

  const handleDelete = () => {
    if (confirm(`Are you sure you want to delete this connection?`)) {
      const sourceId = typeof selectedEdge.source === 'string' ? selectedEdge.source : (selectedEdge.source as any).id;
      const targetId = typeof selectedEdge.target === 'string' ? selectedEdge.target : (selectedEdge.target as any).id;
      deleteEdge(sourceId, targetId);
      handleClose();
    }
  };

  const handleReverse = () => {
    if (confirm('Reverse the direction of this connection?')) {
      const sourceId = typeof selectedEdge.source === 'string' ? selectedEdge.source : (selectedEdge.source as any).id;
      const targetId = typeof selectedEdge.target === 'string' ? selectedEdge.target : (selectedEdge.target as any).id;

      // Delete current edge
      deleteEdge(sourceId, targetId);

      // Add reversed edge
      const { addEdge } = useStore.getState();
      addEdge({
        source: targetId,
        target: sourceId,
        type: selectedEdge.type,
        weight: selectedEdge.weight,
      });

      handleClose();
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'prerequisite':
        return 'border-blue-300 bg-blue-50 text-blue-700';
      case 'builds-upon':
        return 'border-green-300 bg-green-50 text-green-700';
      case 'related':
        return 'border-purple-300 bg-purple-50 text-purple-700';
      default:
        return 'border-gray-300 bg-gray-50 text-gray-700';
    }
  };

  return (
    <div className="absolute bottom-4 right-4 w-80 bg-white rounded-lg shadow-2xl overflow-hidden animate-slide-up border-2 border-blue-500">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-4">
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <h2 className="text-lg font-bold mb-1 flex items-center gap-2">
              <GitBranch className="w-5 h-5" />
              Edge Properties
            </h2>
            <p className="text-sm opacity-90">
              {sourceNode?.name} → {targetNode?.name}
            </p>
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
      <div className="p-4 space-y-4">
        {/* Edge Type */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Connection Type
          </label>
          <select
            value={editedEdge.type}
            onChange={(e) =>
              setEditedEdge({ ...editedEdge, type: e.target.value as any })
            }
            className={`w-full px-3 py-2 border-2 rounded-lg font-medium ${getTypeColor(
              editedEdge.type
            )}`}
          >
            <option value="prerequisite">Prerequisite</option>
            <option value="builds-upon">Builds Upon</option>
            <option value="related">Related</option>
          </select>
          <div className="mt-2 text-xs text-gray-600">
            {editedEdge.type === 'prerequisite' && (
              <p>
                <strong>Prerequisite:</strong> Source must be completed before
                target
              </p>
            )}
            {editedEdge.type === 'builds-upon' && (
              <p>
                <strong>Builds Upon:</strong> Target extends concepts from
                source
              </p>
            )}
            {editedEdge.type === 'related' && (
              <p>
                <strong>Related:</strong> Topics are related but not dependent
              </p>
            )}
          </div>
        </div>

        {/* Weight */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Weight
          </label>
          <input
            type="number"
            min="0"
            max="10"
            step="0.1"
            value={editedEdge.weight}
            onChange={(e) =>
              setEditedEdge({
                ...editedEdge,
                weight: parseFloat(e.target.value),
              })
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-lg"
          />
          <p className="mt-1 text-xs text-gray-500">
            Higher weight = stronger connection (0-10)
          </p>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2 pt-2 border-t border-gray-200">
          <button
            onClick={handleSave}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-medium"
          >
            Save Changes
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={handleReverse}
              className="flex items-center justify-center gap-2 px-3 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors text-sm"
            >
              <ArrowLeftRight className="w-4 h-4" />
              Reverse
            </button>
            <button
              onClick={handleDelete}
              className="flex items-center justify-center gap-2 px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm"
            >
              <Trash2 className="w-4 h-4" />
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EdgeEditor;
