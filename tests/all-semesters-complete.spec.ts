import { test, expect } from '@playwright/test';
import { CompleteModule } from '../src/data/types';
import * as fs from 'fs';
import * as path from 'path';

// Load complete module for testing (using file system instead of fetch)
async function loadCompleteModuleForTest(nodeIdOrName: string): Promise<CompleteModule | null> {
  try {
    const moduleFileMap: { [key: string]: string } = {
      // S1 Modules - Complete versions
      's1-m1': 'linux-shell-complete.json',
      'Linux Installation & Shell Basics': 'linux-shell-complete.json',
      's1-m2': 'bash-scripting-tooling-complete.json',
      'Bash Scripting & Command Line Tooling': 'bash-scripting-tooling-complete.json',
      's1-m3': 'programming-c-complete.json',
      'Programming in C (Part 1: Basics)': 'programming-c-complete.json',
      'Programming in C': 'programming-c-complete.json',
      's1-m4': 'algorithmics-foundations-complete.json',
      'Algorithmics & Data Structures (Foundations)': 'algorithmics-foundations-complete.json',
      's1-m5': 'math-through-code-complete.json',
      'Math Through Code: Logic & Discrete Structures': 'math-through-code-complete.json',
      's1-m6': 'number-systems-binary-complete.json',
      'Number Systems & Binary Arithmetic': 'number-systems-binary-complete.json',
      's1-m7': 'computer-architecture-intro-complete.json',
      'Computer Architecture (Intro)': 'computer-architecture-intro-complete.json',
      's1-m8': 'git-version-control-complete.json',
      'Git & Version Control': 'git-version-control-complete.json',

      // S2 Modules - Complete versions
      's2-m1': 'html-css-javascript-complete.json',
      'HTML/CSS/JavaScript (Frontend Fundamentals)': 'html-css-javascript-complete.json',
      's2-m2': 'database-fundamentals-complete.json',
      'Database Fundamentals (SQL + Relational Modeling)': 'database-fundamentals-complete.json',
      's2-m3': 'backend-programming-complete.json',
      'Backend Programming (Basic APIs in C or Python)': 'backend-programming-complete.json',
      's2-m4': 'web-hosting-deployment-complete.json',
      'Web Hosting & Deployment': 'web-hosting-deployment-complete.json',
      's2-m5': 'networking-fundamentals-complete.json',
      'Networking Fundamentals (OSI Model + TCP/IP)': 'networking-fundamentals-complete.json',
      's2-m6': 'algorithmics-intermediate-complete.json',
      'Algorithmics & Programming Structures (Intermediate)': 'algorithmics-intermediate-complete.json',
      's2-m7': 'application-security-basics-complete.json',
      'Application Security Basics': 'application-security-basics-complete.json',
      's2-m8': 'git-collaboration-complete.json',
      'Git & Collaboration': 'git-collaboration-complete.json',

      // S3 Modules - Complete versions
      's3-m1': 'oop-design-patterns-complete.json',
      'Object-Oriented Programming & Software Design Patterns': 'oop-design-patterns-complete.json',
      's3-m2': 'advanced-backend-api-complete.json',
      'Advanced Backend & API Design': 'advanced-backend-api-complete.json',
      's3-m3': 'containers-devops-complete.json',
      'Containers & DevOps Foundations': 'containers-devops-complete.json',
      's3-m4': 'cloud-fundamentals-complete.json',
      'Cloud Fundamentals': 'cloud-fundamentals-complete.json',
      's3-m5': 'web-network-security-complete.json',
      'Web & Network Security': 'web-network-security-complete.json',
      's3-m6': 'systems-programming-os-complete.json',
      'Systems Programming & OS Internals': 'systems-programming-os-complete.json',
      's3-m7': 'algorithms-advanced-complete.json',
      'Algorithms & Data Structures (Advanced)': 'algorithms-advanced-complete.json',
      's3-m8': 'git-advanced-team-complete.json',
      'Git Advanced & Team Practices': 'git-advanced-team-complete.json',

      // S4 Modules - Complete versions
      's4-m1': 'distributed-systems-complete.json',
      'Distributed Systems (Foundations)': 'distributed-systems-complete.json',
      's4-m2': 'software-testing-debugging-complete.json',
      'Software Testing & Debugging Techniques': 'software-testing-debugging-complete.json',
      's4-m3': 'monitoring-observability-complete.json',
      'Monitoring, Observability & Logging': 'monitoring-observability-complete.json',
      's4-m4': 'performance-optimization-complete.json',
      'Performance Optimization & Profiling': 'performance-optimization-complete.json',
      's4-m5': 'nosql-data-engineering-complete.json',
      'NoSQL Databases & Data Engineering (Intro)': 'nosql-data-engineering-complete.json',
      's4-m6': 'devsecops-security-complete.json',
      'DevSecOps & Security Engineering': 'devsecops-security-complete.json',
      's4-m7': 'capstone-preparation-complete.json',
      'Capstone Preparation & Contribution Readiness': 'capstone-preparation-complete.json',
    };

    const fileName = moduleFileMap[nodeIdOrName];
    if (!fileName) {
      return null;
    }

    const filePath = path.join(process.cwd(), 'public', 'courses', fileName);
    if (!fs.existsSync(filePath)) {
      return null;
    }

    const content = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(content) as CompleteModule;
  } catch (error) {
    console.error('Error loading complete module for test:', error);
    return null;
  }
}

