/**
 * forms.spec.ts
 * Form-operation tests: fill each form with LEGAL (valid) input, submit, and
 * assert the success outcome. These complement the availability tests by
 * proving the forms actually work end to end, not just that they render.
 */
import { Page } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { test, expect } from './auth-utils';

const BASE = 'http://localhost:3000';

/**
 * Sign up a brand-new, throwaway user and return their email.
 * A unique timestamped email avoids collisions across test runs.
 * New users have no profile yet, so sign-up lands on the Add Profile form.
 */
async function signUpFreshUser(page: Page): Promise<string> {
  const email = `pwtest+${randomUUID()}@foo.com`;
  await page.goto(`${BASE}/auth/signup`);
  await page.fill('input[name="email"]', email);
  await page.fill('input[name="password"]', 'changeme');
  await page.fill('input[name="confirmPassword"]', 'changeme');
  await page.getByRole('button', { name: 'Register' }).click();
  await expect(page.getByRole('heading', { name: 'Add Profile' })).toBeVisible({ timeout: 15000 });
  return email;
}

test('sign in works with legal credentials', async ({ page }) => {
  test.slow();
  await page.goto(`${BASE}/auth/signin`);
  await page.fill('input[name="email"]', 'john@foo.com');
  await page.fill('input[name="password"]', 'changeme');
  await page.getByRole('button', { name: /sign in/i }).click();
  // A successful login lands on the home page with the account menu showing the email.
  await expect(page.getByRole('button', { name: 'john@foo.com' })).toBeVisible({ timeout: 15000 });
});

test('sign up works with legal input', async ({ page }) => {
  test.slow();
  await signUpFreshUser(page);
  // After sign-up the user is logged in and sent to /profile to create a profile.
  await expect(page).toHaveURL(/\/profile$/);
});

test('add profile works with legal input', async ({ page }) => {
  test.slow();
  const email = await signUpFreshUser(page);
  const username = `user${randomUUID()}`;

  await page.fill('input[name="firstName"]', 'Test');
  await page.fill('input[name="lastName"]', 'User');
  // uhemail is prefilled and rendered read-only, so don't fill it (fill() would
  // hang waiting for the field to become editable). Confirm the value instead.
  await expect(page.locator('input[name="uhemail"]')).toHaveValue(email);
  await page.fill('input[name="username"]', username);
  await page.fill('input[name="major"]', 'Computer Science');
  await page.selectOption('select[name="standing"]', 'senior');
  // profilepic is optional (empty is allowed), so leave it blank.
  await page.locator('button[type="submit"]').first().click();

  // On success the profile view replaces the form; reload to read the server-rendered state.
  await page.waitForTimeout(1500);
  await page.goto(`${BASE}/profile`);
  await expect(page.getByRole('heading', { name: /student profile/i })).toBeVisible({ timeout: 15000 });
});

test('change password works with legal input', async ({ page }) => {
  test.slow();
  // Use a fresh user so we never alter the shared seeded accounts' passwords.
  await signUpFreshUser(page);
  await page.goto(`${BASE}/auth/change-password`);
  await expect(page.getByRole('heading', { name: 'Change Password' })).toBeVisible({ timeout: 10000 });

  await page.fill('input[name="oldpassword"]', 'changeme');
  await page.fill('input[name="password"]', 'newpass123');
  await page.fill('input[name="confirmPassword"]', 'newpass123');
  await page.getByRole('button', { name: 'Change' }).click();

  // A success sweetalert confirms the change.
  await expect(page.getByText('Password Changed')).toBeVisible({ timeout: 10000 });
});

test('add a spot works with legal input', async ({ getUserPage }) => {
  test.slow();
  const user = await getUserPage('john@foo.com', 'changeme');
  await user.goto(`${BASE}/spots/new`);
  await expect(user.getByRole('heading', { name: 'Add a Spot' })).toBeVisible({ timeout: 10000 });

  // Fill all required fields, including a map pin.
  await user.fill('input[name="name"]', `Test Spot ${Date.now()}`);
  await user.fill('input[name="location"]', 'Hamilton Library');
  await user.locator('[data-field="coords"] .leaflet-container').click({
    position: { x: 120, y: 120 },
  });
  await user.selectOption('select[name="coverage"]', 'INDOOR');
  await user.selectOption('select[name="noiselvl"]', '3');
  await user.getByRole('button', { name: 'Submit' }).click();

  // A successful submission redirects to the confirmation route.
  await expect(user).toHaveURL(/\/spots\/submitted$/, { timeout: 15000 });
});
