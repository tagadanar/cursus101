import { Page, expect } from '@playwright/test';

/**
 * Wait for D3.js force simulation to stabilize
 */
export async function waitForSimulationStable(page: Page, timeout = 10000) {
  await page.waitForFunction(() => {
    const svg = document.querySelector('svg.graph-svg');
    return svg && svg.getAttribute('data-simulation-stable') === 'true';
  }, undefined, { timeout });
}

/**
 * Wait for graph nodes to be rendered and stable
 */
export async function waitForGraphReady(page: Page, timeout = 10000) {
  // Wait for SVG to exist
  await page.waitForSelector('svg.graph-svg', { timeout });

  // Wait for nodes to be rendered
  await page.waitForSelector('circle.node-circle', { timeout });

  // Wait for simulation to stabilize
  await waitForSimulationStable(page, timeout);

  // Small additional wait for any remaining updates
  await page.waitForTimeout(200);
}

/**
 * Click a node and wait for details to appear
 */
export async function clickNodeAndWaitForDetails(page: Page, nodeIndex = 0) {
  // Ensure graph is ready first
  await waitForGraphReady(page);

  // Click the node
  const node = page.locator('circle.node-circle').nth(nodeIndex);
  await node.click();

  // Wait for details panel to appear
  await page.waitForSelector('h3:has-text("Description")', { timeout: 5000 });
}

/**
 * Apply search filter and wait for results
 */
export async function searchAndWait(page: Page, searchTerm: string) {
  const searchInput = page.locator('input[placeholder="Search nodes..."]');
  await searchInput.click();
  await searchInput.clear();
  await searchInput.fill(searchTerm);

  // Wait for filtering to apply (allow time for React state updates)
  await page.waitForTimeout(500);

  // Wait for graph to update
  await page.waitForFunction(() => {
    const svg = document.querySelector('svg.graph-svg');
    return svg && svg.getAttribute('data-simulation-stable') === 'true';
  }, undefined, { timeout: 5000 });
}

/**
 * Get node count after ensuring graph is stable
 */
export async function getStableNodeCount(page: Page) {
  await waitForGraphReady(page);
  return await page.locator('circle.node-circle').count();
}

/**
 * Clear all filters and wait for reset
 */
export async function clearFiltersAndWait(page: Page) {
  const resetButton = page.locator('button:has-text("Reset")');
  await resetButton.click();

  // Wait for filters to be cleared and graph to update
  await page.waitForTimeout(500);
  await waitForGraphReady(page);
}

/**
 * Hover over a node and wait for tooltip
 */
export async function hoverNodeAndWaitForTooltip(page: Page, nodeIndex = 0) {
  await waitForGraphReady(page);

  const node = page.locator('circle.node-circle').nth(nodeIndex);
  await node.hover();

  // Wait for tooltip to appear
  await page.waitForSelector('.tooltip', { timeout: 3000 });
}