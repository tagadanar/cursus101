import React, { useMemo, useState, memo, useCallback } from 'react';
import { useStore } from '@/store/useStore';
import { KnowledgeNode } from '@/data/types';
import { ChevronRight, ChevronDown, Clock, BookOpen } from 'lucide-react';

interface TreeNodeData extends KnowledgeNode {
  children: TreeNodeData[];
  depth: number;
}

interface TreeViewProps {
  nodes: KnowledgeNode[];
}

const TreeView: React.FC<TreeViewProps> = memo(({ nodes }) => {
  const { selectNode } = useStore();
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());

  // Build tree structure from nodes
  const treeData = useMemo(() => {
    if (nodes.length === 0) return [];

    // Create a map of all nodes
    const nodeMap = new Map<string, TreeNodeData>();
    nodes.forEach(node => {
      nodeMap.set(node.id, {
        ...node,
        children: [],
        depth: 0
      });
    });

    // Find root nodes (nodes with no prerequisites that exist in current filtered set)
    const rootNodes: TreeNodeData[] = [];
    const childNodeIds = new Set<string>();

    // First pass: identify which nodes are children
    nodes.forEach(node => {
      node.prerequisites.forEach(prereqId => {
        if (nodeMap.has(prereqId)) {
          childNodeIds.add(node.id);
        }
      });
    });

    // Second pass: build parent-child relationships and identify roots
    nodes.forEach(node => {
      const treeNode = nodeMap.get(node.id)!;

      if (!childNodeIds.has(node.id)) {
        // This is a root node
        rootNodes.push(treeNode);
      }

      // Add children to their parents
      node.prerequisites.forEach(prereqId => {
        const parentNode = nodeMap.get(prereqId);
        if (parentNode && !parentNode.children.some(child => child.id === node.id)) {
          parentNode.children.push(treeNode);
        }
      });
    });

    // Calculate depths
    const calculateDepth = (node: TreeNodeData, depth: number) => {
      node.depth = depth;
      node.children.forEach(child => calculateDepth(child, depth + 1));
    };

    rootNodes.forEach(root => calculateDepth(root, 0));

    // Sort root nodes by level priority and name
    const levelPriority = { foundation: 0, intermediate: 1, advanced: 2, expert: 3 };
    rootNodes.sort((a, b) => {
      const levelDiff = levelPriority[a.level] - levelPriority[b.level];
      if (levelDiff !== 0) return levelDiff;
      return a.name.localeCompare(b.name);
    });

    return rootNodes;
  }, [nodes]);

  const handleNodeClick = useCallback((node: TreeNodeData) => {
    selectNode(node);
  }, [selectNode]);

  const handleToggleExpand = useCallback((nodeId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newExpanded = new Set(expandedNodes);
    if (expandedNodes.has(nodeId)) {
      newExpanded.delete(nodeId);
    } else {
      newExpanded.add(nodeId);
    }
    setExpandedNodes(newExpanded);
  }, [expandedNodes]);

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'foundation':
        return 'bg-green-50 border-green-200 text-green-900';
      case 'intermediate':
        return 'bg-blue-50 border-blue-200 text-blue-900';
      case 'advanced':
        return 'bg-purple-50 border-purple-200 text-purple-900';
      case 'expert':
        return 'bg-red-50 border-red-200 text-red-900';
      default:
        return 'bg-gray-50 border-gray-200 text-gray-900';
    }
  };

  const getLevelBadgeColor = (level: string) => {
    switch (level) {
      case 'foundation':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'intermediate':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'advanced':
        return 'bg-purple-100 text-purple-800 border-purple-300';
      case 'expert':
        return 'bg-red-100 text-red-800 border-red-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const renderTreeNode = (node: TreeNodeData): React.ReactNode => {
    const isExpanded = expandedNodes.has(node.id);
    const hasChildren = node.children.length > 0;
    const indentLevel = Math.min(node.depth, 4); // Limit visual depth

    return (
      <div key={node.id} className="tree-node-container">
        {/* Connection lines */}
        {node.depth > 0 && (
          <div
            className="tree-connection dependency-line absolute left-0 top-0 w-6 h-6 border-l-2 border-b-2 border-gray-300"
            style={{
              left: `${(indentLevel - 1) * 24 + 12}px`,
              top: '12px'
            }}
          />
        )}

        <div
          className={`tree-node ${getLevelColor(node.level)} relative border rounded-lg p-3 mb-2 cursor-pointer hover:shadow-md transition-all duration-200 ${node.level}-node`}
          style={{
            marginLeft: `${indentLevel * 24}px`,
          }}
          data-testid="tree-node"
          data-level={indentLevel + 1}
          data-node-level={node.level}
          onClick={() => handleNodeClick(node)}
          role="button"
          tabIndex={0}
          aria-label={`${node.name}. Level: ${node.level}. ${node.description}${hasChildren ? ` Has ${node.children.length} dependencies.` : ''}`}
          aria-expanded={hasChildren ? isExpanded : undefined}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleNodeClick(node);
            }
          }}
        >
          <div className="flex items-start gap-2">
            {/* Expand/Collapse Button */}
            {hasChildren && (
              <button
                data-testid="expandable-node"
                className="expandable flex-shrink-0 mt-1 p-1 hover:bg-white/50 rounded"
                aria-expanded={isExpanded}
                onClick={(e) => handleToggleExpand(node.id, e)}
              >
                {isExpanded ? (
                  <ChevronDown className="w-4 h-4" />
                ) : (
                  <ChevronRight className="w-4 h-4" />
                )}
              </button>
            )}

            {!hasChildren && <div className="w-6 flex-shrink-0" />}

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h4 className="font-medium text-sm truncate">{node.name}</h4>
                <span className={`text-xs px-2 py-0.5 rounded-full border ${getLevelBadgeColor(node.level)}`}>
                  {node.level}
                </span>
              </div>

              <p className="text-xs text-gray-600 mb-2 line-clamp-2">{node.description}</p>

              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1">
                    <BookOpen className="w-3 h-3" />
                    {node.category}
                  </span>
                  {node.hours && (
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {node.hours}h
                    </span>
                  )}
                </div>

                {node.prerequisites.length > 0 && (
                  <span className="text-gray-500">
                    Prerequisites: {node.prerequisites.length}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Children */}
        {hasChildren && isExpanded && (
          <div className="tree-children" data-testid="child-nodes">
            {node.children
              .sort((a, b) => {
                const levelPriority = { foundation: 0, intermediate: 1, advanced: 2, expert: 3 };
                const levelDiff = levelPriority[a.level] - levelPriority[b.level];
                if (levelDiff !== 0) return levelDiff;
                return a.name.localeCompare(b.name);
              })
              .map(child => renderTreeNode(child))}
          </div>
        )}
      </div>
    );
  };

  if (nodes.length === 0) {
    return (
      <div data-testid="tree-view" className="tree-view h-full flex items-center justify-center p-6">
        <div className="text-center text-gray-500">
          <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>No modules match your current filters</p>
          <p className="text-sm mt-1">Try adjusting your search or filter criteria</p>
        </div>
      </div>
    );
  }

  // Auto-expand root nodes initially
  React.useEffect(() => {
    const rootIds = treeData.map(node => node.id);
    setExpandedNodes(new Set(rootIds));
  }, [treeData]);

  return (
    <div
      data-testid="tree-view"
      className="tree-view h-full overflow-y-auto p-6"
      role="main"
      aria-label="Knowledge tree view"
    >
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Knowledge Tree</h1>
          <p className="text-gray-600">
            Explore the hierarchical structure of knowledge concepts and their dependencies
          </p>
        </div>

        <div className="relative">
          {/* Root nodes */}
          {treeData.length > 0 ? (
            <div className="space-y-1">
              {treeData.map(rootNode => (
                <div key={rootNode.id} data-testid="tree-root" className="tree-root foundation-node">
                  {renderTreeNode(rootNode)}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <BookOpen className="w-16 h-16 mx-auto mb-4 opacity-30" />
              <h3 className="text-lg font-medium mb-2">No knowledge tree available</h3>
              <p>The current filter settings don't show any connected concepts.</p>
            </div>
          )}
        </div>

        {/* Legend */}
        {treeData.length > 0 && (
          <div className="mt-8 bg-gray-50 rounded-lg p-4">
            <h3 className="text-sm font-medium text-gray-900 mb-3">Knowledge Levels</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {['foundation', 'intermediate', 'advanced', 'expert'].map(level => (
                <div key={level} className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded border ${getLevelBadgeColor(level)}`} />
                  <span className="text-xs capitalize text-gray-700">{level}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
});

export default TreeView;