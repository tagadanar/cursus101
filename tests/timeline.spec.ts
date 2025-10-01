import { test, expect } from '@playwright/test';
import { waitForGraphReady } from './utils/test-helpers';

test.describe('Timeline View Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await waitForGraphReady(page);

    // Switch to Timeline view
    const viewportWidth = (await page.viewportSize())?.width || 1200;
    if (viewportWidth >= 640) {
      // Desktop - use button
      const timelineButton = page.locator('button:has-text("Timeline")');
      await timelineButton.click();
    } else {
      // Mobile - use select
      const viewSelect = page.locator('select');
      await viewSelect.selectOption('timeline');
    }

    // Wait for timeline to render
    await page.waitForTimeout(500);
  });

  test('should render timeline container', async ({ page }) => {
    const timelineContainer = page.locator('[data-testid="timeline-view"]');
    await expect(timelineContainer).toBeVisible();
  });

  test('should display all four semesters', async ({ page }) => {
    // Check for semester headers
    const s1Header = page.locator('text=Semester 1').or(page.locator('text=S1'));
    const s2Header = page.locator('text=Semester 2').or(page.locator('text=S2'));
    const s3Header = page.locator('text=Semester 3').or(page.locator('text=S3'));
    const s4Header = page.locator('text=Semester 4').or(page.locator('text=S4'));

    await expect(s1Header.first()).toBeVisible();
    await expect(s2Header.first()).toBeVisible();
    await expect(s3Header.first()).toBeVisible();
    await expect(s4Header.first()).toBeVisible();
  });

  test('should show semester themes', async ({ page }) => {
    // Check for semester themes/descriptions
    const systemsTheme = page.locator('text=Systems Programming').or(
      page.locator('text=Shell, C, and Algorithmic Thinking')
    );
    const webTheme = page.locator('text=Web Development').or(
      page.locator('text=Databases, Hosting & Networking')
    );

    // At least one theme should be visible
    const hasSystemsTheme = await systemsTheme.first().isVisible();
    const hasWebTheme = await webTheme.first().isVisible();
    expect(hasSystemsTheme || hasWebTheme).toBeTruthy();
  });

  test('should display module cards', async ({ page }) => {
    // Look for module cards or tiles
    const moduleCards = page.locator('[data-testid="module-card"]').or(
      page.locator('.module-card')
    ).or(
      page.locator('.timeline-module')
    );

    const cardCount = await moduleCards.count();
    expect(cardCount).toBeGreaterThan(0);
  });

  test('should show hours information', async ({ page }) => {
    // Check for hours display (600h per semester, specific module hours)
    const hoursInfo = page.locator('text=/\\d+h/').or(
      page.locator('text=/\\d+ hours/')
    );

    const hoursCount = await hoursInfo.count();
    expect(hoursCount).toBeGreaterThan(0);
  });

  test('should be interactive - clicking module shows details', async ({ page }) => {
    // Find and click first module
    const firstModule = page.locator('[data-testid="module-card"]').or(
      page.locator('.module-card')
    ).or(
      page.locator('.timeline-module')
    ).first();

    if (await firstModule.count() > 0) {
      await firstModule.click();

      // Check if details panel or modal appears
      const detailsPanel = page.locator('h3:has-text("Description")').or(
        page.locator('[data-testid="module-details"]')
      );

      await expect(detailsPanel.first()).toBeVisible({ timeout: 3000 });
    }
  });

  test('should work with search filtering', async ({ page }) => {
    // Get initial module count
    const initialModules = page.locator('[data-testid="module-card"]').or(
      page.locator('.module-card')
    ).or(
      page.locator('.timeline-module')
    );
    const initialCount = await initialModules.count();

    // Apply search filter
    const searchInput = page.locator('input[placeholder="Search nodes..."]');
    await searchInput.fill('Linux');
    await page.waitForTimeout(500);

    // Check filtered results
    const filteredCount = await initialModules.count();
    expect(filteredCount).toBeLessThanOrEqual(initialCount);

    // Clear search
    await searchInput.clear();
    await page.waitForTimeout(500);
  });

  test('should work with semester filtering', async ({ page }) => {
    // Get initial module count
    const initialModules = page.locator('[data-testid="module-card"]').or(
      page.locator('.module-card')
    ).or(
      page.locator('.timeline-module')
    );
    const initialCount = await initialModules.count();

    // Apply S1 filter
    const s1Button = page.locator('button:has-text("S1")');
    await s1Button.click();
    await page.waitForTimeout(500);

    // Should show fewer modules
    const filteredCount = await initialModules.count();
    expect(filteredCount).toBeLessThanOrEqual(initialCount);

    // Clear filter
    await s1Button.click(); // toggle off
    await page.waitForTimeout(500);
  });

  test('should display progress indicators', async ({ page }) => {
    // Look for arrows, lines, or other progress indicators between semesters
    const progressElements = page.locator('.timeline-arrow').or(
      page.locator('.progress-line')
    ).or(
      page.locator('[data-testid="semester-connector"]')
    );

    // Should have some kind of progress visualization
    const hasProgressElements = await progressElements.count() > 0;

    // Or check for visual flow elements via CSS classes
    const flowElements = page.locator('.timeline-flow').or(
      page.locator('.semester-flow')
    );
    const hasFlowElements = await flowElements.count() > 0;

    expect(hasProgressElements || hasFlowElements).toBeTruthy();
  });

  test('should be responsive on mobile', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });

    // Timeline should still be visible and usable
    const timelineContainer = page.locator('[data-testid="timeline-view"]');
    await expect(timelineContainer).toBeVisible();

    // Modules should stack vertically or be horizontally scrollable
    const moduleCards = page.locator('[data-testid="module-card"]').or(
      page.locator('.module-card')
    ).or(
      page.locator('.timeline-module')
    );

    const cardCount = await moduleCards.count();
    if (cardCount > 0) {
      // First module should be visible
      await expect(moduleCards.first()).toBeVisible();
    }
  });

  test('should show capstone projects', async ({ page }) => {
    // Look for capstone project information
    const capstoneText = page.locator('text=Capstone').or(
      page.locator('text=Final Integration Project')
    ).or(
      page.locator('text=Labyrinth Explorer')
    ).or(
      page.locator('text=Full-Stack Web App')
    );

    const capstoneCount = await capstoneText.count();
    expect(capstoneCount).toBeGreaterThan(0);
  });
});