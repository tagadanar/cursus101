import { test, expect } from '@playwright/test';
import { CompleteModule } from '../src/data/types';
import * as fs from 'fs';
import * as path from 'path';

// Load complete module for testing (using file system instead of fetch)
async function loadCompleteModuleForTest(nodeIdOrName: string): Promise<CompleteModule | null> {
  try {
    const moduleFileMap: { [key: string]: string } = {
      // Mock nodes from App.tsx
      'n3': 'discrete-mathematics-complete.json',
      'Discrete Mathematics': 'discrete-mathematics-complete.json',
      'n9': 'docker-containers-complete.json',
      'Docker & Containers': 'docker-containers-complete.json',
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

test.describe('Mock Nodes Complete Module Tests', () => {
  // Test data for mock nodes from App.tsx
  const mockNodes = [
    { nodeId: 'n3', nodeName: 'Discrete Mathematics', expectedHours: 60, expectedCourses: 20 },
    { nodeId: 'n9', nodeName: 'Docker & Containers', expectedHours: 80, expectedCourses: 26 },
    { nodeId: 'n11', nodeName: 'Machine Learning Basics', expectedHours: 100, expectedCourses: 33 },
    { nodeId: 'n12', nodeName: 'Security Fundamentals', expectedHours: 60, expectedCourses: 20 },
  ];

  test('should have all mock node complete module files exist', async () => {
    console.log('\\n📊 CHECKING MOCK NODE FILES EXISTENCE:');

    for (const node of mockNodes) {
      // Check by node ID
      const moduleById = await loadCompleteModuleForTest(node.nodeId);
      expect(moduleById, `Complete module for ${node.nodeId} should exist`).not.toBeNull();

      // Check by node name
      const moduleByName = await loadCompleteModuleForTest(node.nodeName);
      expect(moduleByName, `Complete module for ${node.nodeName} should exist`).not.toBeNull();

      console.log(`✅ ${node.nodeId}: ${node.nodeName} - Complete module found`);
    }
  });

  test('should load all mock node complete modules by ID and name', async () => {
    console.log('\\n=== MOCK NODES MODULE LOADING TEST ===');

    let totalTests = 0;
    let successfulLoads = 0;
    let failedLoads = 0;
    const failedLoadsList: string[] = [];
    const successfulLoadsList: string[] = [];

    for (const node of mockNodes) {
      // Test loading by ID
      totalTests++;
      const moduleById = await loadCompleteModuleForTest(node.nodeId);
      if (moduleById) {
        successfulLoads++;
        successfulLoadsList.push(`${node.nodeId} (by ID)`);
      } else {
        failedLoads++;
        failedLoadsList.push(`${node.nodeId} (by ID)`);
      }

      // Test loading by name
      totalTests++;
      const moduleByName = await loadCompleteModuleForTest(node.nodeName);
      if (moduleByName) {
        successfulLoads++;
        successfulLoadsList.push(`${node.nodeId} (by name)`);
      } else {
        failedLoads++;
        failedLoadsList.push(`${node.nodeName} (by name)`);
      }
    }

    console.log(`Total modules tested: ${mockNodes.length} (${totalTests} total tests)`);
    console.log(`Successful loads: ${successfulLoads}`);
    console.log(`Failed loads: ${failedLoads}`);

    if (successfulLoadsList.length > 0) {
      console.log(`\\n✅ Successfully loaded (first 10):`);
      successfulLoadsList.slice(0, 10).forEach(item => console.log(`  ${item}`));
      if (successfulLoadsList.length > 10) {
        console.log(`  ... and ${successfulLoadsList.length - 10} more`);
      }
    }

    if (failedLoadsList.length > 0) {
      console.log(`\\n❌ Failed to load:`);
      failedLoadsList.forEach(item => console.log(`  ${item}`));
    }

    expect(failedLoads, `${failedLoads} modules failed to load`).toBe(0);
  });

  test('should validate all mock node module structure and content', async () => {
    console.log('\\n=== MOCK NODES VALIDATION RESULTS ===');

    let totalModules = 0;
    let validModules = 0;
    const invalidModules: string[] = [];
    const validModulesList: string[] = [];

    for (const node of mockNodes) {
      totalModules++;
      const module = await loadCompleteModuleForTest(node.nodeId);

      if (!module) {
        invalidModules.push(`${node.nodeId}: Module not found`);
        continue;
      }

      // Validate module structure
      let isValid = true;
      const issues: string[] = [];

      // Check required fields
      if (!module.moduleId) issues.push('missing moduleId');
      if (!module.moduleName) issues.push('missing moduleName');
      if (!module.totalHours) issues.push('missing totalHours');
      if (!module.overview) issues.push('missing overview');
      if (!Array.isArray(module.courses)) issues.push('missing or invalid courses array');

      // Check hours match
      if (module.totalHours !== node.expectedHours) {
        issues.push(`Hours mismatch: expected ${node.expectedHours}, got ${module.totalHours}`);
        isValid = false;
      }

      // Check course count
      if (module.courses && module.courses.length !== node.expectedCourses) {
        issues.push(`Course count mismatch: expected ${node.expectedCourses}, got ${module.courses.length}`);
        isValid = false;
      }

      // Calculate total hours from courses
      if (module.courses) {
        const calculatedHours = module.courses.reduce((sum, course) => sum + (course.duration || 0), 0);
        if (calculatedHours !== module.totalHours) {
          issues.push(`Hours mismatch: courses sum to ${calculatedHours}, expected ${module.totalHours}`);
          isValid = false;
        }
      }

      // Validate course structure
      if (module.courses) {
        for (let i = 0; i < module.courses.length; i++) {
          const course = module.courses[i];
          if (!course.courseId) issues.push(`course ${i + 1}: missing courseId`);
          if (!course.title) issues.push(`course ${i + 1}: missing title`);
          if (!course.duration || course.duration <= 0) issues.push(`course ${i + 1}: invalid duration`);
          if (!Array.isArray(course.steps) || course.steps.length === 0) {
            issues.push(`course ${i + 1}: missing or empty steps array`);
          } else {
            // Validate steps
            const stepHours = course.steps.reduce((sum, step) => sum + (step.duration || 0), 0);
            if (stepHours !== course.duration) {
              issues.push(`course ${i + 1}: step hours (${stepHours}) don't match course duration (${course.duration})`);
              isValid = false;
            }
          }
        }
      }

      if (isValid && issues.length === 0) {
        validModules++;
        validModulesList.push(`${node.nodeId}: ${node.nodeName} (${module.totalHours}h, ${module.courses?.length || 0} courses)`);
      } else {
        invalidModules.push(`${node.nodeId}: ${issues.join('; ')}`);
      }
    }

    console.log(`Total modules: ${totalModules}`);
    console.log(`Valid modules: ${validModules}`);
    console.log(`Invalid modules: ${invalidModules.length}`);

    if (validModulesList.length > 0) {
      console.log(`\\n✅ Valid modules:`);
      validModulesList.forEach(item => console.log(`  ${item}`));
    }

    if (invalidModules.length > 0) {
      console.log(`\\n❌ Invalid modules:`);
      invalidModules.forEach(item => console.log(`  ${item}`));
    }

    expect(invalidModules.length, `${invalidModules.length} modules have validation errors`).toBe(0);
  });

  test('should verify total hours for all mock nodes', async () => {
    console.log('\\n=== MOCK NODES HOURS VERIFICATION ===');

    let totalHours = 0;
    let expectedTotalHours = 0;

    for (const node of mockNodes) {
      const module = await loadCompleteModuleForTest(node.nodeId);
      if (module) {
        totalHours += module.totalHours;
        console.log(`${node.nodeId}: ${module.totalHours}h (expected ${node.expectedHours}h)`);
      }
      expectedTotalHours += node.expectedHours;
    }

    console.log(`\\nTOTAL: ${totalHours}h`);
    console.log(`EXPECTED TOTAL: ${expectedTotalHours}h`);

    expect(totalHours).toBe(expectedTotalHours);
  });
});