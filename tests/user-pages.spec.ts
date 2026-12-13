/**
 * user-pages.spec.ts
 * Availability tests for pages that require a signed-in USER.
 * Uses the getUserPage fixture (see auth-utils.ts) to log in as the seeded
 * user john@foo.com, then loads each protected route and asserts it renders.
 *
 * Replaces the old template-era john-pages.spec.ts, which tested
 * "Add Stuff"/"List Stuff" pages that no longer exist in Study Spottah.
 */
import { test, expect } from './auth-utils';

const BASE = 'http://localhost:3000';
const USER_EMAIL = 'john@foo.com';
const USER_PW = 'changeme';

// Logging in through the real UI makes these slower than plain page loads.
test.slow();

test('profile page renders for a signed-in user', async ({ getUserPage }) => {
  const user = await getUserPage(USER_EMAIL, USER_PW);
  await user.goto(`${BASE}/profile`);
  // john is seeded with a profile, so the profile view (not the Add Profile form) shows.
  await expect(user.getByRole('heading', { name: /student profile/i })).toBeVisible({ timeout: 10000 });
});

test('schedule page renders for a signed-in user', async ({ getUserPage }) => {
  const user = await getUserPage(USER_EMAIL, USER_PW);
  await user.goto(`${BASE}/schedule`);
  await expect(
    user.getByRole('heading', { name: 'Plan or join a study session' }),
  ).toBeVisible({ timeout: 10000 });
});

test('schedule calendar without a spot redirects to schedule', async ({ getUserPage }) => {
  const user = await getUserPage(USER_EMAIL, USER_PW);
  // Visiting the calendar with no ?spot= param is expected to redirect back to /schedule.
  await user.goto(`${BASE}/schedule/calendar`);
  await expect(user).toHaveURL(/\/schedule$/);
  await expect(
    user.getByRole('heading', { name: 'Plan or join a study session' }),
  ).toBeVisible({ timeout: 10000 });
});

test('new spot page renders for a signed-in user', async ({ getUserPage }) => {
  const user = await getUserPage(USER_EMAIL, USER_PW);
  await user.goto(`${BASE}/spots/new`);
  await expect(user.getByRole('heading', { name: 'Add a Spot' })).toBeVisible({ timeout: 10000 });
});

test('spot submitted page renders for a signed-in user', async ({ getUserPage }) => {
  const user = await getUserPage(USER_EMAIL, USER_PW);
  await user.goto(`${BASE}/spots/submitted`);
  await expect(
    user.getByRole('heading', { name: 'Thanks for sharing a spot!' }),
  ).toBeVisible({ timeout: 10000 });
});

test('study spot edit page renders for a signed-in user', async ({ getUserPage }) => {
  const user = await getUserPage(USER_EMAIL, USER_PW);
  await user.goto(`${BASE}/spots/study-spot-overview/1/edit`);
  await expect(
    user.getByRole('heading', { name: 'Edit First Floor, Hamilton Library' }),
  ).toBeVisible({ timeout: 10000 });
});

test('change password page renders for a signed-in user', async ({ getUserPage }) => {
  const user = await getUserPage(USER_EMAIL, USER_PW);
  await user.goto(`${BASE}/auth/change-password`);
  await expect(user.getByRole('heading', { name: 'Change Password' })).toBeVisible({ timeout: 10000 });
});

test('add stuff page renders for a signed-in user', async ({ getUserPage }) => {
  const user = await getUserPage(USER_EMAIL, USER_PW);
  await user.goto(`${BASE}/add`);
  await expect(user.getByRole('heading', { name: 'Add Stuff' })).toBeVisible({ timeout: 10000 });
});
