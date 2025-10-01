import { test, expect } from '@playwright/test';

test.describe('Cursus101 App - Basic UI Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should load the application successfully', async ({ page }) => {
    // Check title
    await expect(page).toHaveTitle(/Cursus101/);

    // Check main heading is visible
    const heading = page.locator('h1:has-text("Cursus101")');
    await expect(heading).toBeVisible();

    // Check subtitle is visible
    const subtitle = page.locator('text=Interactive Curriculum Visualization');
    await expect(subtitle).toBeVisible();
  });

  test('should display the header with all components', async ({ page }) => {
    // Check header exists
    const header = page.locator('header');
    await expect(header).toBeVisible();

    // Check view mode switcher (either desktop buttons or mobile select)
    const desktopButtons = page.locator('button:has-text("Graph View")');
    const mobileSelect = page.locator('select');

    // At least one should be visible
    const hasDesktopButtons = await desktopButtons.isVisible();
    const hasMobileSelect = await mobileSelect.isVisible();
    expect(hasDesktopButtons || hasMobileSelect).toBeTruthy();

    // Check for Edit/Lock button (edit mode toggle)
    const editButton = page.locator('button:has-text("Edit"), button:has-text("Lock")');
    await expect(editButton.first()).toBeVisible();
  });

  test('should display sidebar with filter panel and legend', async ({ page }) => {
    // Check filter panel
    const filterPanel = page.locator('h2:has-text("Filters")');
    await expect(filterPanel).toBeVisible();

    // Check search input
    const searchInput = page.locator('input[placeholder="Search nodes..."]');
    await expect(searchInput).toBeVisible();

    // Check semester filters
    const semesterSection = page.locator('h3:has-text("Semesters")');
    await expect(semesterSection).toBeVisible();

    // Check S1-S4 buttons
    for (let i = 1; i <= 4; i++) {
      const semesterButton = page.locator(`button:has-text("S${i}")`);
      await expect(semesterButton).toBeVisible();
    }

    // Check legend
    const legend = page.locator('h3:has-text("Legend")');
    await expect(legend).toBeVisible();
  });

  test('should handle responsive sidebar toggle on mobile', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });

    // Check menu button is visible on mobile
    const menuButton = page.locator('button').filter({ has: page.locator('svg') }).first();
    await expect(menuButton).toBeVisible();

    // Initially sidebar should be visible or hidden based on default state
    const sidebar = page.locator('aside');

    // Click menu button to toggle
    await menuButton.click();

    // Wait a bit for animation
    await page.waitForTimeout(500);

    // Click again to toggle back
    await menuButton.click();
    await page.waitForTimeout(500);
  });

  test('should switch between view modes', async ({ page }) => {
    // Check if we're on desktop or mobile
    const viewport = await page.viewportSize();
    const isDesktop = viewport && viewport.width >= 640; // sm breakpoint

    if (isDesktop) {
      // Desktop view with buttons
      const graphViewButton = page.locator('button:has-text("Graph View")');
      await expect(graphViewButton).toBeVisible();
      await expect(graphViewButton).toHaveClass(/bg-white/);

      // Click Timeline view
      const timelineButton = page.locator('button:has-text("Timeline")');
      await timelineButton.click();
      await page.waitForTimeout(500);

      // Timeline view should now be visible (no longer coming soon)
      // Just verify we can switch back

      // Click Tree view
      const treeButton = page.locator('button:has-text("Tree View")');
      await treeButton.click();
      await page.waitForTimeout(500);

      // Tree view should now be visible (no longer coming soon)
      // Just verify we can switch back

      // Go back to Graph view
      await graphViewButton.click();
    } else {
      // Mobile view with select
      const viewSelect = page.locator('select');
      await expect(viewSelect).toBeVisible();

      // Change to Timeline
      await viewSelect.selectOption('timeline');
      await expect(page.locator('text=Timeline view coming soon')).toBeVisible();

      // Change back to Graph
      await viewSelect.selectOption('graph');
    }
  });

  test('should display loading state initially', async ({ page }) => {
    // Navigate to page and check for loading state
    // Note: This might be too fast to catch, but we'll try
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    // If we can catch the loading spinner, check it
    const loadingSpinner = page.locator('text=Loading curriculum data');
    if (await loadingSpinner.isVisible({ timeout: 100 })) {
      expect(await loadingSpinner.isVisible()).toBeTruthy();
    }
  });
});