import { useEffect, useState, useMemo } from 'react';
import { useStore } from '@/store/useStore';
import GraphVisualization from '@/components/Graph/GraphVisualization';
import TimelineView from '@/components/Timeline/TimelineView';
import TreeView from '@/components/Tree/TreeView';
import FilterPanel from '@/components/Filter/FilterPanel';
import NodeDetails from '@/components/Sidebar/NodeDetails';
import EdgeEditor from '@/components/Editor/EdgeEditor';
import ValidationPanel from '@/components/Editor/ValidationPanel';
import SemesterEditor from '@/components/Editor/SemesterEditor';
import CategoryManager from '@/components/Editor/CategoryManager';
import Legend from '@/components/Legend/Legend';
import Header from '@/components/Header/Header';
import { Loader } from 'lucide-react';

// Import the markdown files to public folder (we'll copy them manually)

function App() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const {
    viewMode,
    filters,
    graphData,
    setGraphData,
    setSemesterData,
    setLoading,
    setError,
    isLoading,
    error,
    editMode,
    setEditMode,
    undo,
    redo,
    saveToLocalStorage,
    loadFromLocalStorage,
    loadCompleteModulesFromLocalStorage,
    addNode,
    selectedNode,
    deleteNode,
    semesterEditorOpen,
    categoryManagerOpen,
  } = useStore();

  const {
    edgeCreationMode,
    cancelEdgeCreation,
  } = useStore();

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore shortcuts when typing in input fields
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      // ESC: Cancel edge creation mode
      if (e.key === 'Escape') {
        if (edgeCreationMode) {
          e.preventDefault();
          cancelEdgeCreation();
        }
      }

      // Ctrl/Cmd + E: Toggle edit mode
      if ((e.ctrlKey || e.metaKey) && e.key === 'e') {
        e.preventDefault();
        setEditMode(!editMode);
      }

      // Ctrl/Cmd + S: Save to localStorage
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        saveToLocalStorage();
      }

      // Ctrl/Cmd + Z: Undo
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        undo();
      }

      // Ctrl/Cmd + Y or Ctrl/Cmd + Shift + Z: Redo
      if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) {
        e.preventDefault();
        redo();
      }

      // N: Add new node (only in edit mode, not in edge creation mode)
      if (editMode && !edgeCreationMode && e.key.toLowerCase() === 'n' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        addNode({
          name: 'New Node',
          category: 'Uncategorized',
          year: 1,
          description: 'Add a description...',
          prerequisites: [],
          level: 'foundation',
        });
      }

      // Delete: Delete selected node (only in edit mode, not in edge creation mode)
      if (editMode && !edgeCreationMode && selectedNode && (e.key === 'Delete' || e.key === 'Backspace')) {
        e.preventDefault();
        if (confirm(`Are you sure you want to delete "${selectedNode.name}"?`)) {
          deleteNode(selectedNode.id);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [editMode, setEditMode, saveToLocalStorage, undo, redo, addNode, selectedNode, deleteNode, edgeCreationMode, cancelEdgeCreation]);

  // Expose store to window for testing
  useEffect(() => {
    if (typeof window !== 'undefined') {
      (window as any).useStore = useStore;
    }
  }, []);

  // Load data on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Try to load from localStorage first
        const loaded = loadFromLocalStorage();
        loadCompleteModulesFromLocalStorage(); // Always try to load complete modules

        if (loaded) {
          setLoading(false);
          return;
        }

        // If no saved data, load mock data
        // For development, we'll use mock data
        // In production, loadCurriculumData will fetch from public folder
        const mockData = {
          semesterData: [
            {
              semester: 1,
              title: 'From Scratch to Systems Thinking',
              totalHours: 600,
              theme: 'Systems Programming, Shell, C, and Algorithmic Thinking',
              capstoneProject: 'Labyrinth Explorer & Pathfinding Algorithms',
              modules: []
            },
            {
              semester: 2,
              title: 'From Local Code to Global Systems',
              totalHours: 600,
              theme: 'Web Development, Databases, Hosting & Networking',
              capstoneProject: 'Full-Stack Web App with Custom Hosting',
              modules: []
            },
            {
              semester: 3,
              title: 'From Product to Platform',
              totalHours: 600,
              theme: 'Software Architecture, Backend Mastery, DevOps, and Scalable Systems',
              capstoneProject: 'Scalable Service-Oriented App with CI/CD',
              modules: []
            },
            {
              semester: 4,
              title: 'From Project to Production',
              totalHours: 600,
              theme: 'Distributed Systems, Data Engineering, Testing & Performance',
              capstoneProject: 'Distributed App with NoSQL and Observability',
              modules: []
            }
          ],
          graphData: {
            nodes: [
              // Sample nodes for demonstration
              { id: 'n1', name: 'Linux & Shell Basics', category: 'Operating Systems', year: 1, semester: 1, hours: 80, prerequisites: [], description: 'Learn Linux system administration and shell scripting', level: 'foundation' as const },
              { id: 'n2', name: 'Programming in C', category: 'Programming', year: 1, semester: 1, hours: 160, prerequisites: [], description: 'Master C programming fundamentals', level: 'foundation' as const },
              { id: 'n3', name: 'Discrete Mathematics', category: 'Mathematics & Logic', year: 1, hours: 60, prerequisites: [], description: 'Boolean algebra, logic gates, set theory', level: 'foundation' as const },
              { id: 'n4', name: 'HTML/CSS/JavaScript', category: 'Web Development', year: 1, semester: 2, hours: 80, prerequisites: ['n2'], description: 'Frontend web development basics', level: 'foundation' as const },
              { id: 'n5', name: 'Database Fundamentals', category: 'Databases', year: 1, semester: 2, hours: 80, prerequisites: [], description: 'SQL and relational database design', level: 'foundation' as const },
              { id: 'n6', name: 'Networking Fundamentals', category: 'Networking', year: 1, semester: 2, hours: 80, prerequisites: ['n1'], description: 'OSI model, TCP/IP, protocols', level: 'foundation' as const },
              { id: 'n7', name: 'Object-Oriented Programming', category: 'Programming', year: 2, semester: 3, hours: 80, prerequisites: ['n2'], description: 'OOP principles and design patterns', level: 'intermediate' as const },
              { id: 'n8', name: 'Cloud Fundamentals', category: 'Cloud & DevOps', year: 2, semester: 3, hours: 60, prerequisites: ['n1', 'n6'], description: 'Introduction to cloud computing', level: 'intermediate' as const },
              { id: 'n9', name: 'Docker & Containers', category: 'Cloud & DevOps', year: 2, semester: 3, hours: 80, prerequisites: ['n1', 'n8'], description: 'Containerization and orchestration', level: 'intermediate' as const },
              { id: 'n10', name: 'Distributed Systems', category: 'Computer Science Theory', year: 3, semester: 4, hours: 80, prerequisites: ['n6', 'n7', 'n8'], description: 'Building scalable distributed applications', level: 'advanced' as const },
              { id: 'n11', name: 'Machine Learning Basics', category: 'AI & ML', year: 2, hours: 100, prerequisites: ['n3', 'n2'], description: 'Introduction to ML algorithms', level: 'intermediate' as const },
              { id: 'n12', name: 'Security Fundamentals', category: 'Security', year: 2, hours: 60, prerequisites: ['n6', 'n4'], description: 'Application and network security', level: 'intermediate' as const },
            ],
            edges: [
              { source: 'n2', target: 'n4', type: 'prerequisite' as const, weight: 1 },
              { source: 'n1', target: 'n6', type: 'prerequisite' as const, weight: 1 },
              { source: 'n2', target: 'n7', type: 'prerequisite' as const, weight: 1 },
              { source: 'n1', target: 'n8', type: 'prerequisite' as const, weight: 1 },
              { source: 'n6', target: 'n8', type: 'prerequisite' as const, weight: 1 },
              { source: 'n1', target: 'n9', type: 'prerequisite' as const, weight: 1 },
              { source: 'n8', target: 'n9', type: 'prerequisite' as const, weight: 1 },
              { source: 'n6', target: 'n10', type: 'prerequisite' as const, weight: 1 },
              { source: 'n7', target: 'n10', type: 'prerequisite' as const, weight: 1 },
              { source: 'n8', target: 'n10', type: 'prerequisite' as const, weight: 1 },
              { source: 'n3', target: 'n11', type: 'prerequisite' as const, weight: 1 },
              { source: 'n2', target: 'n11', type: 'prerequisite' as const, weight: 1 },
              { source: 'n6', target: 'n12', type: 'prerequisite' as const, weight: 1 },
              { source: 'n4', target: 'n12', type: 'prerequisite' as const, weight: 1 },
            ]
          }
        };

        setGraphData(mockData.graphData);
        setSemesterData(mockData.semesterData);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load curriculum data');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [setGraphData, setSemesterData, setLoading, setError, loadFromLocalStorage, loadCompleteModulesFromLocalStorage]);

  // Filter nodes based on current filters
  const filteredData = useMemo(() => {
    let nodes = [...graphData.nodes];
    let edges = [...graphData.edges];

    // Apply search filter
    if (filters.searchQuery) {
      nodes = nodes.filter(node =>
        node.name.toLowerCase().includes(filters.searchQuery.toLowerCase()) ||
        node.category.toLowerCase().includes(filters.searchQuery.toLowerCase()) ||
        node.description.toLowerCase().includes(filters.searchQuery.toLowerCase())
      );
    }

    // Apply semester filter
    if (filters.semesters.length > 0) {
      nodes = nodes.filter(node =>
        node.semester && filters.semesters.includes(node.semester)
      );
    }

    // Apply level filter
    if (filters.levels.length > 0) {
      nodes = nodes.filter(node => filters.levels.includes(node.level));
    }

    // Apply category filter
    if (filters.categories.length > 0) {
      nodes = nodes.filter(node =>
        filters.categories.some(cat => node.category.includes(cat))
      );
    }

    // Apply hours filter
    if (filters.minHours !== undefined) {
      nodes = nodes.filter(node => (node.hours || 0) >= filters.minHours!);
    }
    if (filters.maxHours !== undefined) {
      nodes = nodes.filter(node => (node.hours || 0) <= filters.maxHours!);
    }

    // Filter edges to only include those between visible nodes
    const nodeIds = new Set(nodes.map(n => n.id));
    edges = edges.filter(edge => {
      // Handle both string IDs and D3-mutated object references
      const sourceId = typeof edge.source === 'string' ? edge.source : edge.source.id;
      const targetId = typeof edge.target === 'string' ? edge.target : edge.target.id;
      return nodeIds.has(sourceId) && nodeIds.has(targetId);
    });

    return { nodes, edges };
  }, [graphData, filters]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="flex flex-col items-center gap-4">
          <Loader className="w-12 h-12 text-blue-500 animate-spin" />
          <p className="text-gray-600">Loading curriculum data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="bg-white p-8 rounded-lg shadow-lg max-w-md">
          <h2 className="text-xl font-bold text-red-600 mb-2">Error Loading Data</h2>
          <p className="text-gray-600">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      <Header
        onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        isSidebarOpen={isSidebarOpen}
      />

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <aside
          className={`${
            isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
          } fixed lg:relative lg:translate-x-0 z-30 w-80 h-full bg-gray-50 transition-transform duration-300 overflow-y-auto`}
        >
          <div className="p-4 space-y-4">
            <FilterPanel />
            <Legend />
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 relative">
          {viewMode === 'graph' && (
            <GraphVisualization
              nodes={filteredData.nodes}
              edges={filteredData.edges}
            />
          )}

          {viewMode === 'timeline' && (
            <TimelineView nodes={filteredData.nodes} />
          )}

          {viewMode === 'tree' && (
            <TreeView nodes={filteredData.nodes} />
          )}

          <NodeDetails />
          <EdgeEditor />
          <ValidationPanel />
          {semesterEditorOpen && <SemesterEditor />}
          {categoryManagerOpen && <CategoryManager />}
        </main>
      </div>
    </div>
  );
}

export default App;