import { test, expect } from '@playwright/test';
import { waitForGraphReady, clickNodeAndWaitForDetails, hoverNodeAndWaitForTooltip } from './utils/test-helpers';

test.describe('Graph Visualization Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    // Wait for the graph to be fully rendered and stable
    await waitForGraphReady(page);
  });

  test('should render the graph SVG element', async ({ page }) => {
    const svg = page.locator('svg.graph-svg');
    await expect(svg).toBeVisible();

    // Check SVG has proper dimensions
    const width = await svg.getAttribute('width');
    const height = await svg.getAttribute('height');
    expect(Number(width)).toBeGreaterThan(0);
    expect(Number(height)).toBeGreaterThan(0);
  });

  test('should render graph nodes', async ({ page }) => {
    // Check that nodes exist
    const nodes = page.locator('circle.node-circle');
    const nodeCount = await nodes.count();
    expect(nodeCount).toBeGreaterThan(0);

    // Check first node has proper attributes
    const firstNode = nodes.first();
    await expect(firstNode).toHaveAttribute('r'); // radius
    await expect(firstNode).toHaveAttribute('fill'); // color
  });

  test('should render node labels', async ({ page }) => {
    const labels = page.locator('text.node-label');
    const labelCount = await labels.count();
    expect(labelCount).toBeGreaterThan(0);

    // Check first label has text content
    const firstLabel = labels.first();
    const labelText = await firstLabel.textContent();
    expect(labelText).toBeTruthy();
    expect(labelText!.length).toBeGreaterThan(0);
  });

  test('should render edges between nodes', async ({ page }) => {
    const edges = page.locator('line.edge-path');
    const edgeCount = await edges.count();
    expect(edgeCount).toBeGreaterThan(0);

    // Check first edge has proper attributes
    const firstEdge = edges.first();
    await expect(firstEdge).toHaveAttribute('x1');
    await expect(firstEdge).toHaveAttribute('y1');
    await expect(firstEdge).toHaveAttribute('x2');
    await expect(firstEdge).toHaveAttribute('y2');
  });

  test('should display node details on click', async ({ page }) => {
    // Use helper function to click node and wait for details
    await clickNodeAndWaitForDetails(page);

    // Check node details panel appears
    const nodeDetails = page.locator('h2').filter({ hasText: /Linux|Programming|Mathematics|HTML/ });
    await expect(nodeDetails).toBeVisible();

    // Check close button exists (X button in the gradient header)
    const closeButton = page.locator('.bg-gradient-to-r button:has(svg)').first();
    await expect(closeButton).toBeVisible();

    // Check details contain expected sections
    const descriptionSection = page.locator('h3:has-text("Description")');
    await expect(descriptionSection).toBeVisible();
  });

  test('should close node details when X button clicked', async ({ page }) => {
    // Click node and wait for details to appear
    await clickNodeAndWaitForDetails(page);

    // Find and click close button (X button in the gradient header)
    const closeButton = page.locator('.bg-gradient-to-r button:has(svg)').first();
    await closeButton.click();

    // Check details panel is hidden
    const descriptionSection = page.locator('h3:has-text("Description")');
    await expect(descriptionSection).not.toBeVisible();
  });

  test('should handle node hover showing tooltip', async ({ page }) => {
    // Use helper function to hover and wait for tooltip
    await hoverNodeAndWaitForTooltip(page);

    // Check tooltip appears
    const tooltip = page.locator('.tooltip');
    await expect(tooltip).toBeVisible();

    // Move away from node
    await page.mouse.move(0, 0);

    // Tooltip should disappear
    await expect(tooltip).not.toBeVisible();
  });

  test('should highlight node connections on selection', async ({ page }) => {
    // Wait for nodes
    await page.waitForSelector('circle.node-circle', { timeout: 10000 });

    // Click on a node
    const targetNode = page.locator('circle.node-circle').nth(1);
    await targetNode.click();

    // Wait for highlight effect
    await page.waitForTimeout(500);

    // Check that some nodes are dimmed
    const dimmedNodes = page.locator('circle.node-circle.dimmed');
    const dimmedCount = await dimmedNodes.count();

    // Check that some nodes are highlighted
    const highlightedNodes = page.locator('circle.node-circle.highlighted');
    const highlightedCount = await highlightedNodes.count();

    // At least the clicked node should be highlighted
    expect(highlightedCount).toBeGreaterThanOrEqual(1);
  });

  test('should allow dragging nodes', async ({ page }) => {
    // Wait for nodes
    await page.waitForSelector('circle.node-circle', { timeout: 10000 });

    // Get initial position of first node
    const firstNode = page.locator('circle.node-circle').first();
    const initialBox = await firstNode.boundingBox();
    expect(initialBox).toBeTruthy();

    // Drag the node
    await firstNode.hover();
    await page.mouse.down();
    await page.mouse.move(initialBox!.x + 100, initialBox!.y + 100);
    await page.mouse.up();

    // Wait for animation
    await page.waitForTimeout(500);

    // Check position changed
    const finalBox = await firstNode.boundingBox();
    expect(finalBox).toBeTruthy();

    // Position should have changed
    expect(Math.abs(finalBox!.x - initialBox!.x)).toBeGreaterThan(10);
  });

  test('should support zoom functionality', async ({ page }) => {
    // Wait for SVG
    await page.waitForSelector('svg.graph-svg', { timeout: 10000 });

    // Get initial state
    const svg = page.locator('svg.graph-svg');
    const container = svg.locator('g').first();

    // Simulate zoom in with mouse wheel
    await svg.hover();
    await page.mouse.wheel(0, -100);

    // Wait for zoom animation
    await page.waitForTimeout(500);

    // Check transform attribute changed
    const transform = await container.getAttribute('transform');
    expect(transform).toContain('scale');
  });

  test('should clear selection when clicking background', async ({ page }) => {
    // Wait for nodes
    await page.waitForSelector('circle.node-circle', { timeout: 10000 });

    // Click on a node
    const firstNode = page.locator('circle.node-circle').first();
    await firstNode.click();

    // Wait for details panel
    await page.waitForSelector('h3:has-text("Description")', { timeout: 5000 });

    // Click on SVG background
    const svg = page.locator('svg.graph-svg');
    await svg.click({ position: { x: 10, y: 10 } });

    // Details panel should be hidden
    const descriptionSection = page.locator('h3:has-text("Description")');
    await expect(descriptionSection).not.toBeVisible();
  });
});