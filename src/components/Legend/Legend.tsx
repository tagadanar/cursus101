import React from 'react';
import { Info } from 'lucide-react';

const Legend: React.FC = () => {
  const nodeTypes = [
    { color: 'bg-green-500', label: 'Foundation', description: 'Year 1 - Basic concepts' },
    { color: 'bg-blue-500', label: 'Intermediate', description: 'Year 2 - Building skills' },
    { color: 'bg-purple-500', label: 'Advanced', description: 'Year 3 - Deep knowledge' },
    { color: 'bg-red-500', label: 'Expert', description: 'Year 4 - Mastery' },
  ];

  const edgeTypes = [
    { color: 'bg-blue-500', style: 'solid', label: 'Prerequisite', description: 'Required before' },
    { color: 'bg-green-500', style: 'solid', label: 'Builds Upon', description: 'Extends knowledge' },
    { color: 'bg-purple-500', style: 'dashed', label: 'Related', description: 'Connected topics' },
  ];

  const shortcuts = [
    { key: 'Click', action: 'Select node' },
    { key: 'Drag', action: 'Move node' },
    { key: 'Scroll', action: 'Zoom in/out' },
    { key: 'Drag background', action: 'Pan view' },
  ];

  return (
    <div className="bg-white rounded-lg shadow-lg p-4 space-y-4 max-w-sm">
      <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
        <Info className="w-4 h-4" />
        Legend
      </h3>

      {/* Node Types */}
      <div>
        <h4 className="text-xs font-medium text-gray-700 mb-2">Node Levels</h4>
        <div className="space-y-1">
          {nodeTypes.map(type => (
            <div key={type.label} className="flex items-center gap-2">
              <div className={`w-4 h-4 rounded-full ${type.color}`}></div>
              <div className="flex-1">
                <span className="text-xs font-medium">{type.label}</span>
                <span className="text-xs text-gray-500 ml-1">{type.description}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Edge Types */}
      <div>
        <h4 className="text-xs font-medium text-gray-700 mb-2">Connection Types</h4>
        <div className="space-y-1">
          {edgeTypes.map(type => (
            <div key={type.label} className="flex items-center gap-2">
              <div className="w-6 h-0.5 relative">
                <div
                  className={`absolute inset-0 ${type.color}`}
                  style={{
                    borderStyle: type.style,
                    borderWidth: '1px',
                    borderColor: 'currentColor',
                  }}
                ></div>
              </div>
              <div className="flex-1">
                <span className="text-xs font-medium">{type.label}</span>
                <span className="text-xs text-gray-500 ml-1">{type.description}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Node Size */}
      <div>
        <h4 className="text-xs font-medium text-gray-700 mb-2">Node Size</h4>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-gray-400"></div>
            <div className="w-3 h-3 rounded-full bg-gray-400"></div>
            <div className="w-4 h-4 rounded-full bg-gray-400"></div>
          </div>
          <span className="text-xs text-gray-600">Based on hours (20h - 160h)</span>
        </div>
      </div>

      {/* Shortcuts */}
      <div>
        <h4 className="text-xs font-medium text-gray-700 mb-2">Controls</h4>
        <div className="space-y-1">
          {shortcuts.map(shortcut => (
            <div key={shortcut.key} className="flex items-center gap-2 text-xs">
              <span className="font-mono bg-gray-100 px-1 py-0.5 rounded text-gray-700">
                {shortcut.key}
              </span>
              <span className="text-gray-600">{shortcut.action}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Legend;