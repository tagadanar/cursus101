import { Module, SemesterData, KnowledgeNode, DetailedCourse, CompleteModule } from './types';

export function parseSemesterFile(content: string, semesterNumber: number): SemesterData {
  const lines = content.split('\n');
  const modules: Module[] = [];

  let title = '';
  let theme = '';
  let capstoneProject = '';
  let totalHours = 600; // Default from files

  // Parse header information
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (line.startsWith('# Semester')) {
      const titleMatch = line.match(/# Semester \d+ – (.+)/);
      if (titleMatch) title = titleMatch[1];
    }

    if (line.includes('**Theme:')) {
      theme = line.split('**Theme:')[1].replace(/\*\*/g, '').trim();
    }

    if (line.includes('**Capstone Project:')) {
      capstoneProject = line.split('**Capstone Project:')[1].replace(/\*\*/g, '').trim();
    }

    if (line.includes('**Total Technical Hours:')) {
      const hoursMatch = line.match(/(\d+)/);
      if (hoursMatch) totalHours = parseInt(hoursMatch[1]);
    }
  }

  // Parse modules
  let currentModule: Partial<Module> | null = null;
  let inModule = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (line.startsWith('### ')) {
      if (currentModule && currentModule.name) {
        modules.push(currentModule as Module);
      }

      // Extract module name and hours
      // Match: ### [emoji] [name] – [hours]h
      const moduleMatch = line.match(/###\s+(?:[^\s]+\s+)?(.+)\s+–\s+(\d+)h/);
      if (moduleMatch) {
        currentModule = {
          id: `s${semesterNumber}-m${modules.length + 1}`,
          semester: semesterNumber,
          name: moduleMatch[1].trim(),
          hours: parseInt(moduleMatch[2]),
          theme: '',
          description: '',
          project: '',
          trailer: '',
          prerequisites: []
        };
        inModule = true;
      }
    } else if (inModule && currentModule) {
      if (line.startsWith('**Trailer**:')) {
        currentModule.trailer = line.split('**Trailer**:')[1].trim();
      } else if (line.startsWith('**Project**:')) {
        currentModule.project = line.split('**Project**:')[1].trim();
      }
    }

    // Stop at integration project or summary
    if (line.includes('## 🎯 Final Integration Project') || line.includes('## 🔁 Summary Table')) {
      if (currentModule && currentModule.name) {
        modules.push(currentModule as Module);
      }
      break;
    }
  }

  return {
    semester: semesterNumber,
    title,
    totalHours,
    theme,
    capstoneProject,
    modules
  };
}

export function parseFullCurriculum(content: string): KnowledgeNode[] {
  const lines = content.split('\n');
  const nodes: KnowledgeNode[] = [];

  let currentCategory = '';
  let currentYear = 1;
  let nodeId = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Parse category (e.g., "### Mathematics & Logic")
    if (line.startsWith('### ') && !line.includes('Year')) {
      currentCategory = line.replace('### ', '').trim();
    }

    // Parse year markers
    if (line.startsWith('#### Year ')) {
      const yearMatch = line.match(/Year (\d+)/);
      if (yearMatch) currentYear = parseInt(yearMatch[1]);
    }

    // Parse knowledge items
    if (line.startsWith('- **')) {
      const itemMatch = line.match(/- \*\*(.+?)\*\* - (.+)/);
      if (itemMatch) {
        const name = itemMatch[1];
        const prereqText = itemMatch[2];

        // Parse prerequisites
        let prerequisites: string[] = [];
        if (prereqText.includes('Prereq:')) {
          const prereqPart = prereqText.split('Prereq:')[1];
          prerequisites = prereqPart.split(',').map(p => p.trim());
        }

        // Determine level based on year
        let level: 'foundation' | 'intermediate' | 'advanced' | 'expert' = 'foundation';
        if (currentYear === 2) level = 'intermediate';
        else if (currentYear === 3) level = 'advanced';
        else if (currentYear === 4) level = 'expert';

        // Extract description from following lines
        let description = '';
        let j = i + 1;
        while (j < lines.length && lines[j].startsWith('  ')) {
          if (description) description += ' ';
          description += lines[j].trim().replace('- ', '');
          j++;
        }

        nodes.push({
          id: `node-${++nodeId}`,
          name,
          category: currentCategory,
          year: currentYear,
          prerequisites: prerequisites.filter(p => p !== 'No prerequisites'),
          description: description || name,
          level
        });
      }
    }
  }

  return nodes;
}

export async function loadCompleteModule(nodeIdOrName: string): Promise<CompleteModule | null> {
  try {
    // Map node IDs and names to complete module filenames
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

      // Additional complete modules for mock nodes in App.tsx
      'n1': 'linux-shell-complete.json',
      'Linux & Shell Basics': 'linux-shell-complete.json',
      'n2': 'programming-c-complete.json',
      // 'Programming in C' already mapped at line 169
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
      // 'Cloud Fundamentals' already mapped at line 207
      'n9': 'docker-containers-complete.json',
      'Docker & Containers': 'docker-containers-complete.json',
      'n10': 'distributed-systems-complete.json',
      'Distributed Systems': 'distributed-systems-complete.json',
      'n11': 'machine-learning-basics-complete.json',
      'Machine Learning Basics': 'machine-learning-basics-complete.json',
      'n12': 'security-fundamentals-complete.json',
      'Security Fundamentals': 'security-fundamentals-complete.json',

      // Other node references
      'node-1': 'discrete-mathematics-complete.json',
    };

    const fileName = moduleFileMap[nodeIdOrName];
    if (!fileName) {
      return null; // No complete module available, fall back to single course
    }

    const basePath = import.meta.env.BASE_URL || '/';
    const response = await fetch(`${basePath}courses/${fileName}`);
    if (!response.ok) {
      console.warn(`Complete module file not found: ${fileName}`);
      return null;
    }

    const moduleData: CompleteModule = await response.json();
    return moduleData;
  } catch (error) {
    console.error('Error loading complete module:', error);
    return null;
  }
}

