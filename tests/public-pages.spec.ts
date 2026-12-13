/**
 * public-pages.spec.ts
 * Availability tests for every page a signed-out visitor can reach.
 * Each test loads the route and asserts a stable, page-specific element is
 * visible, which proves the page renders instead of crashing or 404-ing.
 */
import { test, expect } from './auth-utils';

const BASE = 'http://localhost:3000';

test.describe('Public page availability', () => {
  // Home page — assert the brutalist topline bar text (stable, server-rendered).
  test('home page renders', async ({ page }) => {
    await page.goto(`${BASE}/`);
    await expect(page.getByText('CAMPUS STUDY SPOTS, SORTED')).toBeVisible();
  });

  // Transit page — external TheBus data and the map can be slow, so allow extra time.
  test('transit page renders', async ({ page }) => {
    test.slow();
    await page.goto(`${BASE}/transit`);
    await expect(page.getByRole('heading', { name: /catch your ride/i })).toBeVisible();
  });

  test('sign in page renders', async ({ page }) => {
    await page.goto(`${BASE}/auth/signin`);
    await expect(page.getByRole('heading', { name: 'Sign In' })).toBeVisible();
  });

  test('sign up page renders', async ({ page }) => {
    await page.goto(`${BASE}/auth/signup`);
    await expect(page.getByRole('heading', { name: 'Sign Up' })).toBeVisible();
  });

  test('sign out page renders', async ({ page }) => {
    await page.goto(`${BASE}/auth/signout`);
    await expect(page.getByRole('heading', { name: 'Do you want to sign out?' })).toBeVisible();
  });

  test('not-authorized page renders', async ({ page }) => {
    await page.goto(`${BASE}/not-authorized`);
    await expect(page.getByRole('heading', { name: 'Not Authorized' })).toBeVisible();
  });

  test('spots preview page renders', async ({ page }) => {
    await page.goto(`${BASE}/spots/preview`);
    await expect(page.getByRole('heading', { name: 'Spots Component Preview' })).toBeVisible();
  });

  test('study spot overview page renders', async ({ page }) => {
    await page.goto(`${BASE}/spots/study-spot-overview`);
    await expect(
      page.getByRole('heading', { name: 'Detailed List of All Study Spots' }),
    ).toBeVisible();
  });

  test('study spot detail page renders', async ({ page }) => {
    test.slow();
    await page.goto(`${BASE}/spots/first-floor-hamilton-library`);
    await expect(
      page.getByRole('heading', { name: 'First Floor, Hamilton Library' }),
    ).toBeVisible({ timeout: 10000 });
  });

  test('spots edit route without an id returns not found', async ({ page }) => {
    const response = await page.goto(`${BASE}/spots/edit`);
    expect(response?.status()).toBe(404);
  });
});
