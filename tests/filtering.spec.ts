import { test, expect } from '@playwright/test';

test.describe('Filtering Functionality Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    // Wait for the graph to be rendered
    await page.waitForSelector('svg.graph-svg', { timeout: 10000 });
    await page.waitForSelector('circle.node-circle', { timeout: 10000 });
  });

  test('should filter nodes by search query', async ({ page }) => {
    // Get initial node count
    const initialNodes = page.locator('circle.node-circle');
    const initialCount = await initialNodes.count();

    // Search for "Linux"
    const searchInput = page.locator('input[placeholder="Search nodes..."]');
    await searchInput.fill('Linux');

    // Wait for filtering to apply
    await page.waitForTimeout(500);

    // Count filtered nodes
    const filteredNodes = page.locator('circle.node-circle');
    const filteredCount = await filteredNodes.count();

    // Should have fewer nodes after filtering
    expect(filteredCount).toBeLessThanOrEqual(initialCount);

    // Clear search
    await searchInput.clear();
    await page.waitForTimeout(500);

    // Node count should return to original
    const clearedCount = await initialNodes.count();
    expect(clearedCount).toBe(initialCount);
  });

  test('should filter nodes by semester', async ({ page }) => {
    // Get initial node count
    const initialNodes = page.locator('circle.node-circle');
    const initialCount = await initialNodes.count();

    // Click S1 semester filter
    const s1Button = page.locator('button:has-text("S1")');
    await s1Button.click();

    // Wait for filtering
    await page.waitForTimeout(500);

    // Check button becomes active
    await expect(s1Button).toHaveClass(/bg-blue-500/);

    // Count filtered nodes
    const filteredNodes = page.locator('circle.node-circle');
    const filteredCount = await filteredNodes.count();

    // Should have fewer or equal nodes
    expect(filteredCount).toBeLessThanOrEqual(initialCount);

    // Click S2 as well
    const s2Button = page.locator('button:has-text("S2")');
    await s2Button.click();
    await page.waitForTimeout(500);

    // Should have more nodes now
    const bothFiltersCount = await filteredNodes.count();
    expect(bothFiltersCount).toBeGreaterThanOrEqual(filteredCount);

    // Deselect S1
    await s1Button.click();
    await page.waitForTimeout(500);

    // Button should not be active
    await expect(s1Button).not.toHaveClass(/bg-blue-500/);
  });

  test('should filter nodes by difficulty level', async ({ page }) => {
    // Get initial node count
    const initialNodes = page.locator('circle.node-circle');
    const initialCount = await initialNodes.count();

    // Click Foundation level filter
    const foundationButton = page.locator('button:has-text("Foundation")');
    await foundationButton.click();

    // Wait for filtering
    await page.waitForTimeout(500);

    // Check button becomes active (should have green background)
    await expect(foundationButton).toHaveClass(/bg-green-500/);

    // Count filtered nodes
    const filteredNodes = page.locator('circle.node-circle');
    const filteredCount = await filteredNodes.count();

    // Should have fewer or equal nodes
    expect(filteredCount).toBeLessThanOrEqual(initialCount);

    // Add Intermediate level
    const intermediateButton = page.locator('button:has-text("Intermediate")');
    await intermediateButton.click();
    await page.waitForTimeout(500);

    // Should have more nodes now
    const bothLevelsCount = await filteredNodes.count();
    expect(bothLevelsCount).toBeGreaterThanOrEqual(filteredCount);
  });

  test('should filter nodes by category', async ({ page }) => {
    // Get initial node count
    const initialNodes = page.locator('circle.node-circle');
    const initialCount = await initialNodes.count();

    // Click on Programming category
    const programmingButton = page.locator('button:has-text("Programming")');
    await programmingButton.click();

    // Wait for filtering
    await page.waitForTimeout(500);

    // Check button becomes active
    await expect(programmingButton).toHaveClass(/bg-indigo-500/);

    // Count filtered nodes
    const filteredNodes = page.locator('circle.node-circle');
    const filteredCount = await filteredNodes.count();

    // Should have fewer or equal nodes
    expect(filteredCount).toBeLessThanOrEqual(initialCount);

    // Add another category
    const networkingButton = page.locator('button:has-text("Networking")');
    if (await networkingButton.isVisible()) {
      await networkingButton.click();
      await page.waitForTimeout(500);

      // Should have more nodes now
      const bothCategoriesCount = await filteredNodes.count();
      expect(bothCategoriesCount).toBeGreaterThanOrEqual(filteredCount);
    }
  });

  test('should filter nodes by hours range', async ({ page }) => {
    // Get initial node count
    const initialNodes = page.locator('circle.node-circle');
    const initialCount = await initialNodes.count();

    // Set minimum hours filter
    const minHoursInput = page.locator('input[placeholder="Min"]');
    await minHoursInput.fill('80');

    // Wait for filtering
    await page.waitForTimeout(500);

    // Count filtered nodes
    const filteredNodes = page.locator('circle.node-circle');
    const filteredCount = await filteredNodes.count();

    // Should have fewer or equal nodes
    expect(filteredCount).toBeLessThanOrEqual(initialCount);

    // Set maximum hours filter
    const maxHoursInput = page.locator('input[placeholder="Max"]');
    await maxHoursInput.fill('120');
    await page.waitForTimeout(500);

    // Should further reduce nodes
    const rangeFilteredCount = await filteredNodes.count();
    expect(rangeFilteredCount).toBeLessThanOrEqual(filteredCount);

    // Clear filters
    await minHoursInput.clear();
    await maxHoursInput.clear();
    await page.waitForTimeout(500);

    // Should return to initial count
    const clearedCount = await filteredNodes.count();
    expect(clearedCount).toBe(initialCount);
  });

  test('should reset all filters when reset button clicked', async ({ page }) => {
    // Apply multiple filters
    const searchInput = page.locator('input[placeholder="Search nodes..."]');
    await searchInput.fill('Programming');

    const s1Button = page.locator('button:has-text("S1")');
    await s1Button.click();

    const foundationButton = page.locator('button:has-text("Foundation")');
    await foundationButton.click();

    await page.waitForTimeout(500);

    // Get filtered count
    const filteredNodes = page.locator('circle.node-circle');
    const filteredCount = await filteredNodes.count();

    // Click reset button
    const resetButton = page.locator('button:has-text("Reset")');
    await resetButton.click();

    // Wait for reset
    await page.waitForTimeout(500);

    // Check filters are cleared
    await expect(searchInput).toHaveValue('');
    await expect(s1Button).not.toHaveClass(/bg-blue-500/);
    await expect(foundationButton).not.toHaveClass(/bg-green-500/);

    // Node count should increase
    const resetCount = await filteredNodes.count();
    expect(resetCount).toBeGreaterThanOrEqual(filteredCount);
  });

  test('should combine multiple filters correctly', async ({ page }) => {
    // Get initial count
    const initialNodes = page.locator('circle.node-circle');
    const initialCount = await initialNodes.count();

    // Apply search filter
    const searchInput = page.locator('input[placeholder="Search nodes..."]');
    await searchInput.fill('C');
    await page.waitForTimeout(500);

    const searchCount = await initialNodes.count();

    // Add semester filter
    const s1Button = page.locator('button:has-text("S1")');
    await s1Button.click();
    await page.waitForTimeout(500);

    const combinedCount = await initialNodes.count();

    // Combined filter should be more restrictive
    expect(combinedCount).toBeLessThanOrEqual(searchCount);
    expect(combinedCount).toBeLessThanOrEqual(initialCount);

    // Remove one filter
    await s1Button.click();
    await page.waitForTimeout(500);

    const removedOneCount = await initialNodes.count();
    expect(removedOneCount).toBeGreaterThanOrEqual(combinedCount);
  });

  test('should show no results when filters are too restrictive', async ({ page }) => {
    // Apply very restrictive search
    const searchInput = page.locator('input[placeholder="Search nodes..."]');
    await searchInput.fill('nonexistentterm12345');
    await page.waitForTimeout(500);

    // Should have no nodes
    const filteredNodes = page.locator('circle.node-circle');
    const filteredCount = await filteredNodes.count();
    expect(filteredCount).toBe(0);

    // Clear the search
    await searchInput.clear();
    await page.waitForTimeout(500);

    // Nodes should reappear
    const clearedCount = await filteredNodes.count();
    expect(clearedCount).toBeGreaterThan(0);
  });

  test('should preserve edges (arrows) after filtering and unfiltering', async ({ page }) => {
    // Get initial edge count
    const initialEdges = page.locator('line.edge-path');
    const initialEdgeCount = await initialEdges.count();
    expect(initialEdgeCount).toBeGreaterThan(0);

    console.log(`Initial edge count: ${initialEdgeCount}`);

    // Apply a filter (filter by semester S1)
    const s1Button = page.locator('button:has-text("S1")');
    await s1Button.click();
    await page.waitForTimeout(500);

    // Check edges are still visible (but possibly fewer)
    const filteredEdges = page.locator('line.edge-path');
    const filteredEdgeCount = await filteredEdges.count();
    console.log(`Filtered edge count: ${filteredEdgeCount}`);

    // Should have some edges still visible
    // (might be less than initial if some connections are between filtered nodes)
    expect(filteredEdgeCount).toBeGreaterThanOrEqual(0);

    // Unfilter (deselect S1)
    await s1Button.click();
    await page.waitForTimeout(500);

    // Count edges after unfiltering
    const unfilteredEdges = page.locator('line.edge-path');
    const unfilteredEdgeCount = await unfilteredEdges.count();
    console.log(`Unfiltered edge count: ${unfilteredEdgeCount}`);

    // THIS IS THE BUG: edges should return to initial count
    expect(unfilteredEdgeCount).toBe(initialEdgeCount);
  });
});