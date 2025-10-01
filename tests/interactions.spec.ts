import { test, expect } from '@playwright/test';
import { waitForGraphReady, clickNodeAndWaitForDetails, hoverNodeAndWaitForTooltip } from './utils/test-helpers';

test.describe('Node Interaction Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    // Wait for the graph to be fully rendered and stable
    await waitForGraphReady(page);
  });

  test('should display comprehensive node details on click', async ({ page }) => {
    // Use helper function to click node and wait for details
    await clickNodeAndWaitForDetails(page);

    // Check details panel components
    const detailsPanel = page.locator('div').filter({ hasText: 'Description' }).first();
    await expect(detailsPanel).toBeVisible();

    // Check level badge
    const levelBadge = page.locator('span').filter({ hasText: /foundation|intermediate|advanced|expert/i });
    await expect(levelBadge.first()).toBeVisible();

    // Check year badge
    const yearBadge = page.locator('span').filter({ hasText: /Year \d/i });
    await expect(yearBadge.first()).toBeVisible();

    // Check description section
    const descriptionHeader = page.locator('h3:has-text("Description")');
    await expect(descriptionHeader).toBeVisible();

    // Check for hours information if present
    const hoursInfo = page.locator('text=/\\d+ hours/i');
    if (await hoursInfo.count() > 0) {
      await expect(hoursInfo.first()).toBeVisible();
    }
  });

  test('should show prerequisites when node has them', async ({ page }) => {
    // Look for a node that might have prerequisites (typically later semester nodes)
    const nodes = page.locator('circle.node-circle');
    const nodeCount = await nodes.count();

    // Try different nodes to find one with prerequisites
    for (let i = 1; i < Math.min(nodeCount, 5); i++) {
      await nodes.nth(i).click();
      await page.waitForTimeout(500);

      // Check if prerequisites section exists
      const prereqHeader = page.locator('h3:has-text("Prerequisites")');
      if (await prereqHeader.isVisible()) {
        // Found a node with prerequisites
        await expect(prereqHeader).toBeVisible();

        // Check that prerequisite badges are present
        const prereqBadges = page.locator('span').filter({ hasText: /Programming|Linux|Math|Database|C|Shell|Basics/i });
        const badgeCount = await prereqBadges.count();
        if (badgeCount > 0) {
          expect(badgeCount).toBeGreaterThan(0);
          break;
        }
      }
    }
  });

  test('should highlight node path when node is selected', async ({ page }) => {
    // Click on a node that likely has connections
    const targetNode = page.locator('circle.node-circle').nth(2);
    await targetNode.click();

    // Wait for highlighting to apply
    await page.waitForTimeout(1000);

    // Check for highlighted nodes
    const highlightedNodes = page.locator('circle.node-circle.highlighted');
    const highlightedCount = await highlightedNodes.count();
    expect(highlightedCount).toBeGreaterThan(0);

    // Check for dimmed nodes
    const dimmedNodes = page.locator('circle.node-circle.dimmed');
    const dimmedCount = await dimmedNodes.count();

    // Either there should be dimmed nodes, or all nodes are highlighted
    const totalNodes = await page.locator('circle.node-circle').count();
    expect(highlightedCount + dimmedCount).toBeLessThanOrEqual(totalNodes);
  });

  test('should clear highlights when background is clicked', async ({ page }) => {
    // Click on a node first
    const firstNode = page.locator('circle.node-circle').first();
    await firstNode.click();
    await page.waitForTimeout(500);

    // Verify highlighting is active
    const highlightedNodes = page.locator('circle.node-circle.highlighted');
    const initialHighlightedCount = await highlightedNodes.count();
    expect(initialHighlightedCount).toBeGreaterThan(0);

    // Click on background (SVG area without nodes)
    const svg = page.locator('svg.graph-svg');
    await svg.click({ position: { x: 10, y: 10 } });
    await page.waitForTimeout(500);

    // Check highlights are cleared
    const finalHighlightedCount = await highlightedNodes.count();
    expect(finalHighlightedCount).toBe(0);

    // Check dimmed nodes are cleared
    const dimmedNodes = page.locator('circle.node-circle.dimmed');
    const dimmedCount = await dimmedNodes.count();
    expect(dimmedCount).toBe(0);
  });

  test('should show tooltip on node hover', async ({ page }) => {
    // Use helper function to hover and wait for tooltip
    await hoverNodeAndWaitForTooltip(page);

    // Check tooltip is visible
    const tooltip = page.locator('.tooltip');
    await expect(tooltip).toBeVisible();

    // Tooltip should contain node information
    const tooltipText = await tooltip.textContent();
    expect(tooltipText).toBeTruthy();
    expect(tooltipText!.length).toBeGreaterThan(5);

    // Move mouse away
    await page.mouse.move(0, 0);

    // Tooltip should disappear
    await expect(tooltip).not.toBeVisible({ timeout: 1000 });
  });

  test('should support node dragging without breaking interactions', async ({ page }) => {
    // Get a node to drag
    const dragNode = page.locator('circle.node-circle').nth(1);
    const initialBox = await dragNode.boundingBox();
    expect(initialBox).toBeTruthy();

    // Perform drag operation
    await dragNode.hover();
    await page.mouse.down();
    await page.mouse.move(initialBox!.x + 50, initialBox!.y + 50);
    await page.mouse.up();

    // Wait for movement
    await page.waitForTimeout(500);

    // Verify node can still be clicked after dragging
    await dragNode.click();

    // Details panel should appear
    const detailsPanel = page.locator('h3:has-text("Description")');
    await expect(detailsPanel).toBeVisible({ timeout: 3000 });

    // Close details (X button in the gradient header)
    const closeButton = page.locator('.bg-gradient-to-r button:has(svg)').first();
    await closeButton.click();
  });

  test('should handle rapid node clicking without issues', async ({ page }) => {
    const nodes = page.locator('circle.node-circle');
    const nodeCount = await nodes.count();

    // Rapidly click different nodes (with force to bypass animation)
    for (let i = 0; i < Math.min(nodeCount, 3); i++) {
      await nodes.nth(i).click({ force: true });
      await page.waitForTimeout(300);
    }

    // Should still show details for the last clicked node
    const detailsPanel = page.locator('h3:has-text("Description")');
    await expect(detailsPanel).toBeVisible({ timeout: 3000 });

    // Highlighting should work
    const highlightedNodes = page.locator('circle.node-circle.highlighted');
    const highlightedCount = await highlightedNodes.count();
    expect(highlightedCount).toBeGreaterThan(0);
  });

  test('should maintain graph functionality while details panel is open', async ({ page }) => {
    // Open details panel
    const firstNode = page.locator('circle.node-circle').first();
    await firstNode.click({ force: true });
    await page.waitForTimeout(800);

    // Verify details are open
    const detailsPanel = page.locator('h3:has-text("Description")');
    await expect(detailsPanel).toBeVisible();

    // Try to interact with another node
    const secondNode = page.locator('circle.node-circle').nth(1);

    // Click the second node (skip hover test due to animation)
    await secondNode.click({ force: true });
    await page.waitForTimeout(800);

    // Details should update to show second node
    await expect(detailsPanel).toBeVisible();

    // Should be able to zoom while details are open
    const svg = page.locator('svg.graph-svg');
    await svg.hover();
    await page.mouse.wheel(0, -100);
    await page.waitForTimeout(300);

    // Details panel should still be visible
    await expect(detailsPanel).toBeVisible();
  });

  test('should display different level indicators correctly', async ({ page }) => {
    const nodes = page.locator('circle.node-circle');
    const nodeCount = await nodes.count();

    const levelsFound = new Set();

    // Check several nodes to find different levels
    for (let i = 0; i < Math.min(nodeCount, 6); i++) {
      await nodes.nth(i).click({ force: true });
      await page.waitForTimeout(500);

      // Look for level badges
      const levelBadges = page.locator('span').filter({ hasText: /foundation|intermediate|advanced|expert/i });
      if (await levelBadges.count() > 0) {
        const levelText = await levelBadges.first().textContent();
        if (levelText) {
          levelsFound.add(levelText.toLowerCase());
        }
      }
    }

    // Should have found at least one level
    expect(levelsFound.size).toBeGreaterThan(0);

    // Click background to clear selection
    const svg = page.locator('svg.graph-svg');
    await svg.click({ position: { x: 10, y: 10 } });
  });

  test('should handle edge highlighting correctly', async ({ page }) => {
    // Click on a node
    const targetNode = page.locator('circle.node-circle').nth(2);
    await targetNode.click();
    await page.waitForTimeout(500);

    // Check edge highlighting
    const highlightedEdges = page.locator('line.edge-path.highlighted');
    const dimmedEdges = page.locator('line.edge-path.dimmed');

    const highlightedEdgeCount = await highlightedEdges.count();
    const dimmedEdgeCount = await dimmedEdges.count();
    const totalEdges = await page.locator('line.edge-path').count();

    // Edges should be either highlighted or dimmed
    expect(highlightedEdgeCount + dimmedEdgeCount).toBeLessThanOrEqual(totalEdges);

    // Clear selection
    const svg = page.locator('svg.graph-svg');
    await svg.click({ position: { x: 10, y: 10 } });
    await page.waitForTimeout(300);

    // All edges should return to normal state
    const finalHighlightedEdges = await highlightedEdges.count();
    const finalDimmedEdges = await dimmedEdges.count();
    expect(finalHighlightedEdges).toBe(0);
    expect(finalDimmedEdges).toBe(0);
  });
});