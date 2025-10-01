import React, { useEffect, useRef } from 'react';
import { Edit2, Copy, Trash2, Link2, Eye, GitBranch } from 'lucide-react';
import { KnowledgeNode } from '@/data/types';

interface ContextMenuProps {
  x: number;
  y: number;
  node: KnowledgeNode;
  onClose: () => void;
  onEdit: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onAddConnection: () => void;
  onViewDetails: () => void;
  onHighlightPath: () => void;
}

const ContextMenu: React.FC<ContextMenuProps> = ({
  x,
  y,
  node,
  onClose,
  onEdit,
  onDuplicate,
  onDelete,
  onAddConnection,
  onViewDetails,
  onHighlightPath,
}) => {
  const menuRef = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [onClose]);

  const menuItems = [
    { icon: Edit2, label: 'Edit Details', action: onEdit, color: 'text-blue-600' },
    { icon: Eye, label: 'View Details', action: onViewDetails, color: 'text-gray-600' },
    { icon: GitBranch, label: 'Show Prerequisites', action: onHighlightPath, color: 'text-purple-600' },
    { icon: Link2, label: 'Add Connection', action: onAddConnection, color: 'text-green-600' },
    { icon: Copy, label: 'Duplicate', action: onDuplicate, color: 'text-indigo-600' },
    { icon: Trash2, label: 'Delete', action: onDelete, color: 'text-red-600' },
  ];

  return (
    <div
      ref={menuRef}
      className="fixed z-50 bg-white rounded-lg shadow-2xl border border-gray-200 py-1 min-w-48 animate-fade-in"
      style={{
        left: x,
        top: y,
      }}
    >
      {/* Header */}
      <div className="px-3 py-2 border-b border-gray-100">
        <p className="text-sm font-semibold text-gray-900 truncate">{node.name}</p>
        <p className="text-xs text-gray-500">{node.category}</p>
      </div>

      {/* Menu Items */}
      <div className="py-1">
        {menuItems.map((item, index) => (
          <button
            key={index}
            onClick={() => {
              item.action();
              onClose();
            }}
            className="w-full px-3 py-2 text-left hover:bg-gray-50 flex items-center gap-3 transition-colors"
          >
            <item.icon className={`w-4 h-4 ${item.color}`} />
            <span className="text-sm text-gray-700">{item.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default ContextMenu;
