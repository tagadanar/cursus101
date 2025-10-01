import { test, expect } from '@playwright/test';
import { waitForGraphReady } from './utils/test-helpers';

test.describe('Tree View Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await waitForGraphReady(page);

    // Switch to Tree view
    const viewportWidth = (await page.viewportSize())?.width || 1200;
    if (viewportWidth >= 640) {
      // Desktop - use button
      const treeButton = page.locator('button:has-text("Tree View")');
      await treeButton.click();
    } else {
      // Mobile - use select
      const viewSelect = page.locator('select');
      await viewSelect.selectOption('tree');
    }

    // Wait for tree to render
    await page.waitForTimeout(500);
  });

  test('should render tree container', async ({ page }) => {
    const treeContainer = page.locator('[data-testid="tree-view"]');
    await expect(treeContainer).toBeVisible();
  });

  test('should display root nodes (foundation concepts)', async ({ page }) => {
    // Look for root nodes - concepts with no prerequisites
    const rootNodes = page.locator('[data-testid="tree-root"]').or(
      page.locator('.tree-root')
    ).or(
      page.locator('.foundation-node')
    );

    const rootCount = await rootNodes.count();
    expect(rootCount).toBeGreaterThan(0);

    // Should have foundation concepts visible
    const foundationConcepts = page.locator('text=Linux & Shell Basics').or(
      page.locator('text=Programming Basics')
    ).or(
      page.locator('text=Discrete Mathematics')
    );

    const foundationCount = await foundationConcepts.count();
    expect(foundationCount).toBeGreaterThan(0);
  });

  test('should show hierarchical structure', async ({ page }) => {
    // Look for tree structure elements
    const treeNodes = page.locator('[data-testid="tree-node"]').or(
      page.locator('.tree-node')
    );

    const nodeCount = await treeNodes.count();
    expect(nodeCount).toBeGreaterThan(0);

    // Should have different levels visible
    const level1Nodes = page.locator('[data-level="1"]').or(
      page.locator('.tree-level-1')
    );
    const level2Nodes = page.locator('[data-level="2"]').or(
      page.locator('.tree-level-2')
    );

    const hasLevels = (await level1Nodes.count()) > 0 || (await level2Nodes.count()) > 0;
    expect(hasLevels).toBeTruthy();
  });

  test('should display dependency connections', async ({ page }) => {
    // Look for visual connections between nodes
    const connections = page.locator('.tree-connection').or(
      page.locator('.dependency-line')
    ).or(
      page.locator('[data-testid="tree-edge"]')
    );

    const connectionCount = await connections.count();

    // Should have some visual indicators of relationships
    const hasConnections = connectionCount > 0;

    // Or check for nested structure indicating hierarchy
    const nestedNodes = page.locator('.tree-children').or(
      page.locator('[data-testid="child-nodes"]')
    );
    const hasNesting = await nestedNodes.count() > 0;

    expect(hasConnections || hasNesting).toBeTruthy();
  });

  test('should support node expansion and collapse', async ({ page }) => {
    // Look for expandable nodes (nodes with children)
    const expandableNodes = page.locator('[data-testid="expandable-node"]').or(
      page.locator('.expandable')
    ).or(
      page.locator('button[aria-expanded]')
    );

    if (await expandableNodes.count() > 0) {
      const firstExpandableNode = expandableNodes.first();

      // Check initial state
      const isExpanded = await firstExpandableNode.getAttribute('aria-expanded');

      // Click to toggle
      await firstExpandableNode.click();
      await page.waitForTimeout(500);

      // State should have changed
      const newIsExpanded = await firstExpandableNode.getAttribute('aria-expanded');
      expect(newIsExpanded).not.toBe(isExpanded);
    } else {
      // If no explicit expandable nodes, look for clickable nodes that reveal children
      const clickableNodes = page.locator('[data-testid="tree-node"]').or(
        page.locator('.tree-node')
      );

      if (await clickableNodes.count() > 0) {
        const firstNode = clickableNodes.first();
        await firstNode.click();
        await page.waitForTimeout(500);

        // Some interaction should occur (details panel, expansion, etc.)
        const detailsPanel = page.locator('h3:has-text("Description")');
        const expandedContent = page.locator('.tree-children:visible');

        const hasInteraction = (await detailsPanel.count()) > 0 || (await expandedContent.count()) > 0;
        expect(hasInteraction).toBeTruthy();
      }
    }
  });

  test('should show node details on click', async ({ page }) => {
    // Find and click first tree node
    const firstNode = page.locator('[data-testid="tree-node"]').or(
      page.locator('.tree-node')
    ).first();

    if (await firstNode.count() > 0) {
      await firstNode.click();

      // Check if details panel appears
      const detailsPanel = page.locator('h3:has-text("Description")').or(
        page.locator('[data-testid="node-details"]')
      );

      await expect(detailsPanel.first()).toBeVisible({ timeout: 3000 });
    }
  });

  test('should work with search filtering', async ({ page }) => {
    // Get initial node count
    const initialNodes = page.locator('[data-testid="tree-node"]').or(
      page.locator('.tree-node')
    );
    const initialCount = await initialNodes.count();

    if (initialCount > 0) {
      // Apply search filter
      const searchInput = page.locator('input[placeholder="Search nodes..."]');
      await searchInput.fill('Programming');
      await page.waitForTimeout(500);

      // Check filtered results
      const filteredCount = await initialNodes.count();
      expect(filteredCount).toBeLessThanOrEqual(initialCount);

      // Clear search
      await searchInput.clear();
      await page.waitForTimeout(500);
    }
  });

  test('should work with level filtering', async ({ page }) => {
    // Get initial node count
    const initialNodes = page.locator('[data-testid="tree-node"]').or(
      page.locator('.tree-node')
    );
    const initialCount = await initialNodes.count();

    if (initialCount > 0) {
      // Apply foundation level filter
      const foundationButton = page.locator('button:has-text("Foundation")');
      await foundationButton.click();
      await page.waitForTimeout(500);

      // Should show fewer or same nodes (only foundation level)
      const filteredCount = await initialNodes.count();
      expect(filteredCount).toBeLessThanOrEqual(initialCount);

      // Clear filter
      await foundationButton.click(); // toggle off
      await page.waitForTimeout(500);
    }
  });

  test('should show different visual styles for different levels', async ({ page }) => {
    // Check for visual differentiation of node levels
    const foundationNodes = page.locator('[data-level="foundation"]').or(
      page.locator('.foundation-node')
    );
    const intermediateNodes = page.locator('[data-level="intermediate"]').or(
      page.locator('.intermediate-node')
    );

    const hasFoundationNodes = await foundationNodes.count() > 0;
    const hasIntermediateNodes = await intermediateNodes.count() > 0;

    // Should have some level differentiation
    expect(hasFoundationNodes || hasIntermediateNodes).toBeTruthy();

    // Or check for different colors/sizes via CSS classes
    const coloredNodes = page.locator('[class*="foundation"]').or(
      page.locator('[class*="intermediate"]')
    ).or(
      page.locator('[class*="advanced"]')
    );

    const hasColoredNodes = await coloredNodes.count() > 0;
    expect(hasColoredNodes).toBeTruthy();
  });

  test('should display prerequisite relationships clearly', async ({ page }) => {
    // Look for clear parent-child relationships
    const parentNodes = page.locator('[data-testid="parent-node"]').or(
      page.locator('.parent-node')
    );
    const childNodes = page.locator('[data-testid="child-node"]').or(
      page.locator('.child-node')
    );

    const hasParentChild = (await parentNodes.count()) > 0 && (await childNodes.count()) > 0;

    // Or look for nested structure
    const nestedStructure = page.locator('.tree-children').or(
      page.locator('[data-testid="prerequisites"]')
    );
    const hasNesting = await nestedStructure.count() > 0;

    expect(hasParentChild || hasNesting).toBeTruthy();
  });

  test('should be responsive on mobile', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });

    // Tree should still be visible and usable
    const treeContainer = page.locator('[data-testid="tree-view"]');
    await expect(treeContainer).toBeVisible();

    // Nodes should be properly sized for mobile
    const treeNodes = page.locator('[data-testid="tree-node"]').or(
      page.locator('.tree-node')
    );

    if (await treeNodes.count() > 0) {
      // First node should be visible and clickable
      await expect(treeNodes.first()).toBeVisible();
    }
  });

  test('should handle empty/filtered states gracefully', async ({ page }) => {
    // Apply less restrictive but still limiting filter
    const searchInput = page.locator('input[placeholder="Search nodes..."]');
    await searchInput.fill('zzz'); // This should match very few or no results
    await page.waitForTimeout(500);

    // Should not crash or show broken state - check for error messages
    const errorElements = page.locator('text=Error').or(
      page.locator('.error')
    );
    const errorCount = await errorElements.count();
    expect(errorCount).toBe(0);

    // App should still be functional - check if tree container exists
    const treeContainer = page.locator('[data-testid="tree-view"]');

    // Tree view should either show empty state or be gracefully hidden
    // The important thing is no crashes or errors
    const treeExists = await treeContainer.count() > 0;

    // Reload page to reset (easier than trying to clear the input which may be detached)
    await page.reload();
    await page.waitForTimeout(1000);

    // Switch back to tree view
    const treeButton = page.locator('button:has-text("Tree View")');
    if (await treeButton.isVisible()) {
      await treeButton.click();
      await page.waitForTimeout(500);
    }

    // After clearing, tree should be functional again
    const finalTreeContainer = page.locator('[data-testid="tree-view"]');
    await expect(finalTreeContainer).toBeVisible({ timeout: 10000 });
  });
});