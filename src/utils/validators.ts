import { GraphData, SemesterData } from '@/data/types';

export interface ValidationIssue {
  id: string;
  type: 'error' | 'warning' | 'info';
  category: 'circular' | 'orphan' | 'hours' | 'prerequisites' | 'data' | 'progression';
  message: string;
  nodes?: string[];
  edges?: [string, string][];
  severity: number; // 1-10, higher = more severe
}

export interface ValidationResult {
  isValid: boolean;
  issues: ValidationIssue[];
  summary: {
    errors: number;
    warnings: number;
    info: number;
  };
}

/**
 * Detect circular dependencies in prerequisite edges
 */
export function detectCircularDependencies(graphData: GraphData): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const visited = new Set<string>();
  const recursionStack = new Set<string>();

  const hasCycle = (nodeId: string, path: string[]): boolean => {
    visited.add(nodeId);
    recursionStack.add(nodeId);

    const outgoingEdges = graphData.edges.filter((e) => {
      const sourceId = typeof e.source === 'string' ? e.source : e.source.id;
      return sourceId === nodeId && e.type === 'prerequisite';
    });

    for (const edge of outgoingEdges) {
      const targetId = typeof edge.target === 'string' ? edge.target : edge.target.id;

      if (!visited.has(targetId)) {
        if (hasCycle(targetId, [...path, targetId])) {
          return true;
        }
      } else if (recursionStack.has(targetId)) {
        // Found a cycle
        const cycleStart = path.indexOf(targetId);
        const cycle = path.slice(cycleStart);
        const cycleNodes = [...cycle, targetId];

        issues.push({
          id: `circular-${nodeId}-${targetId}`,
          type: 'error',
          category: 'circular',
          message: `Circular dependency detected: ${cycleNodes.map(id => {
            const node = graphData.nodes.find(n => n.id === id);
            return node?.name || id;
          }).join(' → ')}`,
          nodes: cycleNodes,
          severity: 10,
        });

        return true;
      }
    }

    recursionStack.delete(nodeId);
    return false;
  };

  for (const node of graphData.nodes) {
    if (!visited.has(node.id)) {
      hasCycle(node.id, [node.id]);
    }
  }

  return issues;
}

/**
 * Find orphaned nodes (no incoming or outgoing edges)
 */
export function findOrphanedNodes(graphData: GraphData): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const connectedNodes = new Set<string>();

  // Mark all nodes that have edges
  graphData.edges.forEach((edge) => {
    const sourceId = typeof edge.source === 'string' ? edge.source : edge.source.id;
    const targetId = typeof edge.target === 'string' ? edge.target : edge.target.id;
    connectedNodes.add(sourceId);
    connectedNodes.add(targetId);
  });

  // Find nodes with no connections
  const orphans = graphData.nodes.filter((node) => !connectedNodes.has(node.id));

  if (orphans.length > 0) {
    issues.push({
      id: 'orphaned-nodes',
      type: 'warning',
      category: 'orphan',
      message: `${orphans.length} node(s) have no connections: ${orphans
        .slice(0, 3)
        .map((n) => n.name)
        .join(', ')}${orphans.length > 3 ? '...' : ''}`,
      nodes: orphans.map((n) => n.id),
      severity: 3,
    });
  }

  return issues;
}

/**
 * Validate semester hour totals
 */
export function validateSemesterHours(
  graphData: GraphData,
  semesterData: SemesterData[]
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  for (let semester = 1; semester <= 4; semester++) {
    const semesterNodes = graphData.nodes.filter((n) => n.semester === semester);
    const totalHours = semesterNodes.reduce((sum, node) => sum + (node.hours || 0), 0);
    const expectedHours = semesterData.find((s) => s.semester === semester)?.totalHours || 600;

    if (totalHours === 0 && semesterNodes.length > 0) {
      issues.push({
        id: `semester-${semester}-no-hours`,
        type: 'warning',
        category: 'hours',
        message: `Semester ${semester}: No hours assigned to any nodes`,
        nodes: semesterNodes.map((n) => n.id),
        severity: 5,
      });
    } else if (Math.abs(totalHours - expectedHours) > 100) {
      const diff = totalHours - expectedHours;
      issues.push({
        id: `semester-${semester}-hours-mismatch`,
        type: 'warning',
        category: 'hours',
        message: `Semester ${semester}: ${totalHours}h total (expected ~${expectedHours}h, ${
          diff > 0 ? '+' : ''
        }${diff}h difference)`,
        nodes: semesterNodes.map((n) => n.id),
        severity: diff > 0 ? 4 : 6,
      });
    }
  }

  return issues;
}

