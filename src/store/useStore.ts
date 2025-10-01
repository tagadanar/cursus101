import { create } from 'zustand';
import {
  AppState,
  ViewMode,
  KnowledgeNode,
  FilterState,
  GraphData,
  SemesterData,
  Edge,
  Module,
  CompleteModule,
  ModuleCourse,
  CourseStep,
} from '@/data/types';

interface Store extends AppState {
  // View Actions
  setViewMode: (mode: ViewMode) => void;
  selectNode: (node: KnowledgeNode | null) => void;
  highlightPath: (nodeId: string) => void;
  clearHighlight: () => void;
  updateFilters: (filters: Partial<FilterState>) => void;
  setGraphData: (data: GraphData) => void;
  setSemesterData: (data: SemesterData[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  resetFilters: () => void;

  // Save Status
  lastSaved: Date | null;
  setLastSaved: (date: Date) => void;

  // Edit Mode
  editMode: boolean;
  setEditMode: (mode: boolean) => void;
  selectedEdge: Edge | null;
  selectEdge: (edge: Edge | null) => void;
  semesterEditorOpen: boolean;
  setSemesterEditorOpen: (open: boolean) => void;
  categoryManagerOpen: boolean;
  setCategoryManagerOpen: (open: boolean) => void;

  // Edge Creation Mode
  edgeCreationMode: boolean;
  edgeCreationSource: string | null;
  edgeCreationType: 'prerequisite' | 'builds-upon' | 'related';
  setEdgeCreationMode: (mode: boolean) => void;
  setEdgeCreationSource: (nodeId: string | null) => void;
  setEdgeCreationType: (type: 'prerequisite' | 'builds-upon' | 'related') => void;
  completeEdgeCreation: (targetId: string) => void;
  cancelEdgeCreation: () => void;

  // Node CRUD
  addNode: (node: Omit<KnowledgeNode, 'id'>) => string;
  updateNode: (id: string, updates: Partial<KnowledgeNode>) => void;
  deleteNode: (id: string) => void;
  duplicateNode: (id: string) => void;

  // Edge CRUD
  addEdge: (edge: Omit<Edge, 'source' | 'target'> & { source: string; target: string }) => void;
  updateEdge: (sourceId: string, targetId: string, updates: Partial<Edge>) => void;
  deleteEdge: (sourceId: string, targetId: string) => void;

  // Semester/Module CRUD
  updateSemester: (semesterNum: number, updates: Partial<SemesterData>) => void;
  addModule: (semesterNum: number, module: Omit<Module, 'id' | 'semester'>) => void;
  updateModule: (moduleId: string, updates: Partial<Module>) => void;
  deleteModule: (moduleId: string) => void;

  // Complete Module Management
  completeModules: Map<string, CompleteModule>;
  getCompleteModule: (moduleId: string) => CompleteModule | undefined;
  setCompleteModule: (moduleId: string, data: CompleteModule) => void;
  updateCompleteModuleInfo: (moduleId: string, updates: Partial<Pick<CompleteModule, 'moduleName' | 'overview' | 'totalHours'>>) => void;
  addCourse: (moduleId: string, course: Omit<ModuleCourse, 'courseId' | 'courseNumber'>) => void;
  updateCourse: (moduleId: string, courseId: string, updates: Partial<ModuleCourse>) => void;
  deleteCourse: (moduleId: string, courseId: string) => void;
  addCourseStep: (moduleId: string, courseId: string, step: Omit<CourseStep, 'stepNumber'>) => void;
  updateCourseStep: (moduleId: string, courseId: string, stepNumber: number, updates: Partial<CourseStep>) => void;
  deleteCourseStep: (moduleId: string, courseId: string, stepNumber: number) => void;

  // Persistence
  saveToLocalStorage: () => void;
  loadFromLocalStorage: () => boolean;
  saveCompleteModulesToLocalStorage: () => void;
  loadCompleteModulesFromLocalStorage: () => boolean;
  exportData: () => string;
  importData: (jsonString: string) => void;
  clearAllData: () => void;

  // History (for undo/redo)
  history: AppState[];
  historyIndex: number;
  undo: () => void;
  redo: () => void;
  pushHistory: () => void;
}

const defaultFilters: FilterState = {
  semesters: [],
  categories: [],
  levels: [],
  searchQuery: '',
  minHours: undefined,
  maxHours: undefined,
};

const STORAGE_KEY = 'cursus101-data';
const COMPLETE_MODULES_KEY = 'cursus101-complete-modules';
const HISTORY_LIMIT = 50;

export const useStore = create<Store>((set, get) => ({
  // Initial state
  viewMode: 'graph',
  selectedNode: null,
  highlightedPath: [],
  filters: defaultFilters,
  graphData: { nodes: [], edges: [] },
  semesterData: [],
  isLoading: true,
  error: null,
  lastSaved: null,
  editMode: false,
  selectedEdge: null,
  semesterEditorOpen: false,
  categoryManagerOpen: false,
  history: [],
  historyIndex: -1,
  edgeCreationMode: false,
  edgeCreationSource: null,
  edgeCreationType: 'prerequisite',
  completeModules: new Map<string, CompleteModule>(),

  // View Actions
  setViewMode: (mode) => set({ viewMode: mode }),

  selectNode: (node) => set({ selectedNode: node }),

  highlightPath: (nodeId) => {
    const { graphData } = get();
    const path: string[] = [nodeId];

    // Find all prerequisites recursively
    const findPrerequisites = (id: string) => {
      const edges = graphData.edges.filter((edge) => {
        const targetId = typeof edge.target === 'string' ? edge.target : edge.target.id;
        return targetId === id && edge.type === 'prerequisite';
      });
      edges.forEach((edge) => {
        const sourceId = typeof edge.source === 'string' ? edge.source : edge.source.id;
        if (!path.includes(sourceId)) {
          path.push(sourceId);
          findPrerequisites(sourceId);
        }
      });
    };

    // Find all dependents
    const findDependents = (id: string) => {
      const edges = graphData.edges.filter((edge) => {
        const sourceId = typeof edge.source === 'string' ? edge.source : edge.source.id;
        return sourceId === id && edge.type === 'prerequisite';
      });
      edges.forEach((edge) => {
        const targetId = typeof edge.target === 'string' ? edge.target : edge.target.id;
        if (!path.includes(targetId)) {
          path.push(targetId);
          findDependents(targetId);
        }
      });
    };

    findPrerequisites(nodeId);
    findDependents(nodeId);

    set({ highlightedPath: path });
  },

  clearHighlight: () => set({ highlightedPath: [] }),

  updateFilters: (filters) =>
    set((state) => ({
      filters: { ...state.filters, ...filters },
    })),

  resetFilters: () => set({ filters: defaultFilters }),

  setGraphData: (data) => set({ graphData: data }),

  setSemesterData: (data) => set({ semesterData: data }),

  setLoading: (loading) => set({ isLoading: loading }),

  setError: (error) => set({ error }),

  // Save Status
  setLastSaved: (date) => set({ lastSaved: date }),

  // Edit Mode
  setEditMode: (mode) => set({ editMode: mode }),

  selectEdge: (edge) => set({ selectedEdge: edge }),

  setSemesterEditorOpen: (open) => set({ semesterEditorOpen: open }),

  setCategoryManagerOpen: (open) => set({ categoryManagerOpen: open }),

  // Edge Creation Mode
  setEdgeCreationMode: (mode) => {
    set({
      edgeCreationMode: mode,
      edgeCreationSource: null,
    });
  },

  setEdgeCreationSource: (nodeId) => {
    set({ edgeCreationSource: nodeId });
  },

  setEdgeCreationType: (type) => {
    set({ edgeCreationType: type });
  },

  completeEdgeCreation: (targetId) => {
    const { edgeCreationSource, edgeCreationType, graphData, addEdge } = get();

    if (!edgeCreationSource || edgeCreationSource === targetId) {
      // Can't create edge to same node or if no source
      get().cancelEdgeCreation();
      return;
    }

    // Check if edge already exists
    const edgeExists = graphData.edges.some(
      (e) => e.source === edgeCreationSource && e.target === targetId
    );

    if (edgeExists) {
      alert('An edge already exists between these nodes');
      get().cancelEdgeCreation();
      return;
    }

    // Check for circular dependency (only for prerequisite edges)
    if (edgeCreationType === 'prerequisite') {
      const wouldCreateCycle = (sourceId: string, targetId: string): boolean => {
        // BFS to check if path exists from target to source
        const visited = new Set<string>();
        const queue = [targetId];

        while (queue.length > 0) {
          const current = queue.shift()!;
          if (current === sourceId) return true;
          if (visited.has(current)) continue;
          visited.add(current);

          const outgoingEdges = graphData.edges.filter(
            (e) => e.source === current && e.type === 'prerequisite'
          );
          queue.push(...outgoingEdges.map((e) => typeof e.target === 'string' ? e.target : e.target.id));
        }

        return false;
      };

      if (wouldCreateCycle(edgeCreationSource, targetId)) {
        alert('Cannot create this prerequisite: it would create a circular dependency');
        get().cancelEdgeCreation();
        return;
      }
    }

    // Create the edge
    addEdge({
      source: edgeCreationSource,
      target: targetId,
      type: edgeCreationType,
      weight: 1,
    });

    // Reset edge creation mode
    set({
      edgeCreationMode: false,
      edgeCreationSource: null,
    });
  },

  cancelEdgeCreation: () => {
    set({
      edgeCreationMode: false,
      edgeCreationSource: null,
    });
  },

  // Node CRUD
  addNode: (node) => {
    const state = get();

    // Initialize history if empty
    if (state.history.length === 0) {
      get().pushHistory();
    }

    get().pushHistory();
    const newId = `node-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const newNode: KnowledgeNode = {
      id: newId,
      name: node.name || 'New Node',
      category: node.category || 'Uncategorized',
      year: node.year || 1,
      semester: node.semester,
      hours: node.hours,
      prerequisites: node.prerequisites || [],
      description: node.description || '',
      projects: node.projects,
      level: node.level || 'foundation',
      x: node.x,
      y: node.y,
    };

    set((state) => ({
      graphData: {
        ...state.graphData,
        nodes: [...state.graphData.nodes, newNode],
      },
    }));

    get().saveToLocalStorage();
    return newId;
  },

  updateNode: (id, updates) => {
    get().pushHistory();
    set((state) => ({
      graphData: {
        ...state.graphData,
        nodes: state.graphData.nodes.map((node) =>
          node.id === id ? { ...node, ...updates } : node
        ),
      },
      selectedNode:
        state.selectedNode?.id === id
          ? { ...state.selectedNode, ...updates }
          : state.selectedNode,
    }));
    get().saveToLocalStorage();
  },

  deleteNode: (id) => {
    get().pushHistory();
    set((state) => ({
      graphData: {
        nodes: state.graphData.nodes.filter((node) => node.id !== id),
        edges: state.graphData.edges.filter((edge) => {
          const sourceId = typeof edge.source === 'string' ? edge.source : edge.source.id;
          const targetId = typeof edge.target === 'string' ? edge.target : edge.target.id;
          return sourceId !== id && targetId !== id;
        }),
      },
      selectedNode: state.selectedNode?.id === id ? null : state.selectedNode,
      highlightedPath: state.highlightedPath.filter((nodeId) => nodeId !== id),
    }));
    get().saveToLocalStorage();
  },

  duplicateNode: (id) => {
    const { graphData, addNode } = get();
    const nodeToDuplicate = graphData.nodes.find((n) => n.id === id);
    if (nodeToDuplicate) {
      const { id: _, x, y, ...rest } = nodeToDuplicate;
      addNode({
        ...rest,
        name: `${rest.name} (Copy)`,
        x: (x || 0) + 50,
        y: (y || 0) + 50,
      });
    }
  },

  // Edge CRUD
  addEdge: (edge) => {
    get().pushHistory();
    set((state) => ({
      graphData: {
        ...state.graphData,
        edges: [...state.graphData.edges, edge],
      },
    }));
    get().saveToLocalStorage();
  },

  updateEdge: (sourceId, targetId, updates) => {
    get().pushHistory();
    set((state) => ({
      graphData: {
        ...state.graphData,
        edges: state.graphData.edges.map((edge) => {
          const edgeSourceId = typeof edge.source === 'string' ? edge.source : edge.source.id;
          const edgeTargetId = typeof edge.target === 'string' ? edge.target : edge.target.id;
          return edgeSourceId === sourceId && edgeTargetId === targetId
            ? { ...edge, ...updates }
            : edge;
        }),
      },
    }));
    get().saveToLocalStorage();
  },

  deleteEdge: (sourceId, targetId) => {
    get().pushHistory();
    set((state) => ({
      graphData: {
        ...state.graphData,
        edges: state.graphData.edges.filter((edge) => {
          const edgeSourceId = typeof edge.source === 'string' ? edge.source : edge.source.id;
          const edgeTargetId = typeof edge.target === 'string' ? edge.target : edge.target.id;
          return !(edgeSourceId === sourceId && edgeTargetId === targetId);
        }),
      },
      selectedEdge:
        state.selectedEdge?.source === sourceId &&
        state.selectedEdge?.target === targetId
          ? null
          : state.selectedEdge,
    }));
    get().saveToLocalStorage();
  },

  // Semester/Module CRUD
  updateSemester: (semesterNum, updates) => {
    get().pushHistory();
    set((state) => ({
      semesterData: state.semesterData.map((sem) =>
        sem.semester === semesterNum ? { ...sem, ...updates } : sem
      ),
    }));
    get().saveToLocalStorage();
  },

  addModule: (semesterNum, module) => {
    get().pushHistory();
    const newId = `s${semesterNum}-m${Date.now()}`;
    const newModule: Module = {
      ...module,
      id: newId,
      semester: semesterNum,
    };

    set((state) => ({
      semesterData: state.semesterData.map((sem) =>
        sem.semester === semesterNum
          ? { ...sem, modules: [...sem.modules, newModule] }
          : sem
      ),
    }));
    get().saveToLocalStorage();
  },

  updateModule: (moduleId, updates) => {
    get().pushHistory();
    set((state) => ({
      semesterData: state.semesterData.map((sem) => ({
        ...sem,
        modules: sem.modules.map((mod) =>
          mod.id === moduleId ? { ...mod, ...updates } : mod
        ),
      })),
    }));
    get().saveToLocalStorage();
  },

  deleteModule: (moduleId) => {
    get().pushHistory();
    set((state) => ({
      semesterData: state.semesterData.map((sem) => ({
        ...sem,
        modules: sem.modules.filter((mod) => mod.id !== moduleId),
      })),
    }));
    get().saveToLocalStorage();
  },

  // Complete Module Management
  getCompleteModule: (moduleId) => {
    return get().completeModules.get(moduleId);
  },

  setCompleteModule: (moduleId, data) => {
    set((state) => {
      const newModules = new Map(state.completeModules);
      newModules.set(moduleId, data);
      return { completeModules: newModules };
    });
    get().saveCompleteModulesToLocalStorage();
  },

  updateCompleteModuleInfo: (moduleId, updates) => {
    get().pushHistory();
    set((state) => {
      const module = state.completeModules.get(moduleId);
      if (!module) return state;

      const newModules = new Map(state.completeModules);
      newModules.set(moduleId, { ...module, ...updates });
      return { completeModules: newModules };
    });
    get().saveCompleteModulesToLocalStorage();
  },

  addCourse: (moduleId, course) => {
    get().pushHistory();
    set((state) => {
      const module = state.completeModules.get(moduleId);
      if (!module) return state;

      const courseNumber = module.courses.length + 1;
      const newCourse: ModuleCourse = {
        ...course,
        courseId: `${moduleId}-c${courseNumber}-${Date.now()}`,
        courseNumber,
      };

      const newModules = new Map(state.completeModules);
      newModules.set(moduleId, {
        ...module,
        courses: [...module.courses, newCourse],
      });
      return { completeModules: newModules };
    });
    get().saveCompleteModulesToLocalStorage();
  },

  updateCourse: (moduleId, courseId, updates) => {
    get().pushHistory();
    set((state) => {
      const module = state.completeModules.get(moduleId);
      if (!module) return state;

      const newModules = new Map(state.completeModules);
      newModules.set(moduleId, {
        ...module,
        courses: module.courses.map(c =>
          c.courseId === courseId ? { ...c, ...updates } : c
        ),
      });
      return { completeModules: newModules };
    });
    get().saveCompleteModulesToLocalStorage();
  },

  deleteCourse: (moduleId, courseId) => {
    get().pushHistory();
    set((state) => {
      const module = state.completeModules.get(moduleId);
      if (!module) return state;

      const newModules = new Map(state.completeModules);
      const newCourses = module.courses.filter(c => c.courseId !== courseId);
      // Renumber courses
      const renumberedCourses = newCourses.map((c, idx) => ({
        ...c,
        courseNumber: idx + 1,
      }));

      newModules.set(moduleId, {
        ...module,
        courses: renumberedCourses,
      });
      return { completeModules: newModules };
    });
    get().saveCompleteModulesToLocalStorage();
  },

  addCourseStep: (moduleId, courseId, step) => {
    get().pushHistory();
    set((state) => {
      const module = state.completeModules.get(moduleId);
      if (!module) return state;

      const newModules = new Map(state.completeModules);
      newModules.set(moduleId, {
        ...module,
        courses: module.courses.map(c => {
          if (c.courseId !== courseId) return c;

          const stepNumber = c.steps.length + 1;
          const newStep: CourseStep = { ...step, stepNumber };
          return { ...c, steps: [...c.steps, newStep] };
        }),
      });
      return { completeModules: newModules };
    });
    get().saveCompleteModulesToLocalStorage();
  },

  updateCourseStep: (moduleId, courseId, stepNumber, updates) => {
    get().pushHistory();
    set((state) => {
      const module = state.completeModules.get(moduleId);
      if (!module) return state;

      const newModules = new Map(state.completeModules);
      newModules.set(moduleId, {
        ...module,
        courses: module.courses.map(c => {
          if (c.courseId !== courseId) return c;

          return {
            ...c,
            steps: c.steps.map(s =>
              s.stepNumber === stepNumber ? { ...s, ...updates } : s
            ),
          };
        }),
      });
      return { completeModules: newModules };
    });
    get().saveCompleteModulesToLocalStorage();
  },

  deleteCourseStep: (moduleId, courseId, stepNumber) => {
    get().pushHistory();
    set((state) => {
      const module = state.completeModules.get(moduleId);
      if (!module) return state;

      const newModules = new Map(state.completeModules);
      newModules.set(moduleId, {
        ...module,
        courses: module.courses.map(c => {
          if (c.courseId !== courseId) return c;

          const newSteps = c.steps.filter(s => s.stepNumber !== stepNumber);
          // Renumber steps
          const renumberedSteps = newSteps.map((s, idx) => ({
            ...s,
            stepNumber: idx + 1,
          }));

          return { ...c, steps: renumberedSteps };
        }),
      });
      return { completeModules: newModules };
    });
    get().saveCompleteModulesToLocalStorage();
  },

  saveCompleteModulesToLocalStorage: () => {
    const state = get();
    try {
      const dataToSave = Array.from(state.completeModules.entries());
      localStorage.setItem(COMPLETE_MODULES_KEY, JSON.stringify(dataToSave));
      set({ lastSaved: new Date() });
    } catch (error) {
      console.error('Failed to save complete modules to localStorage:', error);
    }
  },

  loadCompleteModulesFromLocalStorage: () => {
    try {
      const saved = localStorage.getItem(COMPLETE_MODULES_KEY);
      if (saved) {
        const data = JSON.parse(saved) as [string, CompleteModule][];
        set({ completeModules: new Map(data) });
        return true;
      }
    } catch (error) {
      console.error('Failed to load complete modules from localStorage:', error);
    }
    return false;
  },

  // Persistence
  saveToLocalStorage: () => {
    const state = get();
    const dataToSave = {
      graphData: state.graphData,
      semesterData: state.semesterData,
      filters: state.filters,
      viewMode: state.viewMode,
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
      set({ lastSaved: new Date() });
    } catch (error) {
      console.error('Failed to save to localStorage:', error);
    }
  },

  loadFromLocalStorage: () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const data = JSON.parse(saved);
        set({
          graphData: data.graphData || { nodes: [], edges: [] },
          semesterData: data.semesterData || [],
          filters: data.filters || defaultFilters,
          viewMode: data.viewMode || 'graph',
        });
        return true;
      }
    } catch (error) {
      console.error('Failed to load from localStorage:', error);
    }
    return false;
  },

  exportData: () => {
    const state = get();
    const exportData = {
      version: '1.1',
      exportDate: new Date().toISOString(),
      graphData: state.graphData,
      semesterData: state.semesterData,
      completeModules: Array.from(state.completeModules.entries()),
    };
    return JSON.stringify(exportData, null, 2);
  },

  importData: (jsonString) => {
    try {
      get().pushHistory();
      const data = JSON.parse(jsonString);

      // Import graph and semester data
      set({
        graphData: data.graphData || { nodes: [], edges: [] },
        semesterData: data.semesterData || [],
      });

      // Import complete modules if available
      if (data.completeModules) {
        set({
          completeModules: new Map(data.completeModules),
        });
        get().saveCompleteModulesToLocalStorage();
      }

      get().saveToLocalStorage();
    } catch (error) {
      console.error('Failed to import data:', error);
      throw new Error('Invalid JSON format');
    }
  },

  clearAllData: () => {
    get().pushHistory();
    set({
      graphData: { nodes: [], edges: [] },
      semesterData: [],
      filters: defaultFilters,
      selectedNode: null,
      selectedEdge: null,
      highlightedPath: [],
    });
    localStorage.removeItem(STORAGE_KEY);
  },

  // History (undo/redo)
  pushHistory: () => {
    const state = get();
    const snapshot: AppState = {
      viewMode: state.viewMode,
      selectedNode: state.selectedNode,
      highlightedPath: state.highlightedPath,
      filters: state.filters,
      graphData: JSON.parse(JSON.stringify(state.graphData)), // Deep clone
      semesterData: JSON.parse(JSON.stringify(state.semesterData)), // Deep clone
      isLoading: state.isLoading,
      error: state.error,
    };

    set((state) => ({
      history: [
        ...state.history.slice(0, state.historyIndex + 1),
        snapshot,
      ].slice(-HISTORY_LIMIT),
      historyIndex: Math.min(state.historyIndex + 1, HISTORY_LIMIT - 1),
    }));
  },

  undo: () => {
    const { history, historyIndex } = get();
    if (historyIndex > 0) {
      const previousState = history[historyIndex - 1];
      set({
        ...previousState,
        historyIndex: historyIndex - 1,
      });
      get().saveToLocalStorage();
    }
  },

  redo: () => {
    const { history, historyIndex } = get();
    if (historyIndex < history.length - 1) {
      const nextState = history[historyIndex + 1];
      set({
        ...nextState,
        historyIndex: historyIndex + 1,
      });
      get().saveToLocalStorage();
    }
  },
}));