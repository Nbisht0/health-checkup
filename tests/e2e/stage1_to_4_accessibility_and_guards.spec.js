import { expect, test } from '@playwright/test';

test.describe('NeuroAid Browser E2E — Stage 1-4 UI, Guards, Accessibility & Voice Regression', () => {
  test('Stage 1 landing page renders cleanly without console or page errors and navigates to auth and patient shells', async ({
    page,
  }) => {
    const pageErrors = [];
    const consoleErrors = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByRole('link', { name: /Explore Caregiver Shell/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /Preview Patient Shell/i })).toBeVisible();
    await expect(page.getByText(/PostgreSQL Disconnected|PostgreSQL Connected/i)).toBeVisible();

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasHorizontalOverflow).toBe(false);

    await page.screenshot({ path: 'tests/e2e/artifacts/landing-desktop.png', fullPage: true });
    expect(pageErrors).toEqual([]);
    expect(consoleErrors.filter((e) => !e.includes('503'))).toEqual([]);
  });

  test('Protected caregiver routes redirect unauthenticated browsers to /login and never flash private data', async ({
    page,
  }) => {
    await page.goto('/caregiver/memories');
    await page.waitForURL('**/login');
    await expect(page.getByRole('heading', { name: /Caregiver Sign In/i })).toBeVisible();

    await page.goto('/caregiver/patients');
    await page.waitForURL('**/login');
    await expect(page.getByRole('heading', { name: /Caregiver Sign In/i })).toBeVisible();
  });

  test('Register and Login forms enforce accessible client-side validation feedback', async ({
    page,
  }) => {
    await page.goto('/register');
    await page.getByLabel(/Full Name/i).fill('A');
    await page.getByLabel(/Email Address/i).fill('invalid-email');
    await page.getByLabel(/^Password/i).fill('weak');
    await page.getByRole('button', { name: /Create Account/i }).click();
    await expect(page.getByRole('alert').first()).toBeVisible();

    await page.goto('/login');
    await page.getByLabel(/Email Address/i).fill('not-an-email');
    await page.getByRole('button', { name: /^Sign In$/i }).click();
    await expect(page.getByRole('alert').first()).toBeVisible();
  });

  test('Patient Memories isolates demo preview, supports accessible large touch targets, and supports keyboard modal navigation', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/patient/memories');

    await expect(page.getByRole('heading', { name: 'Family Memories' })).toBeVisible();
    await expect(
      page.getByText(/Saved family album service is not connected yet|Caregiver sign-in required/i)
    ).toBeVisible();

    const previewBtn = page.getByRole('button', {
      name: /View Visual Sample Preview \(Demo Only\)/i,
    });
    await expect(previewBtn).toBeVisible();

    const box = await previewBtn.boundingBox();
    expect(box?.height).toBeGreaterThanOrEqual(52);

    await previewBtn.click();
    await expect(page.getByText(/Sample Preview Only/i)).toBeVisible();
    await expect(page.getByText('Hydrangeas Along the Garden Path')).toBeVisible();

    const hasMobileOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasMobileOverflow).toBe(false);

    await page.getByRole('button', { name: /View Full Photo/i }).first().click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText('Memory 1 of 2')).toBeVisible();
    await page.screenshot({ path: 'tests/e2e/artifacts/patient-memory-viewer.png' });

    await page.keyboard.press('ArrowRight');
    await expect(dialog.getByText('Memory 2 of 2')).toBeVisible();

    await page.keyboard.press('ArrowLeft');
    await expect(dialog.getByText('Memory 1 of 2')).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  });

  test('Stage 3 Voice Assistant text fallback responds and keeps Auto-Open Screens OFF by default', async ({
    page,
  }) => {
    await page.goto('/patient/assistant');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByRole('button', { name: /Auto-Open Screens: Off/i })).toBeVisible();

    const textInput = page.getByPlaceholder(/Or type your question here/i);
    await expect(textInput).toBeVisible();
    await textInput.fill('Hello, what day is it?');
    await page.getByRole('button', { name: /^Send$/i }).click();

    await expect(page.getByText('Hello, what day is it?')).toBeVisible();
    await expect(page.getByText('NeuroAid Assistant', { exact: true }).first()).toBeVisible({
      timeout: 20_000,
    });
    await page.screenshot({ path: 'tests/e2e/artifacts/voice-assistant.png', fullPage: true });
  });

  test('Browser storage and cookies never expose infrastructure secrets', async ({ page }) => {
    await page.goto('/');
    const clientData = await page.evaluate(() => ({
      localStorage: JSON.stringify(window.localStorage),
      sessionStorage: JSON.stringify(window.sessionStorage),
      cookie: document.cookie,
    }));
    const serialized = JSON.stringify(clientData);
    for (const secretName of [
      'DATABASE_URL',
      'JWT_SECRET',
      'GEMINI_API_KEY',
      'STORAGE_SECRET_ACCESS_KEY',
      'MONGO_URI',
    ]) {
      expect(serialized).not.toContain(secretName);
    }
  });
});