/**
 * Validate prerequisite references
 */
export function validatePrerequisites(graphData: GraphData): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const nodeIds = new Set(graphData.nodes.map((n) => n.id));
  const nodeNames = new Map(graphData.nodes.map((n) => [n.name.toLowerCase(), n.id]));

  graphData.nodes.forEach((node) => {
    if (node.prerequisites.length > 0) {
      node.prerequisites.forEach((prereq) => {
        // Check if prerequisite exists as a node
        const prereqExists =
          nodeIds.has(prereq) || nodeNames.has(prereq.toLowerCase());

        if (!prereqExists) {
          issues.push({
            id: `prereq-missing-${node.id}-${prereq}`,
            type: 'warning',
            category: 'prerequisites',
            message: `"${node.name}" references non-existent prerequisite: "${prereq}"`,
            nodes: [node.id],
            severity: 5,
          });
        }
      });
    }
  });

  return issues;
}

/**
 * Validate level progression (foundation → intermediate → advanced → expert)
 */
export function validateLevelProgression(graphData: GraphData): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const levelOrder = ['foundation', 'intermediate', 'advanced', 'expert'];

  graphData.edges.forEach((edge) => {
    if (edge.type === 'prerequisite') {
      const sourceId = typeof edge.source === 'string' ? edge.source : edge.source.id;
      const targetId = typeof edge.target === 'string' ? edge.target : edge.target.id;

      const sourceNode = graphData.nodes.find((n) => n.id === sourceId);
      const targetNode = graphData.nodes.find((n) => n.id === targetId);

      if (sourceNode && targetNode) {
        const sourceLevel = levelOrder.indexOf(sourceNode.level);
        const targetLevel = levelOrder.indexOf(targetNode.level);

        // Target should not be lower level than source
        if (targetLevel < sourceLevel) {
          issues.push({
            id: `level-regression-${sourceId}-${targetId}`,
            type: 'info',
            category: 'progression',
            message: `Level regression: "${sourceNode.name}" (${sourceNode.level}) → "${targetNode.name}" (${targetNode.level})`,
            nodes: [sourceId, targetId],
            edges: [[sourceId, targetId]],
            severity: 2,
          });
        }
      }
    }
  });

  return issues;
}

/**
 * Find nodes with missing data
 */
export function validateNodeData(graphData: GraphData): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const nodesWithIssues: string[] = [];

  graphData.nodes.forEach((node) => {
    const problems: string[] = [];

    if (!node.description || node.description.trim() === '' || node.description === 'Add a description...') {
      problems.push('missing description');
    }

    if (!node.hours || node.hours === 0) {
      problems.push('no hours assigned');
    }

    if (!node.semester) {
      problems.push('no semester assigned');
    }

    if (problems.length > 0) {
      nodesWithIssues.push(node.id);
      issues.push({
        id: `data-incomplete-${node.id}`,
        type: 'info',
        category: 'data',
        message: `"${node.name}": ${problems.join(', ')}`,
        nodes: [node.id],
        severity: 1,
      });
    }
  });

  return issues;
}

/**
 * Main validation function
 */
export function validateCurriculum(
  graphData: GraphData,
  semesterData: SemesterData[]
): ValidationResult {
  const allIssues: ValidationIssue[] = [
    ...detectCircularDependencies(graphData),
    ...findOrphanedNodes(graphData),
    ...validateSemesterHours(graphData, semesterData),
    ...validatePrerequisites(graphData),
    ...validateLevelProgression(graphData),
    ...validateNodeData(graphData),
  ];

  // Sort by severity (highest first)
  allIssues.sort((a, b) => b.severity - a.severity);

  const summary = {
    errors: allIssues.filter((i) => i.type === 'error').length,
    warnings: allIssues.filter((i) => i.type === 'warning').length,
    info: allIssues.filter((i) => i.type === 'info').length,
  };

  return {
    isValid: summary.errors === 0,
    issues: allIssues,
    summary,
  };
}
