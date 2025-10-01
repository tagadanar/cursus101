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

test.describe('Complete Module System Tests', () => {
  const s1Modules = [
    { id: 's1-m1', name: 'Linux Installation & Shell Basics', expectedHours: 80, expectedCourses: 27 },
    { id: 's1-m2', name: 'Bash Scripting & Command Line Tooling', expectedHours: 60, expectedCourses: 20 },
    { id: 's1-m3', name: 'Programming in C (Part 1: Basics)', expectedHours: 160, expectedCourses: 53 },
    { id: 's1-m4', name: 'Algorithmics & Data Structures (Foundations)', expectedHours: 80, expectedCourses: 27 },
    { id: 's1-m5', name: 'Math Through Code: Logic & Discrete Structures', expectedHours: 60, expectedCourses: 20 },
    { id: 's1-m6', name: 'Number Systems & Binary Arithmetic', expectedHours: 30, expectedCourses: 10 },
    { id: 's1-m7', name: 'Computer Architecture (Intro)', expectedHours: 40, expectedCourses: 13 },
    { id: 's1-m8', name: 'Git & Version Control', expectedHours: 30, expectedCourses: 10 }
  ];

  test('should have all complete module files exist', async () => {
    const missingFiles: string[] = [];

    const expectedFiles = [
      'linux-shell-complete.json',
      'bash-scripting-tooling-complete.json',
      'programming-c-complete.json',
      'algorithmics-foundations-complete.json',
      'math-through-code-complete.json',
      'number-systems-binary-complete.json',
      'computer-architecture-intro-complete.json',
      'git-version-control-complete.json'
    ];

    for (const fileName of expectedFiles) {
      const filePath = path.join(process.cwd(), 'public', 'courses', fileName);
      if (!fs.existsSync(filePath)) {
        missingFiles.push(fileName);
      }
    }

    if (missingFiles.length > 0) {
      console.log(`\n❌ Missing complete module files (${missingFiles.length}):`);
      missingFiles.forEach(file => console.log(`  ${file}`));
    }

    expect(missingFiles.length, `${missingFiles.length} complete module files are missing`).toBe(0);
  });

  test('should load complete modules by ID and name', async () => {
    const results: { success: string[], failed: string[] } = { success: [], failed: [] };

    for (const module of s1Modules) {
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

    console.log(`\n=== COMPLETE MODULE LOADING TEST ===`);
    console.log(`Successful loads: ${results.success.length}`);
    console.log(`Failed loads: ${results.failed.length}`);

    if (results.success.length > 0) {
      console.log(`\n✅ Successfully loaded:`);
      results.success.forEach(item => console.log(`  ${item}`));
    }

    if (results.failed.length > 0) {
      console.log(`\n❌ Failed to load:`);
      results.failed.forEach(item => console.log(`  ${item}`));
    }

    expect(results.failed.length, `${results.failed.length} modules failed to load`).toBe(0);
  });

  test('should validate complete module structure and content', async () => {
    const validModules: string[] = [];
    const invalidModules: string[] = [];

    for (const module of s1Modules) {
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

        // Validate course structure
        for (let i = 0; i < Math.min(moduleData.courses.length, 3); i++) {
          const course = moduleData.courses[i];

          if (!course.courseId || !course.courseId.startsWith(module.id.split('-')[1].replace('m', '') + '-')) {
            errors.push(`Course ${i + 1}: Invalid courseId format`);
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

          if (course.duration !== 3) {
            errors.push(`Course ${i + 1}: Expected 3 hours, got ${course.duration}`);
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
      } else {
        invalidModules.push(`${module.id}: ${errors.join('; ')}`);
      }
    }

    console.log(`\n=== COMPLETE MODULE VALIDATION RESULTS ===`);
    console.log(`Valid modules: ${validModules.length}`);
    console.log(`Invalid modules: ${invalidModules.length}`);

    if (validModules.length > 0) {
      console.log(`\n✅ Valid modules:`);
      validModules.forEach(module => console.log(`  ${module}`));
    }

    if (invalidModules.length > 0) {
      console.log(`\n❌ Invalid modules:`);
      invalidModules.forEach(module => console.log(`  ${module}`));
    }

    expect(invalidModules.length, `${invalidModules.length} modules have validation errors`).toBe(0);
  });

  test('should validate Programming in C complete module specifically', async () => {
    const moduleData = await loadCompleteModuleForTest('s1-m3');

    expect(moduleData, 'Programming in C module should load').toBeTruthy();
    expect(moduleData!.moduleId).toBe('s1-m3');
    expect(moduleData!.moduleName).toBe('Programming in C (Part 1: Basics)');
    expect(moduleData!.totalHours).toBe(160);
    expect(moduleData!.courses).toHaveLength(53);

    // Validate total hours calculation
    const totalHours = moduleData!.courses.reduce((sum, course) => sum + course.duration, 0);
    expect(totalHours).toBe(160);

    // Check progression - first course should be introduction
    expect(moduleData!.courses[0].title).toContain('Introduction');
    expect(moduleData!.courses[0].courseNumber).toBe(1);

    // Check final course should be capstone
    const lastCourse = moduleData!.courses[moduleData!.courses.length - 1];
    expect(lastCourse.title).toContain('Capstone');
    expect(lastCourse.courseNumber).toBe(53);

    // Validate that each course has proper structure
    for (const course of moduleData!.courses.slice(0, 5)) { // Check first 5 courses
      expect(course.duration).toBe(3);
      expect(course.steps).toHaveLength(3);
      expect(course.steps.every(step => step.duration === 1)).toBe(true);
      expect(course.steps.every(step => step.knowledgeAcquired.length >= 3)).toBe(true);
    }

    console.log(`\n✅ Programming in C module validated successfully:`);
    console.log(`  - ${moduleData!.totalHours} hours total`);
    console.log(`  - ${moduleData!.courses.length} courses`);
    console.log(`  - From "${moduleData!.courses[0].title}" to "${lastCourse.title}"`);
  });

  test('should verify all S1 modules match expected hours from S1.md', async () => {
    // These hours should match S1.md exactly
    const s1ExpectedTotalHours = 80 + 60 + 160 + 80 + 60 + 30 + 40 + 30; // 540h
    let actualTotalHours = 0;

    for (const module of s1Modules) {
      const moduleData = await loadCompleteModuleForTest(module.id);
      if (moduleData) {
        actualTotalHours += moduleData.totalHours;
      }
    }

    console.log(`\n=== S1 HOURS VERIFICATION ===`);
    console.log(`Expected total hours: ${s1ExpectedTotalHours}`);
    console.log(`Actual total hours: ${actualTotalHours}`);

    for (const module of s1Modules) {
      const moduleData = await loadCompleteModuleForTest(module.id);
      if (moduleData) {
        console.log(`  ${module.name}: ${moduleData.totalHours}h (${moduleData.courses.length} courses)`);
      }
    }

    expect(actualTotalHours).toBe(s1ExpectedTotalHours);
  });
});