import React, { useState, useEffect } from 'react';
import { AlertTriangle, CheckCircle, Info, XCircle, RefreshCw, ChevronDown, ChevronRight } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { validateCurriculum, ValidationIssue } from '@/utils/validators';

const ValidationPanel: React.FC = () => {
  const { graphData, semesterData, selectNode, highlightPath } = useStore();
  const [isOpen, setIsOpen] = useState(false);
  const [validationResult, setValidationResult] = useState<ReturnType<typeof validateCurriculum> | null>(null);
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());

  // Run validation when data changes
  useEffect(() => {
    if (graphData.nodes.length > 0) {
      const result = validateCurriculum(graphData, semesterData);
      setValidationResult(result);
    }
  }, [graphData, semesterData]);

  const handleRefresh = () => {
    const result = validateCurriculum(graphData, semesterData);
    setValidationResult(result);
  };

  const handleIssueClick = (issue: ValidationIssue) => {
    if (issue.nodes && issue.nodes.length > 0) {
      const node = graphData.nodes.find(n => n.id === issue.nodes![0]);
      if (node) {
        selectNode(node);
        highlightPath(node.id);
      }
    }
  };

  const toggleCategory = (category: string) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(category)) {
      newExpanded.delete(category);
    } else {
      newExpanded.add(category);
    }
    setExpandedCategories(newExpanded);
  };

  if (!validationResult) {
    return null;
  }

  const getIconForType = (type: 'error' | 'warning' | 'info') => {
    switch (type) {
      case 'error':
        return <XCircle className="w-4 h-4 text-red-500" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      case 'info':
        return <Info className="w-4 h-4 text-blue-500" />;
    }
  };

  // Group issues by category
  const issuesByCategory = validationResult.issues.reduce((acc, issue) => {
    if (!acc[issue.category]) {
      acc[issue.category] = [];
    }
    acc[issue.category].push(issue);
    return acc;
  }, {} as Record<string, ValidationIssue[]>);

  const categoryNames: Record<string, string> = {
    circular: 'Circular Dependencies',
    orphan: 'Orphaned Nodes',
    hours: 'Hour Allocations',
    prerequisites: 'Prerequisite References',
    progression: 'Level Progression',
    data: 'Incomplete Data',
  };

  return (
    <div className={`fixed bottom-4 left-4 transition-all duration-300 ${isOpen ? 'w-96' : 'w-auto'}`}>
      {/* Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 px-4 py-2 rounded-lg shadow-lg font-medium transition-all ${
          validationResult.summary.errors > 0
            ? 'bg-red-500 hover:bg-red-600 text-white'
            : validationResult.summary.warnings > 0
            ? 'bg-yellow-500 hover:bg-yellow-600 text-white'
            : 'bg-green-500 hover:bg-green-600 text-white'
        }`}
      >
        {validationResult.summary.errors === 0 && validationResult.summary.warnings === 0 ? (
          <CheckCircle className="w-5 h-5" />
        ) : (
          <AlertTriangle className="w-5 h-5" />
        )}
        <span>
          {validationResult.summary.errors > 0
            ? `${validationResult.summary.errors} Error${validationResult.summary.errors > 1 ? 's' : ''}`
            : validationResult.summary.warnings > 0
            ? `${validationResult.summary.warnings} Warning${validationResult.summary.warnings > 1 ? 's' : ''}`
            : 'All Valid'}
        </span>
        {validationResult.summary.info > 0 && (
          <span className="text-xs opacity-80">+{validationResult.summary.info} info</span>
        )}
      </button>

      {/* Validation Panel */}
      {isOpen && (
        <div className="mt-2 bg-white rounded-lg shadow-2xl border border-gray-200 max-h-96 overflow-hidden flex flex-col">
          {/* Header */}
          <div className="p-3 border-b border-gray-200 flex justify-between items-center bg-gray-50">
            <h3 className="font-bold text-gray-900">Validation Results</h3>
            <button
              onClick={handleRefresh}
              className="p-1 hover:bg-gray-200 rounded transition-colors"
              title="Refresh"
            >
              <RefreshCw className="w-4 h-4 text-gray-600" />
            </button>
          </div>

          {/* Summary */}
          <div className="p-3 border-b border-gray-200 bg-gray-50">
            <div className="flex gap-4 text-sm">
              <div className="flex items-center gap-1">
                <XCircle className="w-4 h-4 text-red-500" />
                <span className="font-medium">{validationResult.summary.errors}</span>
                <span className="text-gray-600">errors</span>
              </div>
              <div className="flex items-center gap-1">
                <AlertTriangle className="w-4 h-4 text-yellow-500" />
                <span className="font-medium">{validationResult.summary.warnings}</span>
                <span className="text-gray-600">warnings</span>
              </div>
              <div className="flex items-center gap-1">
                <Info className="w-4 h-4 text-blue-500" />
                <span className="font-medium">{validationResult.summary.info}</span>
                <span className="text-gray-600">info</span>
              </div>
            </div>
          </div>

          {/* Issues List */}
          <div className="overflow-y-auto flex-1">
            {validationResult.issues.length === 0 ? (
              <div className="p-4 text-center text-gray-500">
                <CheckCircle className="w-12 h-12 mx-auto mb-2 text-green-500" />
                <p className="font-medium">No issues found!</p>
                <p className="text-sm">Your curriculum looks great.</p>
              </div>
            ) : (
              <div className="p-2 space-y-2">
                {Object.entries(issuesByCategory).map(([category, issues]) => (
                  <div key={category} className="border border-gray-200 rounded-lg overflow-hidden">
                    {/* Category Header */}
                    <button
                      onClick={() => toggleCategory(category)}
                      className="w-full px-3 py-2 bg-gray-50 hover:bg-gray-100 transition-colors flex items-center justify-between text-left"
                    >
                      <div className="flex items-center gap-2">
                        {expandedCategories.has(category) ? (
                          <ChevronDown className="w-4 h-4" />
                        ) : (
                          <ChevronRight className="w-4 h-4" />
                        )}
                        <span className="font-medium text-sm">{categoryNames[category]}</span>
                        <span className="text-xs text-gray-500">({issues.length})</span>
                      </div>
                      <div className="flex gap-1">
                        {issues.some(i => i.type === 'error') && (
                          <XCircle className="w-3 h-3 text-red-500" />
                        )}
                        {issues.some(i => i.type === 'warning') && (
                          <AlertTriangle className="w-3 h-3 text-yellow-500" />
                        )}
                        {issues.some(i => i.type === 'info') && (
                          <Info className="w-3 h-3 text-blue-500" />
                        )}
                      </div>
                    </button>

                    {/* Category Issues */}
                    {expandedCategories.has(category) && (
                      <div className="divide-y divide-gray-100">
                        {issues.map((issue) => (
                          <div
                            key={issue.id}
                            onClick={() => handleIssueClick(issue)}
                            className={`p-2 cursor-pointer hover:bg-gray-50 transition-colors border-l-2 ${
                              issue.type === 'error'
                                ? 'border-red-500'
                                : issue.type === 'warning'
                                ? 'border-yellow-500'
                                : 'border-blue-500'
                            }`}
                          >
                            <div className="flex gap-2">
                              {getIconForType(issue.type)}
                              <div className="flex-1">
                                <p className="text-xs text-gray-700">{issue.message}</p>
                                {issue.nodes && issue.nodes.length > 0 && (
                                  <p className="text-xs text-gray-500 mt-1">
                                    Click to view {issue.nodes.length} affected node{issue.nodes.length > 1 ? 's' : ''}
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ValidationPanel;
