import { loadDetailedCourse } from './src/data/parser.js';

async function testLoading() {
  console.log('Testing course loading...\n');
  
  const testCases = [
    's1-m3',
    'Programming in C (Part 1: Basics)',
    'Programming in C',
    'Discrete Mathematics',
    'node-1'
  ];
  
  for (const test of testCases) {
    console.log(`\nTrying to load: "${test}"`);
    try {
      const result = await loadDetailedCourse(test);
      if (result) {
        console.log(`✅ SUCCESS: Loaded "${result.courseName}"`);
      } else {
        console.log(`❌ FAILED: No course found`);
      }
    } catch (error) {
      console.log(`❌ ERROR:`, error.message);
    }
  }
}

testLoading();
