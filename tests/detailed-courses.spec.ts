import { test, expect } from '@playwright/test';
import { DetailedCourse } from '../src/data/types';
import * as fs from 'fs';
import * as path from 'path';
import { loadDetailedCourseForTest, getAllCourseNodeIds } from './utils/test-course-loader';

test.describe('Detailed Course Content Tests', () => {
  // Get all expected node IDs from the test loader
  const expectedNodeIds = getAllCourseNodeIds();

  const expectedCourseFiles = [
    'linux-shell-basics.json', 'bash-scripting-tooling.json', 'programming-c-basics.json',
    'algorithmics-foundations.json', 'math-through-code.json', 'number-systems-binary.json',
    'computer-architecture-intro.json', 'git-version-control.json',
    'html-css-javascript.json', 'database-fundamentals.json', 'backend-programming.json',
    'web-hosting-deployment.json', 'networking-fundamentals.json', 'algorithmics-intermediate.json',
    'application-security-basics.json', 'git-collaboration.json',
    'oop-design-patterns.json', 'advanced-backend-api.json', 'containers-devops.json',
    'cloud-fundamentals.json', 'web-network-security.json', 'systems-programming-os.json',
    'algorithms-advanced.json', 'git-advanced-team.json',
    'distributed-systems.json', 'software-testing-debugging.json', 'monitoring-observability.json',
    'performance-optimization.json', 'nosql-data-engineering.json', 'devsecops-security.json',
    'capstone-preparation.json', 'discrete-mathematics.json'
  ];

  test('should have all course files exist in public/courses directory', async () => {
    const courseDir = path.join(process.cwd(), 'public', 'courses');
    const missingFiles: string[] = [];

    for (const fileName of expectedCourseFiles) {
      const filePath = path.join(courseDir, fileName);
      if (!fs.existsSync(filePath)) {
        missingFiles.push(fileName);
      }
    }

    if (missingFiles.length > 0) {
      console.log(`\n❌ Missing course files (${missingFiles.length}):`);
      missingFiles.forEach(file => console.log(`  ${file}`));
    }

    expect(missingFiles.length, `${missingFiles.length} course files are missing`).toBe(0);
  });

  test('should have detailed course content for all expected nodes', async () => {
    const failedNodes: string[] = [];
    const emptyNodes: string[] = [];
    const validNodes: string[] = [];

    for (const nodeId of expectedNodeIds) {
      try {
        const courseData = await loadDetailedCourseForTest(nodeId);

        if (!courseData) {
          failedNodes.push(`${nodeId}: No course data found`);
          continue;
        }

        // Validate course structure
        const nodeErrors: string[] = [];

        if (!courseData.courseName || courseData.courseName.trim() === '') {
          nodeErrors.push('Missing course name');
        }

        if (!courseData.overview || courseData.overview.trim() === '') {
          nodeErrors.push('Missing overview');
        }

        if (!courseData.learningObjectives || courseData.learningObjectives.length === 0) {
          nodeErrors.push('Missing learning objectives');
        }

        if (!courseData.steps || courseData.steps.length === 0) {
          nodeErrors.push('Missing steps');
        } else if (courseData.steps.length !== 3) {
          nodeErrors.push(`Expected 3 steps, got ${courseData.steps.length}`);
        } else {
          // Validate each step
          for (const step of courseData.steps) {
            if (!step.title || step.title.trim() === '') {
              nodeErrors.push(`Step ${step.stepNumber} missing title`);
            }
            if (!step.summary || step.summary.trim() === '') {
              nodeErrors.push(`Step ${step.stepNumber} missing summary`);
            }
            if (!step.knowledgeAcquired || step.knowledgeAcquired.length === 0) {
              nodeErrors.push(`Step ${step.stepNumber} missing knowledge acquired`);
            }
            if (step.duration !== 1) {
              nodeErrors.push(`Step ${step.stepNumber} should be 1 hour, got ${step.duration}`);
            }
          }
        }

        if (courseData.totalDuration !== 3) {
          nodeErrors.push(`Total duration should be 3 hours, got ${courseData.totalDuration}`);
        }

        if (nodeErrors.length > 0) {
          emptyNodes.push(`${nodeId}: ${nodeErrors.join(', ')}`);
        } else {
          validNodes.push(`${nodeId}: ${courseData.courseName} - OK`);
        }

      } catch (error) {
        failedNodes.push(`${nodeId}: Error - ${error.message}`);
      }
    }

    // Report results
    console.log(`\n=== DETAILED COURSE TEST RESULTS ===`);
    console.log(`Total nodes tested: ${expectedNodeIds.length}`);
    console.log(`Valid courses: ${validNodes.length}`);
    console.log(`Failed to load: ${failedNodes.length}`);
    console.log(`Content issues: ${emptyNodes.length}`);

    if (validNodes.length > 0) {
      console.log(`\n✅ Valid courses (${validNodes.length}):`);
      validNodes.forEach(node => console.log(`  ${node}`));
    }

    if (failedNodes.length > 0) {
      console.log(`\n❌ Failed to load (${failedNodes.length}):`);
      failedNodes.forEach(node => console.log(`  ${node}`));
    }

    if (emptyNodes.length > 0) {
      console.log(`\n⚠️  Content issues (${emptyNodes.length}):`);
      emptyNodes.forEach(node => console.log(`  ${node}`));
    }

    // Test should pass if all nodes have valid course content
    expect(failedNodes.length, `${failedNodes.length} nodes failed to load course data`).toBe(0);
    expect(emptyNodes.length, `${emptyNodes.length} nodes have content issues`).toBe(0);
  });

  test('should validate course content structure for sample nodes', async () => {
    // Test a few specific nodes to ensure structure is correct
    const sampleNodeIds = ['s1-m1', 's2-m1', 's3-m1', 's4-m1', 'node-1'];

    for (const nodeId of sampleNodeIds) {
      const courseData = await loadDetailedCourseForTest(nodeId);

      expect(courseData, `Course data should exist for ${nodeId}`).toBeTruthy();

      if (courseData) {
        expect(courseData.nodeId).toBe(nodeId);
        expect(courseData.courseName).toBeTruthy();
        expect(courseData.totalDuration).toBe(3);
        expect(courseData.overview).toBeTruthy();
        expect(courseData.learningObjectives.length).toBeGreaterThanOrEqual(3);
        expect(courseData.steps).toHaveLength(3);

        // Validate each step
        courseData.steps.forEach((step, index) => {
          expect(step.stepNumber).toBe(index + 1);
          expect(step.duration).toBe(1);
          expect(step.title).toBeTruthy();
          expect(step.summary).toBeTruthy();
          expect(step.knowledgeAcquired.length).toBeGreaterThanOrEqual(3);
        });
      }
    }
  });

  test('should have proper prerequisite mappings', async () => {
    const nodeIssues: string[] = [];

    // Test a sample of nodes for prerequisites
    const sampleNodes = expectedNodeIds.slice(0, 10);

    for (const nodeId of sampleNodes) {
      try {
        const courseData = await loadDetailedCourseForTest(nodeId);

        if (courseData && courseData.prerequisites) {
          // Check if prerequisites are reasonable (not too many, not circular references)
          if (courseData.prerequisites.length > 10) {
            nodeIssues.push(`${nodeId}: Too many prerequisites (${courseData.prerequisites.length})`);
          }

          // Check for empty prerequisites
          const emptyPrereqs = courseData.prerequisites.filter(p => !p || p.trim() === '');
          if (emptyPrereqs.length > 0) {
            nodeIssues.push(`${nodeId}: Empty prerequisites found`);
          }
        }
      } catch (error) {
        nodeIssues.push(`${nodeId}: Error checking prerequisites - ${error.message}`);
      }
    }

    if (nodeIssues.length > 0) {
      console.log(`\n⚠️  Prerequisite issues (${nodeIssues.length}):`);
      nodeIssues.forEach(issue => console.log(`  ${issue}`));
    }

    expect(nodeIssues.length).toBe(0);
  });
});