export interface KnowledgeNode {
  id: string;
  name: string;
  category: string;
  year: number;
  semester?: number;
  hours?: number;
  prerequisites: string[];
  description: string;
  projects?: string[];
  level: 'foundation' | 'intermediate' | 'advanced' | 'expert';
  x?: number;
  y?: number;
  fx?: number | null;
  fy?: number | null;
}

export interface Module {
  id: string;
  semester: number;
  name: string;
  hours: number;
  theme: string;
  description: string;
  project: string;
  trailer?: string;
  prerequisites: string[];
}

export interface Edge {
  source: string | KnowledgeNode;
  target: string | KnowledgeNode;
  type: 'prerequisite' | 'builds-upon' | 'related';
  weight: number;
}

export interface GraphData {
  nodes: KnowledgeNode[];
  edges: Edge[];
}

export interface SemesterData {
  semester: number;
  title: string;
  totalHours: number;
  theme: string;
  capstoneProject: string;
  modules: Module[];
}

export interface CourseStep {
  stepNumber: number;
  title: string;
  duration: number; // in hours (typically 1 hour per step)
  summary: string;
  knowledgeAcquired: string[];
  practicalExercises?: string[];
}

export interface DetailedCourse {
  nodeId: string;
  courseName: string;
  totalDuration: number; // 3 hours total
  overview: string;
  learningObjectives: string[];
  steps: CourseStep[];
  prerequisites: string[];
  assessmentMethod?: string;
  resources?: string[];
}

// New structure for modules with multiple 3-hour courses
export interface ModuleCourse {
  courseId: string;
  courseNumber: number;
  title: string;
  duration: number; // Always 3 hours
  description: string;
  steps: CourseStep[];
}

export interface CompleteModule {
  moduleId: string;
  moduleName: string;
  totalHours: number; // e.g., 160h for Programming in C
  overview: string;
  courses: ModuleCourse[];
  additionalCourses?: string; // Note about remaining courses
}

export type ViewMode = 'graph' | 'timeline' | 'tree';

export interface FilterState {
  semesters: number[];
  categories: string[];
  levels: ('foundation' | 'intermediate' | 'advanced' | 'expert')[];
  searchQuery: string;
  minHours?: number;
  maxHours?: number;
}

export interface AppState {
  viewMode: ViewMode;
  selectedNode: KnowledgeNode | null;
  highlightedPath: string[];
  filters: FilterState;
  graphData: GraphData;
  semesterData: SemesterData[];
  isLoading: boolean;
  error: string | null;
}