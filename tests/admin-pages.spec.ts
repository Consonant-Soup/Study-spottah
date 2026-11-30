/**
 * admin-pages.spec.ts
 * Availability tests for admin-only pages.
 * Logs in as the seeded admin (admin@foo.com) and confirms the dashboard
 * — where /admin redirects — renders with its admin controls.
 *
 * Rewritten from the old template version that tested "Add Stuff"/"Admin"
 * pages which no longer exist in Study Spottah.
 */
import { test, expect } from './auth-utils';

const BASE = 'http://localhost:3000';
const ADMIN_EMAIL = 'admin@foo.com';
const ADMIN_PW = 'changeme';

test.slow();

test('admin is redirected from /admin to the dashboard', async ({ getUserPage }) => {
  const admin = await getUserPage(ADMIN_EMAIL, ADMIN_PW);
  await admin.goto(`${BASE}/admin`);
  // /admin performs a server-side redirect to /dashboard.
  await expect(admin).toHaveURL(/\/dashboard$/);
  await expect(admin.getByRole('heading', { name: /^Dashboard/ })).toBeVisible({ timeout: 10000 });
});

test('admin dashboard renders with its management sections', async ({ getUserPage }) => {
  const admin = await getUserPage(ADMIN_EMAIL, ADMIN_PW);
  await admin.goto(`${BASE}/dashboard`);
  await expect(admin.getByRole('heading', { name: /^Dashboard/ })).toBeVisible({ timeout: 10000 });
  await expect(admin.getByRole('heading', { name: 'Pending Spots' })).toBeVisible();
  await expect(admin.getByRole('heading', { name: 'Approved Spots' })).toBeVisible();
});
