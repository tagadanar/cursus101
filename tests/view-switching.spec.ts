import { test, expect } from '@playwright/test';
import { waitForGraphReady } from './utils/test-helpers';

test.describe('View Switching Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await waitForGraphReady(page);
  });

  test('should switch between all three views', async ({ page }) => {
    const viewportWidth = (await page.viewportSize())?.width || 1200;

    // Start with graph view (default)
    const graphSvg = page.locator('svg.graph-svg');
    await expect(graphSvg).toBeVisible();

    if (viewportWidth >= 640) {
      // Desktop - use buttons

      // Switch to Timeline
      const timelineButton = page.locator('button:has-text("Timeline")');
      await timelineButton.click();
      await page.waitForTimeout(500);

      const timelineContainer = page.locator('[data-testid="timeline-view"]');
      await expect(timelineContainer).toBeVisible();
      await expect(graphSvg).not.toBeVisible();

      // Switch to Tree View
      const treeButton = page.locator('button:has-text("Tree View")');
      await treeButton.click();
      await page.waitForTimeout(500);

      const treeContainer = page.locator('[data-testid="tree-view"]');
      await expect(treeContainer).toBeVisible();
      await expect(timelineContainer).not.toBeVisible();

      // Switch back to Graph View
      const graphButton = page.locator('button:has-text("Graph View")');
      await graphButton.click();
      await page.waitForTimeout(500);

      await expect(graphSvg).toBeVisible();
      await expect(treeContainer).not.toBeVisible();

    } else {
      // Mobile - use select
      const viewSelect = page.locator('select');

      // Switch to Timeline
      await viewSelect.selectOption('timeline');
      await page.waitForTimeout(500);

      const timelineContainer = page.locator('[data-testid="timeline-view"]');
      await expect(timelineContainer).toBeVisible();

      // Switch to Tree
      await viewSelect.selectOption('tree');
      await page.waitForTimeout(500);

      const treeContainer = page.locator('[data-testid="tree-view"]');
      await expect(treeContainer).toBeVisible();

      // Switch back to Graph
      await viewSelect.selectOption('graph');
      await page.waitForTimeout(500);

      await expect(graphSvg).toBeVisible();
    }
  });

  test('should maintain view state during filtering', async ({ page }) => {
    const viewportWidth = (await page.viewportSize())?.width || 1200;

    // Switch to timeline view
    if (viewportWidth >= 640) {
      const timelineButton = page.locator('button:has-text("Timeline")');
      await timelineButton.click();
    } else {
      const viewSelect = page.locator('select');
      await viewSelect.selectOption('timeline');
    }

    await page.waitForTimeout(500);

    // Verify timeline is visible
    const timelineContainer = page.locator('[data-testid="timeline-view"]');
    await expect(timelineContainer).toBeVisible();

    // Apply a filter
    const searchInput = page.locator('input[placeholder="Search nodes..."]');
    await searchInput.fill('Linux');
    await page.waitForTimeout(500);

    // Timeline should still be visible (view mode preserved)
    await expect(timelineContainer).toBeVisible();

    // Clear filter
    await searchInput.clear();
    await page.waitForTimeout(500);

    // Should still be in timeline view
    await expect(timelineContainer).toBeVisible();
  });

  test('should work on mobile viewport', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });

    // Mobile select should be visible
    const viewSelect = page.locator('select');
    await expect(viewSelect).toBeVisible();

    // Desktop buttons should be hidden
    const desktopButtons = page.locator('.hidden.sm\\:flex');
    await expect(desktopButtons).not.toBeVisible();

    // Test mobile view switching
    await viewSelect.selectOption('timeline');
    await page.waitForTimeout(500);

    const timelineContainer = page.locator('[data-testid="timeline-view"]');
    await expect(timelineContainer).toBeVisible();

    await viewSelect.selectOption('tree');
    await page.waitForTimeout(500);

    const treeContainer = page.locator('[data-testid="tree-view"]');
    await expect(treeContainer).toBeVisible();
  });
});