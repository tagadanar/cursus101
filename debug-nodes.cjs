const fs = require('fs');

async function debugNodes() {
  console.log('Loading curriculum data...\n');

  try {
    // Read markdown files directly
    const s1Content = fs.readFileSync('./S1.md', 'utf-8');
    const s2Content = fs.readFileSync('./S2.md', 'utf-8');
    const s3Content = fs.readFileSync('./S3.md', 'utf-8');
    const s4Content = fs.readFileSync('./S4.md', 'utf-8');
    const fullContent = fs.readFileSync('./IT_knowledge_cursus.md', 'utf-8');

    // Look for "Programming in C" in S1
    console.log('=== SEARCHING FOR "Programming in C" ===\n');

    const s1Lines = s1Content.split('\n');
    s1Lines.forEach((line, i) => {
      if (line.toLowerCase().includes('programming in c')) {
        console.log(`Found at line ${i}: ${line}`);
      }
    });

    // Also check what module names are extracted
    console.log('\n=== S1 MODULE NAMES ===\n');
    s1Lines.forEach((line) => {
      const match = line.match(/### .+ (.+) – (\d+)h/);
      if (match) {
        console.log(`Module: "${match[1]}" - ${match[2]}h`);
      }
    });

    // Check curriculum file
    console.log('\n=== CURRICULUM NODES WITH "C" ===\n');
    const currLines = fullContent.split('\n');
    let nodeCount = 0;
    currLines.forEach((line) => {
      if (line.startsWith('- **') && line.toLowerCase().includes(' c ')) {
        nodeCount++;
        const itemMatch = line.match(/- \*\*(.+?)\*\*/);
        if (itemMatch) {
          console.log(`Node ${nodeCount}: "${itemMatch[1]}"`);
        }
      }
    });

  } catch (error) {
    console.error('Error:', error);
  }
}

debugNodes();