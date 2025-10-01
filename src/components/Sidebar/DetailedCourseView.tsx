import React, { useState, useEffect } from 'react';
import { X, Clock, BookOpen, Target, CheckCircle, Play, Users, FileText } from 'lucide-react';
import { DetailedCourse, CourseStep } from '@/data/types';
import { loadDetailedCourse } from '@/data/parser';

interface DetailedCourseViewProps {
  nodeId: string;
  nodeName: string;
  onClose: () => void;
}

const DetailedCourseView: React.FC<DetailedCourseViewProps> = ({ nodeId, nodeName, onClose }) => {
  const [courseData, setCourseData] = useState<DetailedCourse | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeStep, setActiveStep] = useState<number>(1);

  useEffect(() => {
    const loadCourse = async () => {
      setLoading(true);
      try {
        // Try to load by nodeId first, then by nodeName
        let data = await loadDetailedCourse(nodeId);
        if (!data && nodeName) {
          console.log(`Trying to load course by name: ${nodeName}`);
          data = await loadDetailedCourse(nodeName);
        }
        setCourseData(data);
      } catch (error) {
        console.error('Error loading course details:', error);
      } finally {
        setLoading(false);
      }
    };

    loadCourse();
  }, [nodeId, nodeName]);

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-8">
          <div className="flex items-center space-x-3">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500"></div>
            <span>Loading course details...</span>
          </div>
        </div>
      </div>
    );
  }

  if (!courseData) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-8 max-w-md">
          <div className="text-center">
            <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Course Details Not Available</h3>
            <p className="text-gray-600 mb-4">
              Detailed course information for "{nodeName}" is not yet available.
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

  const StepCard: React.FC<{ step: CourseStep; isActive: boolean; onClick: () => void }> = ({ step, isActive, onClick }) => (
    <div
      className={`p-4 border rounded-lg cursor-pointer transition-all ${
        isActive ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
      }`}
      onClick={onClick}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center space-x-2">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
            isActive ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-600'
          }`}>
            {step.stepNumber}
          </div>
          <h4 className="font-semibold text-gray-800">{step.title}</h4>
        </div>
        <div className="flex items-center space-x-1 text-sm text-gray-500">
          <Clock className="w-4 h-4" />
          <span>{step.duration}h</span>
        </div>
      </div>
      <p className="text-sm text-gray-600">{step.summary}</p>
    </div>
  );

  const activeStepData = courseData.steps.find(step => step.stepNumber === activeStep) || courseData.steps[0];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6">
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <h1 className="text-2xl font-bold mb-2">{courseData.courseName}</h1>
              <p className="text-blue-100 mb-4">{courseData.overview}</p>
              <div className="flex items-center space-x-4 text-sm">
                <div className="flex items-center space-x-1">
                  <Clock className="w-4 h-4" />
                  <span>{courseData.totalDuration} hours total</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Play className="w-4 h-4" />
                  <span>{courseData.steps.length} steps</span>
                </div>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="flex h-[calc(90vh-200px)]">
          {/* Left Sidebar - Course Steps */}
          <div className="w-1/3 p-6 border-r border-gray-200 overflow-y-auto">
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center">
              <Target className="w-5 h-5 mr-2" />
              Learning Objectives
            </h3>
            <ul className="space-y-2 mb-6">
              {courseData.learningObjectives.map((objective, index) => (
                <li key={index} className="flex items-start space-x-2 text-sm">
                  <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">{objective}</span>
                </li>
              ))}
            </ul>

            <h3 className="font-semibold text-gray-800 mb-4">Course Steps</h3>
            <div className="space-y-3">
              {courseData.steps.map((step) => (
                <StepCard
                  key={step.stepNumber}
                  step={step}
                  isActive={activeStep === step.stepNumber}
                  onClick={() => setActiveStep(step.stepNumber)}
                />
              ))}
            </div>
          </div>

          {/* Main Content - Active Step Details */}
          <div className="flex-1 p-6 overflow-y-auto">
            <div className="mb-6">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-10 h-10 bg-blue-500 text-white rounded-full flex items-center justify-center font-bold">
                  {activeStepData.stepNumber}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-800">{activeStepData.title}</h2>
                  <div className="flex items-center space-x-1 text-gray-500">
                    <Clock className="w-4 h-4" />
                    <span>{activeStepData.duration} hour{activeStepData.duration > 1 ? 's' : ''}</span>
                  </div>
                </div>
              </div>
              <p className="text-gray-700 text-lg leading-relaxed">{activeStepData.summary}</p>
            </div>

            {/* Knowledge Acquired */}
            <div className="mb-6">
              <h3 className="font-semibold text-gray-800 mb-3 flex items-center">
                <BookOpen className="w-5 h-5 mr-2" />
                Knowledge Acquired
              </h3>
              <div className="grid gap-2">
                {activeStepData.knowledgeAcquired.map((knowledge, index) => (
                  <div key={index} className="flex items-start space-x-2 p-3 bg-green-50 rounded-lg">
                    <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">{knowledge}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Practical Exercises */}
            {activeStepData.practicalExercises && activeStepData.practicalExercises.length > 0 && (
              <div className="mb-6">
                <h3 className="font-semibold text-gray-800 mb-3 flex items-center">
                  <Users className="w-5 h-5 mr-2" />
                  Practical Exercises
                </h3>
                <div className="space-y-2">
                  {activeStepData.practicalExercises.map((exercise, index) => (
                    <div key={index} className="flex items-start space-x-2 p-3 bg-blue-50 rounded-lg">
                      <Play className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-700">{exercise}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Assessment & Resources (shown on last step) */}
            {activeStep === courseData.steps.length && (
              <div className="space-y-6">
                {courseData.assessmentMethod && (
                  <div>
                    <h3 className="font-semibold text-gray-800 mb-3 flex items-center">
                      <FileText className="w-5 h-5 mr-2" />
                      Assessment Method
                    </h3>
                    <div className="p-4 bg-yellow-50 border-l-4 border-yellow-400 rounded-lg">
                      <p className="text-gray-700">{courseData.assessmentMethod}</p>
                    </div>
                  </div>
                )}

                {courseData.resources && courseData.resources.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-gray-800 mb-3">Resources</h3>
                    <ul className="space-y-2">
                      {courseData.resources.map((resource, index) => (
                        <li key={index} className="flex items-center space-x-2 text-gray-700">
                          <BookOpen className="w-4 h-4 text-gray-400" />
                          <span>{resource}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-200 bg-gray-50">
          <div className="flex justify-between items-center">
            <div className="text-sm text-gray-600">
              Step {activeStep} of {courseData.steps.length}
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => setActiveStep(Math.max(1, activeStep - 1))}
                disabled={activeStep === 1}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  activeStep === 1
                    ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                    : 'bg-gray-300 text-gray-700 hover:bg-gray-400'
                }`}
              >
                Previous
              </button>
              <button
                onClick={() => setActiveStep(Math.min(courseData.steps.length, activeStep + 1))}
                disabled={activeStep === courseData.steps.length}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  activeStep === courseData.steps.length
                    ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                    : 'bg-blue-500 text-white hover:bg-blue-600'
                }`}
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DetailedCourseView;