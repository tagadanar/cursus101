import React, { useState, useEffect } from 'react';
import { X, Clock, BookOpen, Target, CheckCircle, ChevronRight, ChevronDown, Edit3, Lock, Trash2, Plus, PlusCircle } from 'lucide-react';
import { CompleteModule, ModuleCourse } from '@/data/types';
import { loadCompleteModule } from '@/data/parser';
import { useStore } from '@/store/useStore';

interface CompleteModuleViewProps {
  nodeId: string;
  nodeName: string;
  onClose: () => void;
}

const CompleteModuleView: React.FC<CompleteModuleViewProps> = ({ nodeId, nodeName, onClose }) => {
  const [moduleData, setModuleData] = useState<CompleteModule | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [expandedCourses, setExpandedCourses] = useState<Set<string>>(new Set());
  const [editMode, setEditMode] = useState(false);

  // Editing states
  const [editingModuleName, setEditingModuleName] = useState(false);
  const [editingOverview, setEditingOverview] = useState(false);
  const [editingStep, setEditingStep] = useState<{courseId: string, stepNumber: number} | null>(null);

  const {
    getCompleteModule,
    setCompleteModule,
    updateCompleteModuleInfo,
    addCourse,
    updateCourse,
    deleteCourse,
    addCourseStep,
    updateCourseStep,
    deleteCourseStep,
  } = useStore();

  useEffect(() => {
    const loadModule = async () => {
      setLoading(true);
      try {
        // Try to load edited version from store first
        let data = getCompleteModule(nodeId);

        // If not in store, try loading from JSON files
        if (!data) {
          let loadedData = await loadCompleteModule(nodeId);
          if (!loadedData && nodeName) {
            console.log(`Trying to load module by name: ${nodeName}`);
            loadedData = await loadCompleteModule(nodeName);
          }

          // Save to store if loaded from file
          if (loadedData) {
            setCompleteModule(nodeId, loadedData);
            data = loadedData;
          }
        }

        setModuleData(data || undefined);
      } catch (error) {
        console.error('Error loading module details:', error);
      } finally {
        setLoading(false);
      }
    };

    loadModule();
  }, [nodeId, nodeName, getCompleteModule, setCompleteModule]);

  const toggleCourseExpansion = (courseId: string) => {
    const newExpanded = new Set(expandedCourses);
    if (newExpanded.has(courseId)) {
      newExpanded.delete(courseId);
    } else {
      newExpanded.add(courseId);
    }
    setExpandedCourses(newExpanded);
  };

  // Sync local state with store changes
  useEffect(() => {
    if (!moduleData) return;
    const storeData = getCompleteModule(nodeId);
    if (storeData && JSON.stringify(storeData) !== JSON.stringify(moduleData)) {
      setModuleData(storeData);
    }
  }, [nodeId, getCompleteModule]);

  // Editing handlers
  const handleUpdateModuleName = (newName: string) => {
    if (!moduleData || !newName.trim()) return;
    updateCompleteModuleInfo(nodeId, { moduleName: newName });
    setEditingModuleName(false);
  };

  const handleUpdateOverview = (newOverview: string) => {
    if (!moduleData || !newOverview.trim()) return;
    updateCompleteModuleInfo(nodeId, { overview: newOverview });
    setEditingOverview(false);
  };

  const handleAddCourse = () => {
    if (!moduleData) return;
    addCourse(nodeId, {
      title: 'New Course',
      description: 'Add course description...',
      duration: 3,
      steps: [],
    });
  };

  const handleDeleteCourse = (courseId: string) => {
    if (!confirm('Delete this course?')) return;
    deleteCourse(nodeId, courseId);
  };

  const handleUpdateCourseTitle = (courseId: string, newTitle: string) => {
    if (!newTitle.trim()) return;
    updateCourse(nodeId, courseId, { title: newTitle });
  };

  const handleUpdateCourseDescription = (courseId: string, newDescription: string) => {
    if (!newDescription.trim()) return;
    updateCourse(nodeId, courseId, { description: newDescription });
  };

  const handleAddStep = (courseId: string) => {
    if (!moduleData) return;
    addCourseStep(nodeId, courseId, {
      title: 'New Step',
      duration: 1,
      summary: 'Add step summary...',
      knowledgeAcquired: ['New knowledge item'],
      practicalExercises: [],
    });
  };

  const handleDeleteStep = (courseId: string, stepNumber: number) => {
    if (!confirm('Delete this step?')) return;
    deleteCourseStep(nodeId, courseId, stepNumber);
  };

  const handleUpdateStepTitle = (courseId: string, stepNumber: number, newTitle: string) => {
    if (!newTitle.trim()) return;
    updateCourseStep(nodeId, courseId, stepNumber, { title: newTitle });
  };


  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-8">
          <div className="flex items-center space-x-3">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500"></div>
            <span>Loading module details...</span>
          </div>
        </div>
      </div>
    );
  }

  if (!moduleData) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-8 max-w-md">
          <div className="text-center">
            <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Complete Module Not Available</h3>
            <p className="text-gray-600 mb-4">
              Complete breakdown for "{nodeName}" is not yet available.
            </p>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  }

  const CourseCard: React.FC<{ course: ModuleCourse }> = ({ course }) => {
    const isExpanded = expandedCourses.has(course.courseId);
    const [editingTitle, setEditingTitle] = useState(false);
    const [editingDescription, setEditingDescription] = useState(false);

    return (
      <div className="border border-gray-200 rounded-lg mb-3">
        <div className="p-4 flex items-center justify-between">
          <div
            className="flex items-center space-x-3 flex-1 cursor-pointer hover:bg-gray-50"
            onClick={() => !editingTitle && !editingDescription && toggleCourseExpansion(course.courseId)}
          >
            <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-bold">
              {course.courseNumber}
            </div>
            <div className="flex-1">
              {editMode && editingTitle ? (
                <input
                  type="text"
                  defaultValue={course.title}
                  onBlur={(e) => {
                    handleUpdateCourseTitle(course.courseId, e.target.value);
                    setEditingTitle(false);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleUpdateCourseTitle(course.courseId, e.currentTarget.value);
                      setEditingTitle(false);
                    }
                  }}
                  onClick={(e) => e.stopPropagation()}
                  className="font-semibold text-gray-800 border border-blue-300 px-2 py-1 rounded w-full"
                  autoFocus
                />
              ) : (
                <h4
                  className={`font-semibold text-gray-800 ${editMode ? 'cursor-pointer hover:bg-yellow-50 px-1' : ''}`}
                  onClick={(e) => {
                    if (editMode) {
                      e.stopPropagation();
                      setEditingTitle(true);
                    }
                  }}
                >
                  {course.title}
                </h4>
              )}

              {editMode && editingDescription ? (
                <textarea
                  defaultValue={course.description}
                  onBlur={(e) => {
                    handleUpdateCourseDescription(course.courseId, e.target.value);
                    setEditingDescription(false);
                  }}
                  onClick={(e) => e.stopPropagation()}
                  className="text-sm text-gray-600 border border-blue-300 px-2 py-1 rounded w-full mt-1"
                  rows={2}
                  autoFocus
                />
              ) : (
                <p
                  className={`text-sm text-gray-600 ${editMode ? 'cursor-pointer hover:bg-yellow-50 px-1' : ''}`}
                  onClick={(e) => {
                    if (editMode) {
                      e.stopPropagation();
                      setEditingDescription(true);
                    }
                  }}
                >
                  {course.description}
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center space-x-2">
            {editMode && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleDeleteCourse(course.courseId);
                }}
                className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors"
                title="Delete course"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <span className="text-sm text-gray-500 flex items-center">
              <Clock className="w-4 h-4 mr-1" />
              {course.duration}h
            </span>
            {isExpanded ? <ChevronDown className="w-5 h-5 text-gray-400" /> : <ChevronRight className="w-5 h-5 text-gray-400" />}
          </div>
        </div>

        {isExpanded && (
          <div className="border-t border-gray-200 p-4 bg-gray-50">
            <div className="flex justify-between items-center mb-3">
              <h5 className="font-medium text-gray-800">Course Steps:</h5>
              {editMode && (
                <button
                  onClick={() => handleAddStep(course.courseId)}
                  className="flex items-center gap-1 text-sm px-2 py-1 bg-green-500 text-white rounded hover:bg-green-600"
                >
                  <Plus className="w-4 h-4" />
                  Add Step
                </button>
              )}
            </div>
            <div className="space-y-3">
              {course.steps.map((step, stepIndex) => {
                const isEditingStep = editingStep?.courseId === course.courseId && editingStep?.stepNumber === step.stepNumber;

                return (
                  <div key={stepIndex} className="flex items-start space-x-3 p-3 bg-white rounded-lg border">
                    <div className="w-6 h-6 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                      {step.stepNumber}
                    </div>
                    <div className="flex-1">
                      {editMode && isEditingStep ? (
                        <input
                          type="text"
                          defaultValue={step.title}
                          onBlur={(e) => {
                            handleUpdateStepTitle(course.courseId, step.stepNumber, e.target.value);
                            setEditingStep(null);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              handleUpdateStepTitle(course.courseId, step.stepNumber, e.currentTarget.value);
                              setEditingStep(null);
                            }
                          }}
                          className="font-medium text-gray-800 mb-1 border border-blue-300 px-2 py-1 rounded w-full"
                          autoFocus
                        />
                      ) : (
                        <h6
                          className={`font-medium text-gray-800 mb-1 ${editMode ? 'cursor-pointer hover:bg-yellow-50 px-1' : ''}`}
                          onClick={() => editMode && setEditingStep({ courseId: course.courseId, stepNumber: step.stepNumber })}
                        >
                          {step.title}
                        </h6>
                      )}

                      <p className="text-sm text-gray-600 mb-2">{step.summary}</p>
                      <div className="text-xs text-gray-500 mb-2">
                        <Clock className="w-3 h-3 inline mr-1" />
                        {step.duration} hour
                      </div>
                      <div className="space-y-1">
                        <div className="text-xs font-medium text-gray-700">Knowledge Acquired:</div>
                        {step.knowledgeAcquired.slice(0, 3).map((knowledge, kIndex) => (
                          <div key={kIndex} className="text-xs text-gray-600 flex items-start">
                            <CheckCircle className="w-3 h-3 text-green-500 mr-1 mt-0.5 flex-shrink-0" />
                            <span>{knowledge}</span>
                          </div>
                        ))}
                        {step.knowledgeAcquired.length > 3 && (
                          <div className="text-xs text-gray-500">... and {step.knowledgeAcquired.length - 3} more</div>
                        )}
                      </div>
                    </div>
                    {editMode && (
                      <button
                        onClick={() => handleDeleteStep(course.courseId, step.stepNumber)}
                        className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors"
                        title="Delete step"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-6">
          <div className="flex justify-between items-start">
            <div className="flex-1">
              {editMode && editingModuleName ? (
                <input
                  type="text"
                  defaultValue={moduleData.moduleName}
                  onBlur={(e) => handleUpdateModuleName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleUpdateModuleName(e.currentTarget.value)}
                  className="text-2xl font-bold mb-2 bg-white/20 text-white px-3 py-1 rounded border-2 border-white/40 w-full"
                  autoFocus
                />
              ) : (
                <h1
                  className={`text-2xl font-bold mb-2 ${editMode ? 'cursor-pointer hover:bg-white/10 px-2 py-1 rounded' : ''}`}
                  onClick={() => editMode && setEditingModuleName(true)}
                >
                  {moduleData.moduleName}
                  {editMode && <Edit3 className="w-5 h-5 inline ml-2" />}
                </h1>
              )}

              {editMode && editingOverview ? (
                <textarea
                  defaultValue={moduleData.overview}
                  onBlur={(e) => handleUpdateOverview(e.target.value)}
                  className="text-indigo-100 mb-4 bg-white/20 text-white px-3 py-2 rounded border-2 border-white/40 w-full"
                  rows={2}
                  autoFocus
                />
              ) : (
                <p
                  className={`text-indigo-100 mb-4 ${editMode ? 'cursor-pointer hover:bg-white/10 px-2 py-1 rounded' : ''}`}
                  onClick={() => editMode && setEditingOverview(true)}
                >
                  {moduleData.overview}
                  {editMode && <Edit3 className="w-4 h-4 inline ml-2" />}
                </p>
              )}

              <div className="flex items-center space-x-4 text-sm">
                <div className="flex items-center space-x-1">
                  <Clock className="w-4 h-4" />
                  <span>{moduleData.totalHours} hours total</span>
                </div>
                <div className="flex items-center space-x-1">
                  <BookOpen className="w-4 h-4" />
                  <span>{moduleData.courses.length} courses</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Target className="w-4 h-4" />
                  <span>{Math.round(moduleData.totalHours / 3)} × 3h sessions</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setEditMode(!editMode)}
                className={`p-2 rounded-lg transition-colors ${
                  editMode ? 'bg-orange-500 hover:bg-orange-600' : 'bg-white/20 hover:bg-white/30'
                }`}
                title={editMode ? 'Lock editing' : 'Enable editing'}
              >
                {editMode ? <Lock className="w-5 h-5" /> : <Edit3 className="w-5 h-5" />}
              </button>
              <button
                onClick={onClose}
                className="p-2 hover:bg-white/20 rounded-lg transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 max-h-[calc(90vh-200px)] overflow-y-auto">
          <div className="mb-6">
            <div className="flex justify-between items-start mb-4">
              <div className="flex-1">
                <h2 className="text-xl font-semibold text-gray-800 mb-2">Course Progression</h2>
                <p className="text-gray-600">
                  This module consists of {moduleData.courses.length} progressive 3-hour courses.
                  Each course builds on the previous ones, taking you from beginner to proficient.
                </p>
              </div>
              {editMode && (
                <button
                  onClick={handleAddCourse}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                >
                  <PlusCircle className="w-5 h-5" />
                  Add Course
                </button>
              )}
            </div>
          </div>

          <div className="space-y-1">
            {moduleData.courses.map((course) => (
              <CourseCard key={course.courseId} course={course} />
            ))}
          </div>

          {moduleData.additionalCourses && (
            <div className="mt-6 p-4 bg-yellow-50 border-l-4 border-yellow-400 rounded-lg">
              <h3 className="font-medium text-yellow-800 mb-2">Additional Courses</h3>
              <p className="text-yellow-700 text-sm">{moduleData.additionalCourses}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 p-4 bg-gray-50">
          <div className="flex justify-between items-center text-sm text-gray-600">
            <span>📚 Complete learning path from basics to advanced topics</span>
            <span>⏱️ {moduleData.courses.length} × 3 hours = {moduleData.courses.length * 3}h shown</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompleteModuleView;