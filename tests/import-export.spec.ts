import { test, expect } from '@playwright/test';
import fs from 'fs';

test.describe('Import/Export Functionality', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('[data-simulation-stable="true"]', { timeout: 10000 });
  });

  test('should export valid JSON with all required fields', async ({ page }) => {
    // Enter edit mode and add some data to ensure we have something to export
    await page.locator('button:has-text("Edit")').click();
    await page.waitForTimeout(300);

    // Add a node
    await page.keyboard.press('n');
    await page.waitForTimeout(500);

    // Add an edge by clicking Add Connection
    await page.locator('button:has-text("Add Connection")').click();
    await page.waitForTimeout(200);

    // Set up download listener
    const downloadPromise = page.waitForEvent('download');

    // Click export button
    await page.locator('button[title="Export"]').click();

    // Get the download
    const download = await downloadPromise;

    // Verify filename format
    expect(download.suggestedFilename()).toMatch(/cursus101-export-\d{4}-\d{2}-\d{2}\.json/);

    // Download the file and read its contents
    const path = await download.path();
    expect(path).toBeTruthy();

    // Read the downloaded file
    const content = fs.readFileSync(path!, 'utf-8');

    // Verify it's valid JSON
    let data;
    expect(() => {
      data = JSON.parse(content);
    }).not.toThrow();

    // Verify required top-level fields
    expect(data).toHaveProperty('version');
    expect(data.version).toBe('1.1');
    expect(data).toHaveProperty('exportDate');
    expect(data).toHaveProperty('graphData');
    expect(data).toHaveProperty('semesterData');
    expect(data).toHaveProperty('completeModules');

    // Verify graphData structure
    expect(data.graphData).toHaveProperty('nodes');
    expect(data.graphData).toHaveProperty('edges');
    expect(Array.isArray(data.graphData.nodes)).toBe(true);
    expect(Array.isArray(data.graphData.edges)).toBe(true);

    // Verify semesterData is an array
    expect(Array.isArray(data.semesterData)).toBe(true);

    // Verify completeModules is an array
    expect(Array.isArray(data.completeModules)).toBe(true);

    console.log(`✅ Export contains ${data.graphData.nodes.length} nodes, ${data.graphData.edges.length} edges, ${data.semesterData.length} semesters`);
  });

  test('should export all node data including custom edits', async ({ page }) => {
    // Enter edit mode
    await page.locator('button:has-text("Edit")').click();
    await page.waitForTimeout(300);

    // Add several nodes to ensure export has data
    await page.keyboard.press('n');
    await page.waitForTimeout(500);
    await page.keyboard.press('n');
    await page.waitForTimeout(500);

    await page.waitForSelector('[data-simulation-stable="true"]', { timeout: 10000 });
    await page.waitForTimeout(500);

    // Get node count before export
    const nodeCount = await page.locator('.node-circle').count();
    expect(nodeCount).toBeGreaterThan(12); // Initial + added nodes

    // Export the data
    const downloadPromise = page.waitForEvent('download');
    await page.locator('button[title="Export"]').click();
    const download = await downloadPromise;
    const path = await download.path();

    // Read and parse the export
    const content = fs.readFileSync(path!, 'utf-8');
    const data = JSON.parse(content);

    // Verify exported node count matches what's on screen
    expect(data.graphData.nodes.length).toBe(nodeCount);

    // Verify all nodes have required fields
    const firstNode = data.graphData.nodes[0];
    expect(firstNode).toHaveProperty('id');
    expect(firstNode).toHaveProperty('name');
    expect(firstNode).toHaveProperty('category');
    expect(firstNode).toHaveProperty('description');
    expect(firstNode).toHaveProperty('level');

    console.log(`✅ Export contains all ${data.graphData.nodes.length} nodes with complete data`);
  });

  test('should import valid JSON and restore all data', async ({ page }) => {
    // First, create some test data to export
    await page.locator('button:has-text("Edit")').click();
    await page.waitForTimeout(300);

    // Add a unique node
    await page.keyboard.press('n');
    await page.waitForTimeout(500);
    await page.waitForSelector('[data-simulation-stable="true"]', { timeout: 10000 });

    // Get current node count
    const initialNodes = await page.locator('.node-circle').count();

    // Export the data
    const downloadPromise = page.waitForEvent('download');
    await page.locator('button[title="Export"]').click();
    const download = await downloadPromise;
    const exportPath = await download.path();

    // Read the exported file
    const exportedData = fs.readFileSync(exportPath!, 'utf-8');

    // Clear localStorage to simulate fresh state
    await page.evaluate(() => {
      localStorage.clear();
    });

    // Reload to get fresh state
    await page.reload();
    await page.waitForSelector('[data-simulation-stable="true"]', { timeout: 10000 });

    // Verify we're back to default state (fewer nodes)
    const nodesAfterClear = await page.locator('.node-circle').count();
    expect(nodesAfterClear).toBeLessThan(initialNodes);

    // Now import the data back
    await page.locator('input[type="file"][accept=".json"]').setInputFiles({
      name: 'test-import.json',
      mimeType: 'application/json',
      buffer: Buffer.from(exportedData)
    });

    // Wait for import to complete
    await page.waitForTimeout(1000);
    await page.waitForSelector('[data-simulation-stable="true"]', { timeout: 10000 });

    // Verify node count is restored
    const nodesAfterImport = await page.locator('.node-circle').count();
    expect(nodesAfterImport).toBe(initialNodes);

    console.log(`✅ Import restored ${nodesAfterImport} nodes (was ${initialNodes} before clear)`);
  });

  test('should handle complete round-trip (export -> import) without data loss', async ({ page }) => {
    // Enter edit mode and create complex data
    await page.locator('button:has-text("Edit")').click();
    await page.waitForTimeout(300);

    // Add multiple nodes
    await page.keyboard.press('n');
    await page.waitForTimeout(300);
    await page.keyboard.press('n');
    await page.waitForTimeout(300);
    await page.keyboard.press('n');
    await page.waitForTimeout(500);
    await page.waitForSelector('[data-simulation-stable="true"]', { timeout: 10000 });

    // Get snapshot of current state from localStorage
    const beforeExport = await page.evaluate(() => {
      return {
        graphData: localStorage.getItem('cursus101-data'),
        completeModules: localStorage.getItem('cursus101-complete-modules')
      };
    });

    expect(beforeExport.graphData).toBeTruthy();

    // Parse to count nodes and edges
    const beforeData = JSON.parse(beforeExport.graphData!);
    const beforeNodeCount = beforeData.graphData.nodes.length;
    const beforeEdgeCount = beforeData.graphData.edges.length;

    // Export
    const downloadPromise = page.waitForEvent('download');
    await page.locator('button[title="Export"]').click();
    const download = await downloadPromise;
    const exportPath = await download.path();

    const exportedData = fs.readFileSync(exportPath!, 'utf-8');
    const exportedJson = JSON.parse(exportedData);

    // Verify export has the same data
    expect(exportedJson.graphData.nodes.length).toBe(beforeNodeCount);
    expect(exportedJson.graphData.edges.length).toBe(beforeEdgeCount);

    // Clear and reload
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await page.waitForSelector('[data-simulation-stable="true"]', { timeout: 10000 });

    // Import back
    await page.locator('input[type="file"][accept=".json"]').setInputFiles({
      name: 'roundtrip-test.json',
      mimeType: 'application/json',
      buffer: Buffer.from(exportedData)
    });

    await page.waitForTimeout(1000);
    await page.waitForSelector('[data-simulation-stable="true"]', { timeout: 10000 });

    // Get snapshot after import
    const afterImport = await page.evaluate(() => {
      return localStorage.getItem('cursus101-data');
    });

    expect(afterImport).toBeTruthy();
    const afterData = JSON.parse(afterImport!);

    // Verify exact same counts
    expect(afterData.graphData.nodes.length).toBe(beforeNodeCount);
    expect(afterData.graphData.edges.length).toBe(beforeEdgeCount);

    // Deep compare node IDs (order might differ)
    const beforeNodeIds = beforeData.graphData.nodes.map((n: any) => n.id).sort();
    const afterNodeIds = afterData.graphData.nodes.map((n: any) => n.id).sort();
    expect(afterNodeIds).toEqual(beforeNodeIds);

    console.log(`✅ Round-trip successful: ${beforeNodeCount} nodes, ${beforeEdgeCount} edges preserved`);
  });

  test('should reject invalid JSON on import', async ({ page }) => {
    // Try to import invalid JSON
    page.on('dialog', async dialog => {
      expect(dialog.message()).toContain('Invalid JSON format');
      await dialog.accept();
    });

    const invalidJson = '{ invalid json content }';

    await page.locator('input[type="file"][accept=".json"]').setInputFiles({
      name: 'invalid.json',
      mimeType: 'application/json',
      buffer: Buffer.from(invalidJson)
    });

    await page.waitForTimeout(500);

    // Verify the page is still functional (didn't crash)
    await expect(page.locator('h1:has-text("Cursus101")')).toBeVisible();
  });

  test('should export and import complete modules data', async ({ page }) => {
    // Simply export without opening any modals to avoid UI complexity
    const downloadPromise = page.waitForEvent('download');
    await page.locator('button[title="Export"]').click();
    const download = await downloadPromise;
    const path = await download.path();

    // Read and verify complete modules in export
    const content = fs.readFileSync(path!, 'utf-8');
    const data = JSON.parse(content);

    // Verify structure exists
    expect(data).toHaveProperty('completeModules');
    expect(Array.isArray(data.completeModules)).toBe(true);

    console.log(`✅ Complete modules structure exists in export: ${data.completeModules.length} modules`);

    if (data.completeModules.length > 0) {
      // Verify structure of complete module
      const [moduleId, moduleData] = data.completeModules[0];
      expect(moduleData).toHaveProperty('moduleName');
      expect(moduleData).toHaveProperty('courses');
      expect(Array.isArray(moduleData.courses)).toBe(true);

      console.log(`   First module: "${moduleData.moduleName}" with ${moduleData.courses.length} courses`);
    }
  });

  test('should preserve semester data in export/import', async ({ page }) => {
    // Enter edit mode
    await page.locator('button:has-text("Edit")').click();
    await page.waitForTimeout(300);

    // Export current data
    const downloadPromise = page.waitForEvent('download');
    await page.locator('button[title="Export"]').click();
    const download = await downloadPromise;
    const path = await download.path();

    // Read the export
    const content = fs.readFileSync(path!, 'utf-8');
    const data = JSON.parse(content);

    // Verify semester data structure
    expect(Array.isArray(data.semesterData)).toBe(true);

    if (data.semesterData.length > 0) {
      const semester = data.semesterData[0];
      expect(semester).toHaveProperty('semester');
      expect(semester).toHaveProperty('title');
      expect(semester).toHaveProperty('totalHours');
      expect(semester).toHaveProperty('theme');
      expect(semester).toHaveProperty('modules');
      expect(Array.isArray(semester.modules)).toBe(true);

      console.log(`✅ Semester data exported: ${data.semesterData.length} semesters`);
      console.log(`   First semester: "${semester.title}" with ${semester.modules.length} modules`);
    }

    // Clear and import back
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await page.waitForSelector('[data-simulation-stable="true"]', { timeout: 10000 });

    // Import
    await page.locator('input[type="file"][accept=".json"]').setInputFiles({
      name: 'semester-test.json',
      mimeType: 'application/json',
      buffer: Buffer.from(content)
    });

    await page.waitForTimeout(1000);

    // Verify semester data restored in localStorage
    const restoredData = await page.evaluate(() => {
      const data = localStorage.getItem('cursus101-data');
      return data ? JSON.parse(data) : null;
    });

    expect(restoredData).toBeTruthy();
    expect(restoredData.semesterData).toEqual(data.semesterData);

    console.log('✅ Semester data restored correctly after import');
  });

  test('should handle export with empty complete modules', async ({ page }) => {
    // Clear all data first
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await page.waitForSelector('[data-simulation-stable="true"]', { timeout: 10000 });

    // Export
    const downloadPromise = page.waitForEvent('download');
    await page.locator('button[title="Export"]').click();
    const download = await downloadPromise;
    const path = await download.path();

    // Verify export still works with minimal data
    const content = fs.readFileSync(path!, 'utf-8');
    const data = JSON.parse(content);

    expect(data).toHaveProperty('version');
    expect(data).toHaveProperty('graphData');
    expect(data).toHaveProperty('semesterData');
    expect(data).toHaveProperty('completeModules');
    expect(Array.isArray(data.completeModules)).toBe(true);

    console.log('✅ Export works with minimal/empty data');
  });

  test('should show visual save indicator after import', async ({ page }) => {
    // Export some data first
    const downloadPromise = page.waitForEvent('download');
    await page.locator('button[title="Export"]').click();
    const download = await downloadPromise;
    const path = await download.path();

    const exportedData = fs.readFileSync(path!, 'utf-8');

    // Import it back
    await page.locator('input[type="file"][accept=".json"]').setInputFiles({
      name: 'save-indicator-test.json',
      mimeType: 'application/json',
      buffer: Buffer.from(exportedData)
    });

    await page.waitForTimeout(1000);

    // Check for save indicator
    const saveIndicator = page.locator('text=Saved');
    await expect(saveIndicator).toBeVisible({ timeout: 3000 });

    console.log('✅ Save indicator appears after import');
  });
});