test.describe('All Semesters Complete Module Tests', () => {
  const allModules = [
    // S1 Modules
    { id: 's1-m1', name: 'Linux Installation & Shell Basics', expectedHours: 80, expectedCourses: 27 },
    { id: 's1-m2', name: 'Bash Scripting & Command Line Tooling', expectedHours: 60, expectedCourses: 20 },
    { id: 's1-m3', name: 'Programming in C (Part 1: Basics)', expectedHours: 160, expectedCourses: 53 },
    { id: 's1-m4', name: 'Algorithmics & Data Structures (Foundations)', expectedHours: 80, expectedCourses: 27 },
    { id: 's1-m5', name: 'Math Through Code: Logic & Discrete Structures', expectedHours: 60, expectedCourses: 20 },
    { id: 's1-m6', name: 'Number Systems & Binary Arithmetic', expectedHours: 30, expectedCourses: 10 },
    { id: 's1-m7', name: 'Computer Architecture (Intro)', expectedHours: 40, expectedCourses: 13 },
    { id: 's1-m8', name: 'Git & Version Control', expectedHours: 30, expectedCourses: 10 },

    // S2 Modules
    { id: 's2-m1', name: 'HTML/CSS/JavaScript (Frontend Fundamentals)', expectedHours: 80, expectedCourses: 27 },
    { id: 's2-m2', name: 'Database Fundamentals (SQL + Relational Modeling)', expectedHours: 80, expectedCourses: 27 },
    { id: 's2-m3', name: 'Backend Programming (Basic APIs in C or Python)', expectedHours: 100, expectedCourses: 33 },
    { id: 's2-m4', name: 'Web Hosting & Deployment', expectedHours: 80, expectedCourses: 27 },
    { id: 's2-m5', name: 'Networking Fundamentals (OSI Model + TCP/IP)', expectedHours: 80, expectedCourses: 27 },
    { id: 's2-m6', name: 'Algorithmics & Programming Structures (Intermediate)', expectedHours: 60, expectedCourses: 20 },
    { id: 's2-m7', name: 'Application Security Basics', expectedHours: 40, expectedCourses: 14 },
    { id: 's2-m8', name: 'Git & Collaboration', expectedHours: 20, expectedCourses: 7 },

    // S3 Modules
    { id: 's3-m1', name: 'Object-Oriented Programming & Software Design Patterns', expectedHours: 80, expectedCourses: 27 },
    { id: 's3-m2', name: 'Advanced Backend & API Design', expectedHours: 100, expectedCourses: 33 },
    { id: 's3-m3', name: 'Containers & DevOps Foundations', expectedHours: 80, expectedCourses: 27 },
    { id: 's3-m4', name: 'Cloud Fundamentals', expectedHours: 60, expectedCourses: 20 },
    { id: 's3-m5', name: 'Web & Network Security', expectedHours: 60, expectedCourses: 20 },
    { id: 's3-m6', name: 'Systems Programming & OS Internals', expectedHours: 60, expectedCourses: 20 },
    { id: 's3-m7', name: 'Algorithms & Data Structures (Advanced)', expectedHours: 60, expectedCourses: 20 },
    { id: 's3-m8', name: 'Git Advanced & Team Practices', expectedHours: 20, expectedCourses: 7 },

    // S4 Modules
    { id: 's4-m1', name: 'Distributed Systems (Foundations)', expectedHours: 80, expectedCourses: 27 },
    { id: 's4-m2', name: 'Software Testing & Debugging Techniques', expectedHours: 80, expectedCourses: 27 },
    { id: 's4-m3', name: 'Monitoring, Observability & Logging', expectedHours: 60, expectedCourses: 20 },
    { id: 's4-m4', name: 'Performance Optimization & Profiling', expectedHours: 60, expectedCourses: 20 },
    { id: 's4-m5', name: 'NoSQL Databases & Data Engineering (Intro)', expectedHours: 80, expectedCourses: 27 },
    { id: 's4-m6', name: 'DevSecOps & Security Engineering', expectedHours: 60, expectedCourses: 20 },
    { id: 's4-m7', name: 'Capstone Preparation & Contribution Readiness', expectedHours: 40, expectedCourses: 14 },
  ];

  test('should have all complete module files exist for ALL semesters', async () => {
    const missingFiles: string[] = [];
    const expectedFiles: string[] = [];

    // Build expected file list from allModules
    for (const module of allModules) {
      const fileName = await loadCompleteModuleForTest(module.id);
      if (!fileName) {
        missingFiles.push(module.id);
      }
    }

    if (missingFiles.length > 0) {
      console.log(`\\n❌ Missing complete module files (${missingFiles.length}):`)
      missingFiles.forEach(file => console.log(`  ${file}`));
    }

    console.log(`\\n📊 TOTAL MODULES CHECKED: ${allModules.length}`);
    console.log(`✅ S1: 8 modules, S2: 8 modules, S3: 8 modules, S4: 7 modules`);

    expect(missingFiles.length, `${missingFiles.length} complete module files are missing`).toBe(0);
  });

  test('should load ALL complete modules by ID and name', async () => {
    const results: { success: string[], failed: string[] } = { success: [], failed: [] };

    for (const module of allModules) {
      // Test loading by ID
      const moduleById = await loadCompleteModuleForTest(module.id);
      if (moduleById) {
        results.success.push(`${module.id} (by ID)`);
      } else {
        results.failed.push(`${module.id} (by ID)`);
      }

      // Test loading by name
      const moduleByName = await loadCompleteModuleForTest(module.name);
      if (moduleByName) {
        results.success.push(`${module.id} (by name)`);
      } else {
        results.failed.push(`${module.id} (by name)`);
      }
    }

    console.log(`\\n=== ALL SEMESTERS MODULE LOADING TEST ===`);
    console.log(`Total modules tested: ${allModules.length} (${allModules.length * 2} total tests)`);
    console.log(`Successful loads: ${results.success.length}`);
    console.log(`Failed loads: ${results.failed.length}`);

    if (results.success.length > 0) {
      console.log(`\\n✅ Successfully loaded (first 10):`)
      results.success.slice(0, 10).forEach(item => console.log(`  ${item}`));
      if (results.success.length > 10) {
        console.log(`  ... and ${results.success.length - 10} more`);
      }
    }

    if (results.failed.length > 0) {
      console.log(`\\n❌ Failed to load:`);
      results.failed.forEach(item => console.log(`  ${item}`));
    }

    expect(results.failed.length, `${results.failed.length} modules failed to load`).toBe(0);
  });

  test('should validate ALL semester module structure and content', async () => {
    const validModules: string[] = [];
    const invalidModules: string[] = [];
    const semesterSummary = { S1: 0, S2: 0, S3: 0, S4: 0 };

    for (const module of allModules) {
      const moduleData = await loadCompleteModuleForTest(module.id);
      const errors: string[] = [];

      if (!moduleData) {
        invalidModules.push(`${module.id}: Failed to load module data`);
        continue;
      }

      // Validate basic structure
      if (!moduleData.moduleId || moduleData.moduleId !== module.id) {
        errors.push(`Invalid moduleId: expected ${module.id}, got ${moduleData.moduleId}`);
      }

      if (!moduleData.moduleName || moduleData.moduleName.trim() === '') {
        errors.push('Missing module name');
      }

      if (!moduleData.totalHours || moduleData.totalHours !== module.expectedHours) {
        errors.push(`Invalid hours: expected ${module.expectedHours}, got ${moduleData.totalHours}`);
      }

      if (!moduleData.overview || moduleData.overview.trim() === '') {
        errors.push('Missing overview');
      }

      if (!moduleData.courses || !Array.isArray(moduleData.courses)) {
        errors.push('Missing or invalid courses array');
      } else {
        // Validate courses array
        if (moduleData.courses.length !== module.expectedCourses) {
          errors.push(`Invalid course count: expected ${module.expectedCourses}, got ${moduleData.courses.length}`);
        }

        // Validate total hours calculation
        const totalCalculatedHours = moduleData.courses.reduce((sum, course) => sum + course.duration, 0);
        if (totalCalculatedHours !== module.expectedHours) {
          errors.push(`Hours mismatch: courses sum to ${totalCalculatedHours}, expected ${module.expectedHours}`);
        }

        // Validate course structure (check first 3 courses)
        for (let i = 0; i < Math.min(moduleData.courses.length, 3); i++) {
          const course = moduleData.courses[i];

          if (!course.courseId) {
            errors.push(`Course ${i + 1}: Missing courseId`);
          }

          if (course.courseNumber !== i + 1) {
            errors.push(`Course ${i + 1}: Invalid courseNumber`);
          }

          if (!course.title || course.title.trim() === '') {
            errors.push(`Course ${i + 1}: Missing title`);
          }

          if (!course.description || course.description.trim() === '') {
            errors.push(`Course ${i + 1}: Missing description`);
          }

          if (!course.steps || course.steps.length !== 3) {
            errors.push(`Course ${i + 1}: Expected 3 steps, got ${course.steps?.length || 0}`);
          } else {
            // Validate steps
            for (let j = 0; j < course.steps.length; j++) {
              const step = course.steps[j];

              if (step.stepNumber !== j + 1) {
                errors.push(`Course ${i + 1}, Step ${j + 1}: Invalid stepNumber`);
              }

              if (step.duration !== 1) {
                errors.push(`Course ${i + 1}, Step ${j + 1}: Expected 1 hour, got ${step.duration}`);
              }

              if (!step.title || step.title.trim() === '') {
                errors.push(`Course ${i + 1}, Step ${j + 1}: Missing title`);
              }

              if (!step.summary || step.summary.trim() === '') {
                errors.push(`Course ${i + 1}, Step ${j + 1}: Missing summary`);
              }

              if (!step.knowledgeAcquired || step.knowledgeAcquired.length < 3) {
                errors.push(`Course ${i + 1}, Step ${j + 1}: Insufficient knowledge points`);
              }
            }
          }
        }
      }

      if (errors.length === 0) {
        validModules.push(`${module.id}: ${moduleData.moduleName} (${moduleData.totalHours}h, ${moduleData.courses.length} courses)`);
        const semester = module.id.substring(0, 2).toUpperCase() as keyof typeof semesterSummary;
        semesterSummary[semester]++;
      } else {
        invalidModules.push(`${module.id}: ${errors.slice(0, 3).join('; ')}${errors.length > 3 ? '...' : ''}`);
      }
    }

    console.log(`\\n=== ALL SEMESTERS VALIDATION RESULTS ===`);
    console.log(`Total modules: ${allModules.length}`);
    console.log(`Valid modules: ${validModules.length}`);
    console.log(`Invalid modules: ${invalidModules.length}`);
    console.log(`\\nBy semester:`);
    console.log(`  S1: ${semesterSummary.S1}/8 valid`);
    console.log(`  S2: ${semesterSummary.S2}/8 valid`);
    console.log(`  S3: ${semesterSummary.S3}/8 valid`);
    console.log(`  S4: ${semesterSummary.S4}/7 valid`);

    if (validModules.length > 0) {
      console.log(`\\n✅ Valid modules (first 10):`);
      validModules.slice(0, 10).forEach(module => console.log(`  ${module}`));
      if (validModules.length > 10) {
        console.log(`  ... and ${validModules.length - 10} more`);
      }
    }

    if (invalidModules.length > 0) {
      console.log(`\\n❌ Invalid modules:`);
      invalidModules.forEach(module => console.log(`  ${module}`));
    }

    expect(invalidModules.length, `${invalidModules.length} modules have validation errors`).toBe(0);
  });

  test('should verify total hours across ALL semesters', async () => {
    const semesterTotals = { S1: 0, S2: 0, S3: 0, S4: 0 };
    const expectedTotals = { S1: 540, S2: 540, S3: 520, S4: 460 };

    for (const module of allModules) {
      const moduleData = await loadCompleteModuleForTest(module.id);
      if (moduleData) {
        const semester = module.id.substring(0, 2).toUpperCase() as keyof typeof semesterTotals;
        semesterTotals[semester] += moduleData.totalHours;
      }
    }

    console.log(`\\n=== COMPLETE CURRICULUM HOURS VERIFICATION ===`);
    console.log(`S1: ${semesterTotals.S1}h (expected ${expectedTotals.S1}h)`);
    console.log(`S2: ${semesterTotals.S2}h (expected ${expectedTotals.S2}h)`);
    console.log(`S3: ${semesterTotals.S3}h (expected ${expectedTotals.S3}h)`);
    console.log(`S4: ${semesterTotals.S4}h (expected ${expectedTotals.S4}h)`);
    console.log(`TOTAL: ${Object.values(semesterTotals).reduce((a, b) => a + b, 0)}h`);
    console.log(`EXPECTED TOTAL: ${Object.values(expectedTotals).reduce((a, b) => a + b, 0)}h`);

    // Verify each semester matches expected hours
    for (const [semester, expected] of Object.entries(expectedTotals)) {
      const actual = semesterTotals[semester as keyof typeof semesterTotals];
      expect(actual, `${semester} hours mismatch`).toBe(expected);
    }
  });
});