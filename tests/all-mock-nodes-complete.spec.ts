import { test, expect } from '@playwright/test';
import { CompleteModule } from '../src/data/types';
import * as fs from 'fs';
import * as path from 'path';

// Load complete module for testing (using file system instead of fetch)
async function loadCompleteModuleForTest(nodeIdOrName: string): Promise<CompleteModule | null> {
  try {
    const moduleFileMap: { [key: string]: string } = {
      // All mock nodes from App.tsx - should ALL map to complete modules
      'n1': 'linux-shell-complete.json',
      'Linux & Shell Basics': 'linux-shell-complete.json',
      'n2': 'programming-c-complete.json',
      'Programming in C': 'programming-c-complete.json',
      'n3': 'discrete-mathematics-complete.json',
      'Discrete Mathematics': 'discrete-mathematics-complete.json',
      'n4': 'html-css-javascript-complete.json',
      'HTML/CSS/JavaScript': 'html-css-javascript-complete.json',
      'n5': 'database-fundamentals-complete.json',
      'Database Fundamentals': 'database-fundamentals-complete.json',
      'n6': 'networking-fundamentals-complete.json',
      'Networking Fundamentals': 'networking-fundamentals-complete.json',
      'n7': 'oop-design-patterns-complete.json',
      'Object-Oriented Programming': 'oop-design-patterns-complete.json',
      'n8': 'cloud-fundamentals-complete.json',
      'Cloud Fundamentals': 'cloud-fundamentals-complete.json',
      'n9': 'docker-containers-complete.json',
      'Docker & Containers': 'docker-containers-complete.json',
      'n10': 'distributed-systems-complete.json',
      'Distributed Systems': 'distributed-systems-complete.json',
      'n11': 'machine-learning-basics-complete.json',
      'Machine Learning Basics': 'machine-learning-basics-complete.json',
      'n12': 'security-fundamentals-complete.json',
      'Security Fundamentals': 'security-fundamentals-complete.json',
    };

    const fileName = moduleFileMap[nodeIdOrName];
    if (!fileName) {
      return null;
    }

    const filePath = path.join(process.cwd(), 'public/courses', fileName);
    if (!fs.existsSync(filePath)) {
      console.warn(`Complete module file not found: ${filePath}`);
      return null;
    }

    const fileContent = fs.readFileSync(filePath, 'utf8');
    const moduleData: CompleteModule = JSON.parse(fileContent);
    return moduleData;
  } catch (error) {
    console.error('Error loading complete module:', error);
    return null;
  }
}