export async function loadDetailedCourse(nodeIdOrName: string): Promise<DetailedCourse | null> {
  try {
    // Map node IDs and names to course filenames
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
      'node-1': 'discrete-mathematics.json',

      // Name-based mappings (for when nodes are referenced by name)
      'Linux Installation & Shell Basics': 'linux-shell-basics.json',
      'Bash Scripting & Command Line Tooling': 'bash-scripting-tooling.json',
      'Programming in C (Part 1: Basics)': 'programming-c-basics.json',
      'Algorithmics & Data Structures (Foundations)': 'algorithmics-foundations.json',
      'Math Through Code: Logic & Discrete Structures': 'math-through-code.json',
      'Number Systems & Binary Arithmetic': 'number-systems-binary.json',
      'Computer Architecture (Intro)': 'computer-architecture-intro.json',
      'Git & Version Control': 'git-version-control.json',

      'HTML/CSS/JavaScript (Frontend Fundamentals)': 'html-css-javascript.json',
      'Database Fundamentals (SQL + Relational Modeling)': 'database-fundamentals.json',
      'Backend Programming (Basic APIs in C or Python)': 'backend-programming.json',
      'Web Hosting & Deployment': 'web-hosting-deployment.json',
      'Networking Fundamentals (OSI Model + TCP/IP)': 'networking-fundamentals.json',
      'Algorithmics & Programming Structures (Intermediate)': 'algorithmics-intermediate.json',
      'Application Security Basics': 'application-security-basics.json',
      'Git & Collaboration': 'git-collaboration.json',

      'Object-Oriented Programming & Software Design Patterns': 'oop-design-patterns.json',
      'Advanced Backend & API Design': 'advanced-backend-api.json',
      'Containers & DevOps Foundations': 'containers-devops.json',
      'Cloud Fundamentals': 'cloud-fundamentals.json',
      'Web & Network Security': 'web-network-security.json',
      'Systems Programming & OS Internals': 'systems-programming-os.json',
      'Algorithms & Data Structures (Advanced)': 'algorithms-advanced.json',
      'Git Advanced & Team Practices': 'git-advanced-team.json',

      'Distributed Systems (Foundations)': 'distributed-systems.json',
      'Software Testing & Debugging Techniques': 'software-testing-debugging.json',
      'Monitoring, Observability & Logging': 'monitoring-observability.json',
      'Performance Optimization & Profiling': 'performance-optimization.json',
      'NoSQL Databases & Data Engineering (Intro)': 'nosql-data-engineering.json',
      'DevSecOps & Security Engineering': 'devsecops-security.json',
      'Capstone Preparation & Contribution Readiness': 'capstone-preparation.json',

      // Knowledge nodes from curriculum
      'Discrete Mathematics': 'discrete-mathematics.json',
      'Programming in C': 'programming-c-basics.json', // Alternative name reference
    };

    const fileName = courseFileMap[nodeIdOrName];
    if (!fileName) {
      console.warn(`No detailed course found for node: "${nodeIdOrName}"`);
      console.log('Available mappings:', Object.keys(courseFileMap).slice(0, 10));
      return null;
    }

    const basePath = import.meta.env.BASE_URL || '/';
    const response = await fetch(`${basePath}courses/${fileName}`);
    if (!response.ok) {
      console.warn(`Course file not found: ${fileName}`);
      return null;
    }

    const courseData: DetailedCourse = await response.json();
    return courseData;
  } catch (error) {
    console.error('Error loading detailed course:', error);
    return null;
  }
}

export async function loadCurriculumData() {
  try {
    // For now, we'll use static imports or fetch from public folder
    // In a real app, these would be loaded from the public folder or API
    const basePath = import.meta.env.BASE_URL || '/';
    const s1Response = await fetch(`${basePath}S1.md`);
    const s2Response = await fetch(`${basePath}S2.md`);
    const s3Response = await fetch(`${basePath}S3.md`);
    const s4Response = await fetch(`${basePath}S4.md`);
    const fullCurriculumResponse = await fetch(`${basePath}IT_knowledge_cursus.md`);

    const s1Content = await s1Response.text();
    const s2Content = await s2Response.text();
    const s3Content = await s3Response.text();
    const s4Content = await s4Response.text();
    const fullContent = await fullCurriculumResponse.text();

    const semesterData = [
      parseSemesterFile(s1Content, 1),
      parseSemesterFile(s2Content, 2),
      parseSemesterFile(s3Content, 3),
      parseSemesterFile(s4Content, 4)
    ];

    const knowledgeNodes = parseFullCurriculum(fullContent);

    // Build edges from prerequisites
    const edges = [];
    for (const node of knowledgeNodes) {
      for (const prereq of node.prerequisites) {
        const sourceNode = knowledgeNodes.find(n =>
          n.name.toLowerCase() === prereq.toLowerCase() ||
          n.name.toLowerCase().includes(prereq.toLowerCase())
        );
        if (sourceNode) {
          edges.push({
            source: sourceNode.id,
            target: node.id,
            type: 'prerequisite' as const,
            weight: 1
          });
        }
      }
    }

    return {
      semesterData,
      graphData: {
        nodes: knowledgeNodes,
        edges
      }
    };
  } catch (error) {
    console.error('Error loading curriculum data:', error);
    throw error;
  }
}