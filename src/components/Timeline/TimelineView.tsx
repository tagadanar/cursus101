import React, { useMemo, memo } from 'react';
import { useStore } from '@/store/useStore';
import { KnowledgeNode } from '@/data/types';
import { Clock, ArrowRight, Target } from 'lucide-react';

interface TimelineViewProps {
  nodes: KnowledgeNode[];
}

const TimelineView: React.FC<TimelineViewProps> = memo(({ nodes }) => {
  const { semesterData, selectNode } = useStore();

  // Group nodes by semester
  const nodesBySemester = useMemo(() => {
    const groups: { [key: number]: KnowledgeNode[] } = {};

    nodes.forEach(node => {
      if (node.semester) {
        if (!groups[node.semester]) {
          groups[node.semester] = [];
        }
        groups[node.semester].push(node);
      }
    });

    return groups;
  }, [nodes]);

  const handleModuleClick = (node: KnowledgeNode) => {
    selectNode(node);
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'foundation':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'intermediate':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'advanced':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'expert':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div
      data-testid="timeline-view"
      className="timeline-view h-full p-6 overflow-y-auto"
      role="main"
      aria-label="Curriculum timeline view"
    >
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Curriculum Timeline</h1>
          <p className="text-gray-600">Progress through 4 semesters of intensive IT education</p>
        </div>

        <div className="relative">
          {/* Timeline progress line */}
          <div className="timeline-flow absolute left-1/2 transform -translate-x-1/2 w-1 bg-gradient-to-b from-blue-500 via-purple-500 to-green-500 h-full hidden lg:block"></div>

          {semesterData.map((semester, index) => {
            const semesterNodes = nodesBySemester[semester.semester] || [];
            const totalModuleHours = semesterNodes.reduce((sum, node) => sum + (node.hours || 0), 0);

            return (
              <div key={semester.semester} className="relative mb-12">
                {/* Semester Header */}
                <div className="text-center mb-8">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-white border-4 border-blue-500 rounded-full text-blue-600 font-bold text-lg mb-4 relative z-10">
                    S{semester.semester}
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">
                    Semester {semester.semester}
                  </h2>
                  <h3 className="text-xl text-gray-700 mb-2">{semester.title}</h3>
                  <p className="text-gray-600 mb-4">{semester.theme}</p>
                  <div className="flex justify-center items-center gap-4 text-sm text-gray-500">
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {semester.totalHours}h total
                    </span>
                    {totalModuleHours > 0 && (
                      <span>• {totalModuleHours}h modules</span>
                    )}
                  </div>
                </div>

                {/* Module Cards */}
                {semesterNodes.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                    {semesterNodes.map((node) => (
                      <div
                        key={node.id}
                        data-testid="module-card"
                        className="module-card timeline-module bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow cursor-pointer border border-gray-200 p-4"
                        onClick={() => handleModuleClick(node)}
                        role="button"
                        tabIndex={0}
                        aria-label={`Module: ${node.name}. ${node.description}`}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleModuleClick(node);
                          }
                        }}
                      >
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-semibold text-gray-900 text-sm">{node.name}</h4>
                          {node.hours && (
                            <span className="text-xs text-gray-500 ml-2">{node.hours}h</span>
                          )}
                        </div>

                        <p className="text-gray-600 text-xs mb-3 line-clamp-2">{node.description}</p>

                        <div className="flex justify-between items-center">
                          <span
                            className={`text-xs px-2 py-1 rounded-full border ${getLevelColor(node.level)}`}
                          >
                            {node.level}
                          </span>
                          <span className="text-xs text-gray-500">{node.category}</span>
                        </div>

                        {node.prerequisites.length > 0 && (
                          <div className="mt-2 pt-2 border-t border-gray-100">
                            <div className="text-xs text-gray-500">
                              Prerequisites: {node.prerequisites.length}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Capstone Project */}
                <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg p-6 mb-6">
                  <div className="flex items-center gap-2 mb-2">
                    <Target className="w-5 h-5 text-purple-600" />
                    <h4 className="font-semibold text-gray-900">Capstone</h4>
                  </div>
                  <p className="text-gray-700">{semester.capstoneProject}</p>
                  <div className="text-sm text-gray-600 mt-2">
                    Final Integration Project
                  </div>
                </div>

                {/* Progress Arrow */}
                {index < semesterData.length - 1 && (
                  <div className="flex justify-center">
                    <div className="timeline-arrow semester-connector flex items-center text-gray-400">
                      <ArrowRight className="w-6 h-6" />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Summary */}
        <div className="mt-12 bg-gray-50 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Program Summary</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{semesterData.length}</div>
              <div className="text-sm text-gray-600">Semesters</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {semesterData.reduce((sum, s) => sum + s.totalHours, 0)}h
              </div>
              <div className="text-sm text-gray-600">Total Hours</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{nodes.length}</div>
              <div className="text-sm text-gray-600">Modules</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">{semesterData.length}</div>
              <div className="text-sm text-gray-600">Capstone Projects</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

export default TimelineView;