test.describe('All Mock Nodes Complete Module Tests', () => {
  // All mock nodes from App.tsx that should now show complete modules
  const allMockNodes = [
    { nodeId: 'n1', nodeName: 'Linux & Shell Basics', expectedHours: 80, minCourses: 20 },
    { nodeId: 'n2', nodeName: 'Programming in C', expectedHours: 160, minCourses: 40 },
    { nodeId: 'n3', nodeName: 'Discrete Mathematics', expectedHours: 60, minCourses: 15 },
    { nodeId: 'n4', nodeName: 'HTML/CSS/JavaScript', expectedHours: 80, minCourses: 20 },
    { nodeId: 'n5', nodeName: 'Database Fundamentals', expectedHours: 80, minCourses: 20 },
    { nodeId: 'n6', nodeName: 'Networking Fundamentals', expectedHours: 80, minCourses: 20 },
    { nodeId: 'n7', nodeName: 'Object-Oriented Programming', expectedHours: 80, minCourses: 20 },
    { nodeId: 'n8', nodeName: 'Cloud Fundamentals', expectedHours: 60, minCourses: 15 },
    { nodeId: 'n9', nodeName: 'Docker & Containers', expectedHours: 80, minCourses: 20 },
    { nodeId: 'n10', nodeName: 'Distributed Systems', expectedHours: 80, minCourses: 20 },
    { nodeId: 'n11', nodeName: 'Machine Learning Basics', expectedHours: 100, minCourses: 25 },
    { nodeId: 'n12', nodeName: 'Security Fundamentals', expectedHours: 60, minCourses: 15 },
  ];

  test('should have complete modules for ALL mock nodes (no more 3h breakdown)', async () => {
    console.log('\\n📊 VERIFYING ALL MOCK NODES USE COMPLETE MODULES:');

    let totalNodes = 0;
    let successfulLoads = 0;
    let failedLoads = 0;
    const failedNodesList: string[] = [];
    const successfulNodesList: string[] = [];

    for (const node of allMockNodes) {
      totalNodes++;

      // Check by node ID
      const moduleById = await loadCompleteModuleForTest(node.nodeId);
      if (moduleById) {
        successfulLoads++;
        successfulNodesList.push(`${node.nodeId}: ${node.nodeName} (${moduleById.totalHours}h, ${moduleById.courses?.length || 0} courses)`);
      } else {
        failedLoads++;
        failedNodesList.push(`${node.nodeId}: ${node.nodeName} - NO COMPLETE MODULE FOUND`);
      }

      console.log(`${moduleById ? '✅' : '❌'} ${node.nodeId}: ${node.nodeName} - ${moduleById ? 'Complete module found' : 'MISSING complete module'}`);
    }

    console.log(`\\nSUMMARY:`);
    console.log(`Total mock nodes: ${totalNodes}`);
    console.log(`Complete modules found: ${successfulLoads}`);
    console.log(`Missing complete modules: ${failedLoads}`);

    if (successfulNodesList.length > 0) {
      console.log(`\\n✅ Nodes with complete modules:`);
      successfulNodesList.forEach(item => console.log(`  ${item}`));
    }

    if (failedNodesList.length > 0) {
      console.log(`\\n❌ Nodes still using 3h breakdown (NEED FIXING):`);
      failedNodesList.forEach(item => console.log(`  ${item}`));
    }

    expect(failedLoads, `${failedLoads} mock nodes are still using 3h breakdown instead of complete modules`).toBe(0);
  });

  test('should validate ALL mock nodes have proper course structure', async () => {
    console.log('\\n=== VALIDATING ALL MOCK NODES COURSE STRUCTURE ===');

    let totalValid = 0;
    let totalInvalid = 0;
    const invalidNodes: string[] = [];
    const validNodes: string[] = [];

    for (const node of allMockNodes) {
      const module = await loadCompleteModuleForTest(node.nodeId);

      if (!module) {
        totalInvalid++;
        invalidNodes.push(`${node.nodeId}: No complete module found`);
        continue;
      }

      // Validate course structure
      let isValid = true;
      const issues: string[] = [];

      // Check minimum course count (should have way more than 3 courses)
      if (!module.courses || module.courses.length < node.minCourses) {
        issues.push(`Only ${module.courses?.length || 0} courses, expected at least ${node.minCourses}`);
        isValid = false;
      }

      // Check that courses have proper step structure (not just 3 simple steps)
      if (module.courses) {
        for (let i = 0; i < Math.min(3, module.courses.length); i++) {
          const course = module.courses[i];
          if (!course.steps || course.steps.length < 3) {
            issues.push(`Course ${i + 1} has ${course.steps?.length || 0} steps, expected at least 3`);
            isValid = false;
          }

          // Check that steps have detailed knowledge
          if (course.steps) {
            for (const step of course.steps) {
              if (!step.knowledgeAcquired || step.knowledgeAcquired.length < 5) {
                issues.push(`Course ${i + 1} step "${step.title}" has ${step.knowledgeAcquired?.length || 0} knowledge points, expected at least 5`);
                isValid = false;
                break;
              }
            }
          }
        }
      }

      if (isValid && issues.length === 0) {
        totalValid++;
        validNodes.push(`${node.nodeId}: ${node.nodeName} (${module.totalHours}h, ${module.courses?.length || 0} courses) ✓`);
      } else {
        totalInvalid++;
        invalidNodes.push(`${node.nodeId}: ${issues.join('; ')}`);
      }
    }

    console.log(`Total nodes validated: ${allMockNodes.length}`);
    console.log(`Valid complete modules: ${totalValid}`);
    console.log(`Invalid/missing modules: ${totalInvalid}`);

    if (validNodes.length > 0) {
      console.log(`\\n✅ Valid complete modules:`);
      validNodes.forEach(item => console.log(`  ${item}`));
    }

    if (invalidNodes.length > 0) {
      console.log(`\\n❌ Invalid/missing modules:`);
      invalidNodes.forEach(item => console.log(`  ${item}`));
    }

    expect(totalInvalid, `${totalInvalid} mock nodes have invalid or missing complete modules`).toBe(0);
  });

  test('should verify NO mock nodes fall back to 3h single course format', async () => {
    console.log('\\n=== VERIFYING NO 3H SINGLE COURSE FALLBACK ===');

    const problematicNodes: string[] = [];

    for (const node of allMockNodes) {
      const module = await loadCompleteModuleForTest(node.nodeId);

      if (!module) {
        problematicNodes.push(`${node.nodeId}: Falls back to single course (no complete module)`);
        continue;
      }

      // Check if this looks like old 3h format
      if (module.courses && module.courses.length <= 3) {
        // If it has 3 or fewer courses, check if they're simple 1h courses
        let hasSimpleCourses = false;
        for (const course of module.courses) {
          if (course.duration === 1 && course.steps && course.steps.length === 1) {
            hasSimpleCourses = true;
            break;
          }
        }

        if (hasSimpleCourses) {
          problematicNodes.push(`${node.nodeId}: Still using old 3h breakdown format`);
        }
      }

      console.log(`✅ ${node.nodeId}: ${node.nodeName} - Using complete module (${module.courses?.length || 0} courses)`);
    }

    if (problematicNodes.length > 0) {
      console.log(`\\n❌ Nodes with 3h format issues:`);
      problematicNodes.forEach(item => console.log(`  ${item}`));
    }

    expect(problematicNodes.length, `${problematicNodes.length} nodes still using old 3h format`).toBe(0);
  });

  test('should verify total hours across all mock nodes', async () => {
    console.log('\\n=== MOCK NODES TOTAL HOURS VERIFICATION ===');

    let totalActualHours = 0;
    let totalExpectedHours = 0;

    for (const node of allMockNodes) {
      const module = await loadCompleteModuleForTest(node.nodeId);
      if (module) {
        totalActualHours += module.totalHours;
        console.log(`${node.nodeId}: ${module.totalHours}h (expected ${node.expectedHours}h)`);
      }
      totalExpectedHours += node.expectedHours;
    }

    console.log(`\\nTOTAL ACTUAL: ${totalActualHours}h`);
    console.log(`TOTAL EXPECTED: ${totalExpectedHours}h`);

    expect(totalActualHours).toBe(totalExpectedHours);
  });
});