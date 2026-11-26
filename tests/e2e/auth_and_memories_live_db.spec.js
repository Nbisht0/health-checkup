import { expect, test } from '@playwright/test';

const TINY_PNG_BUFFER = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAIAAAD8GO2jAAAAKElEQVR4nO3NsQ0AAAzCMP5/un0gQ2mQ4CRJkiRJkiRJkiRJkiRJ8uAB5d0AgV0sJfcAAAAASUVORK5CYII=',
  'base64'
);

test.describe('NeuroAid Live PostgreSQL + S3 Browser E2E', () => {
  test('Full caregiver auth lifecycle, refresh persistence, logout, patient & memory CRUD in real browser', async ({
    page,
    request,
  }) => {
    const healthRes = await request.get('/api/health');
    const health = await healthRes.json();

    test.skip(
      !health?.database?.connected || !health?.configuration?.ready,
      'Live PostgreSQL (DATABASE_URL + JWT_SECRET) is not configured in this environment.'
    );

    const unique = `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
    const email = `e2e.caregiver.${unique}@example.com`;
    const password = '  StrongPass123  ';

    // 1. Register caregiver
    await page.goto('/register');
    await page.getByLabel(/Full Name/i).fill('E2E Caregiver');
    await page.getByLabel(/Email Address/i).fill(email);
    await page.getByLabel(/^Password/i).fill(password);
    await page.getByRole('button', { name: /Create Account/i }).click();
    await page.waitForURL('**/caregiver/dashboard');

    // 2. Refresh browser & confirm session restoration
    await page.reload();
    await expect(page).toHaveURL(/\/caregiver\/dashboard/);
    await expect(page.getByText('E2E Caregiver').first()).toBeVisible();

    // 3. Logout & confirm protected route blocks unauthenticated user
    await page.getByRole('button', { name: /Sign Out/i }).click();
    await page.waitForURL('**/login');
    await page.goto('/caregiver/memories');
    await page.waitForURL('**/login');

    // 4. Invalid login shows safe error
    await page.getByLabel(/Email Address/i).fill(email);
    await page.getByLabel(/^Password/i).fill('WrongPassword999');
    await page.getByRole('button', { name: /^Sign In$/i }).click();
    await expect(page.getByRole('alert')).toBeVisible();

    // 5. Valid login with leading/trailing spaces fidelity
    await page.getByLabel(/^Password/i).fill(password);
    await page.getByRole('button', { name: /^Sign In$/i }).click();
    await page.waitForURL('**/caregiver/dashboard');

    // 6. Create patient
    await page.goto('/caregiver/patients');
    await page.getByRole('button', { name: /Add Patient/i }).click();
    await page.getByLabel(/Full Name/i).fill('Margaret Holloway');
    await page.getByLabel(/Date of Birth/i).fill('1948-04-12');
    await page.getByRole('button', { name: /Save Patient/i }).click();
    await expect(page.getByText('Margaret Holloway')).toBeVisible();

    // 7. Memory upload / view / edit / delete (requires S3 configured)
    test.skip(
      !health?.storage?.configured || !health?.storage?.connected,
      'Private S3 storage credentials are not configured in this environment.'
    );

    await page.goto('/caregiver/memories');
    await page.getByRole('button', { name: /Upload Memory/i }).click();
    await page.getByLabel(/Memory Title/i).fill('Garden Tea Time');
    await page.getByLabel(/Story \/ Comforting Context/i).fill('Warm afternoon tea on the patio.');
    await page.getByLabel(/Photograph/i).setInputFiles({
      name: 'tea.png',
      mimeType: 'image/png',
      buffer: TINY_PNG_BUFFER,
    });
    await page.getByRole('button', { name: /^Upload Memory$/i }).click();

    await expect(page.getByText('Garden Tea Time')).toBeVisible();
    await page.getByRole('button', { name: /View/i }).first().click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');

    await page.getByRole('button', { name: /Edit Garden Tea Time/i }).click();
    await page.getByLabel(/Memory Title/i).fill('Garden Tea Updated');
    await page.getByRole('button', { name: /Save Memory/i }).click();
    await expect(page.getByText('Garden Tea Updated')).toBeVisible();

    await page.getByRole('button', { name: /Delete Garden Tea Updated/i }).click();
    await page.getByRole('button', { name: /Confirm Delete/i }).click();
    await expect(page.getByText('Garden Tea Updated')).toBeHidden();
  });
});
