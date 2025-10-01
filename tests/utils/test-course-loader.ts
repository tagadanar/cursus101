import * as fs from 'fs';
import * as path from 'path';
import { DetailedCourse } from '../../src/data/types';

/**
 * Test-specific course loader that reads files directly from filesystem
 * instead of using fetch (which doesn't work in Node.js test environment)
 */
export async function loadDetailedCourseForTest(nodeId: string): Promise<DetailedCourse | null> {
  try {
    // Map node IDs to course filenames (same as in parser.ts)
    const courseFileMap: { [key: string]: string } = {
      // S1 Modules
      's1-m1': 'linux-shell-basics.json',
      's1-m2': 'bash-scripting-tooling.json',
      's1-m3': 'programming-c-basics.json',
      's1-m4': 'algorithmics-foundations.json',
      's1-m5': 'math-through-code.json',
      's1-m6': 'number-systems-binary.json',
      's1-m7': 'computer-architecture-intro.json',
      's1-m8': 'git-version-control.json',

      // S2 Modules
      's2-m1': 'html-css-javascript.json',
      's2-m2': 'database-fundamentals.json',
      's2-m3': 'backend-programming.json',
      's2-m4': 'web-hosting-deployment.json',
      's2-m5': 'networking-fundamentals.json',
      's2-m6': 'algorithmics-intermediate.json',
      's2-m7': 'application-security-basics.json',
      's2-m8': 'git-collaboration.json',

      // S3 Modules
      's3-m1': 'oop-design-patterns.json',
      's3-m2': 'advanced-backend-api.json',
      's3-m3': 'containers-devops.json',
      's3-m4': 'cloud-fundamentals.json',
      's3-m5': 'web-network-security.json',
      's3-m6': 'systems-programming-os.json',
      's3-m7': 'algorithms-advanced.json',
      's3-m8': 'git-advanced-team.json',

      // S4 Modules
      's4-m1': 'distributed-systems.json',
      's4-m2': 'software-testing-debugging.json',
      's4-m3': 'monitoring-observability.json',
      's4-m4': 'performance-optimization.json',
      's4-m5': 'nosql-data-engineering.json',
      's4-m6': 'devsecops-security.json',
      's4-m7': 'capstone-preparation.json',

      // Knowledge Nodes
      'node-1': 'discrete-mathematics.json'
    };

    const fileName = courseFileMap[nodeId];
    if (!fileName) {
      console.warn(`No detailed course found for node: ${nodeId}`);
      return null;
    }

    const filePath = path.join(process.cwd(), 'public', 'courses', fileName);

    if (!fs.existsSync(filePath)) {
      console.warn(`Course file not found: ${filePath}`);
      return null;
    }

    const fileContent = fs.readFileSync(filePath, 'utf-8');
    const courseData: DetailedCourse = JSON.parse(fileContent);

    return courseData;
  } catch (error) {
    console.error('Error loading detailed course:', error);
    return null;
  }
}

/**
 * Get all available course node IDs
 */
export function getAllCourseNodeIds(): string[] {
  return [
    // S1 Modules
    's1-m1', 's1-m2', 's1-m3', 's1-m4', 's1-m5', 's1-m6', 's1-m7', 's1-m8',
    // S2 Modules
    's2-m1', 's2-m2', 's2-m3', 's2-m4', 's2-m5', 's2-m6', 's2-m7', 's2-m8',
    // S3 Modules
    's3-m1', 's3-m2', 's3-m3', 's3-m4', 's3-m5', 's3-m6', 's3-m7', 's3-m8',
    // S4 Modules
    's4-m1', 's4-m2', 's4-m3', 's4-m4', 's4-m5', 's4-m6', 's4-m7',
    // Knowledge Nodes
    'node-1'
  ];
}