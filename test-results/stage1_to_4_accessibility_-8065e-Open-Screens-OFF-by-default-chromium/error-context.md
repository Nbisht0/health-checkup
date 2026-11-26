# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: stage1_to_4_accessibility_and_guards.spec.js >> NeuroAid Browser E2E — Stage 1-4 UI, Guards, Accessibility & Voice Regression >> Stage 3 Voice Assistant text fallback responds and keeps Auto-Open Screens OFF by default
- Location: tests/e2e/stage1_to_4_accessibility_and_guards.spec.js:105:3

# Error details

```
Error: expect(locator).toContainText(expected) failed

Locator: locator('[aria-live="polite"]')
Expected pattern: /Hello|Good|day|today|help/i
Error: strict mode violation: locator('[aria-live="polite"]') resolved to 2 elements:
    1) <div class="space-y-4" aria-live="polite">…</div> aka getByText('YouHello, what day is it?Processing your request...Cancel')
    2) <div role="status" aria-live="polite" class="p-5 rounded-2xl bg-[#F8F7F4] border-2 border-[#D6D2C9] flex flex-col sm:flex-row sm:items-center justify-between gap-3">…</div> aka getByText('Processing your request...Cancel')

Call log:
  - Expect "toContainText" locator('[aria-live="polite"]') with timeout 15000ms
  - waiting for locator('[aria-live="polite"]')

```

# Page snapshot

```yaml
- generic [ref=e3]:
  - generic [ref=e5]:
    - generic [ref=e6]: Stage 1 Patient Shell Preview
    - generic [ref=e7]:
      - link "Switch to Caregiver Shell" [ref=e8] [cursor=pointer]:
        - /url: /caregiver/dashboard
      - link "Home Overview" [ref=e13] [cursor=pointer]:
        - /url: /
  - banner [ref=e14]:
    - generic [ref=e15]:
      - link "Back to Home" [ref=e16] [cursor=pointer]:
        - /url: /patient/dashboard
      - button "Larger Text" [ref=e20] [cursor=pointer]
  - main [ref=e24]:
    - generic [ref=e25]:
      - generic [ref=e26]:
        - heading "Voice Assistant" [level=1] [ref=e27]
        - paragraph [ref=e28]: Tap the large microphone button to speak, or type a question below.
      - generic [ref=e29]:
        - generic [ref=e30]:
          - button "Tap to Speak" [ref=e32] [cursor=pointer]
          - paragraph [ref=e37]: Speech-to-text is ready. Personal database records remain deferred until MongoDB is configured.
        - generic [ref=e38]:
          - generic [ref=e39]:
            - 'button "Read Replies Aloud: On" [pressed] [ref=e40] [cursor=pointer]'
            - group "Voice speaking pace" [ref=e46]:
              - button "Slower" [ref=e47] [cursor=pointer]
              - button "Calm" [ref=e48] [cursor=pointer]
              - button "Brisk" [ref=e49] [cursor=pointer]
          - 'button "Auto-Open Screens: Off" [ref=e51] [cursor=pointer]'
      - generic [ref=e52]:
        - generic [ref=e53]:
          - heading "Conversation" [level=2] [ref=e54]
          - button "Clear" [ref=e55] [cursor=pointer]
        - generic [ref=e61]:
          - generic [ref=e62]: You
          - paragraph [ref=e64]: Hello, what day is it?
        - alert [ref=e65]:
          - generic [ref=e66]: AI assistant quota has been temporarily reached. Please wait a moment and try again.
          - button "Try Again" [ref=e70] [cursor=pointer]
        - generic [ref=e77]:
          - generic [ref=e78]: Type a question for the voice assistant
          - textbox "Type a question for the voice assistant" [ref=e79]:
            - /placeholder: Or type your question here...
          - button "Send" [disabled] [ref=e80]
```

# Test source

```ts
  18  |     await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  19  |     await expect(page.getByRole('link', { name: /Explore Caregiver Shell/i })).toBeVisible();
  20  |     await expect(page.getByRole('link', { name: /Preview Patient Shell/i })).toBeVisible();
  21  |     await expect(page.getByText(/PostgreSQL Disconnected|PostgreSQL Connected/i)).toBeVisible();
  22  | 
  23  |     const hasHorizontalOverflow = await page.evaluate(
  24  |       () => document.documentElement.scrollWidth > window.innerWidth
  25  |     );
  26  |     expect(hasHorizontalOverflow).toBe(false);
  27  | 
  28  |     await page.screenshot({ path: 'tests/e2e/artifacts/landing-desktop.png', fullPage: true });
  29  |     expect(pageErrors).toEqual([]);
  30  |     expect(consoleErrors.filter((e) => !e.includes('503'))).toEqual([]);
  31  |   });
  32  | 
  33  |   test('Protected caregiver routes redirect unauthenticated browsers to /login and never flash private data', async ({
  34  |     page,
  35  |   }) => {
  36  |     await page.goto('/caregiver/memories');
  37  |     await page.waitForURL('**/login');
  38  |     await expect(page.getByRole('heading', { name: /Caregiver Sign In/i })).toBeVisible();
  39  | 
  40  |     await page.goto('/caregiver/patients');
  41  |     await page.waitForURL('**/login');
  42  |     await expect(page.getByRole('heading', { name: /Caregiver Sign In/i })).toBeVisible();
  43  |   });
  44  | 
  45  |   test('Register and Login forms enforce accessible client-side validation feedback', async ({
  46  |     page,
  47  |   }) => {
  48  |     await page.goto('/register');
  49  |     await page.getByLabel(/Full Name/i).fill('A');
  50  |     await page.getByLabel(/Email Address/i).fill('invalid-email');
  51  |     await page.getByLabel(/^Password/i).fill('weak');
  52  |     await page.getByRole('button', { name: /Create Account/i }).click();
  53  |     await expect(page.getByRole('alert').first()).toBeVisible();
  54  | 
  55  |     await page.goto('/login');
  56  |     await page.getByLabel(/Email Address/i).fill('not-an-email');
  57  |     await page.getByRole('button', { name: /^Sign In$/i }).click();
  58  |     await expect(page.getByRole('alert').first()).toBeVisible();
  59  |   });
  60  | 
  61  |   test('Patient Memories isolates demo preview, supports accessible large touch targets, and supports keyboard modal navigation', async ({
  62  |     page,
  63  |   }) => {
  64  |     await page.setViewportSize({ width: 390, height: 844 });
  65  |     await page.goto('/patient/memories');
  66  | 
  67  |     await expect(page.getByRole('heading', { name: 'Family Memories' })).toBeVisible();
  68  |     await expect(
  69  |       page.getByText(/Saved family album service is not connected yet|Caregiver sign-in required/i)
  70  |     ).toBeVisible();
  71  | 
  72  |     const previewBtn = page.getByRole('button', {
  73  |       name: /View Visual Sample Preview \(Demo Only\)/i,
  74  |     });
  75  |     await expect(previewBtn).toBeVisible();
  76  | 
  77  |     const box = await previewBtn.boundingBox();
  78  |     expect(box?.height).toBeGreaterThanOrEqual(52);
  79  | 
  80  |     await previewBtn.click();
  81  |     await expect(page.getByText(/Sample Preview Only/i)).toBeVisible();
  82  |     await expect(page.getByText('Hydrangeas Along the Garden Path')).toBeVisible();
  83  | 
  84  |     const hasMobileOverflow = await page.evaluate(
  85  |       () => document.documentElement.scrollWidth > window.innerWidth
  86  |     );
  87  |     expect(hasMobileOverflow).toBe(false);
  88  | 
  89  |     await page.getByRole('button', { name: /View Full Photo/i }).first().click();
  90  |     const dialog = page.getByRole('dialog');
  91  |     await expect(dialog).toBeVisible();
  92  |     await expect(dialog.getByText('Memory 1 of 2')).toBeVisible();
  93  |     await page.screenshot({ path: 'tests/e2e/artifacts/patient-memory-viewer.png' });
  94  | 
  95  |     await page.keyboard.press('ArrowRight');
  96  |     await expect(dialog.getByText('Memory 2 of 2')).toBeVisible();
  97  | 
  98  |     await page.keyboard.press('ArrowLeft');
  99  |     await expect(dialog.getByText('Memory 1 of 2')).toBeVisible();
  100 | 
  101 |     await page.keyboard.press('Escape');
  102 |     await expect(dialog).toBeHidden();
  103 |   });
  104 | 
  105 |   test('Stage 3 Voice Assistant text fallback responds and keeps Auto-Open Screens OFF by default', async ({
  106 |     page,
  107 |   }) => {
  108 |     await page.goto('/patient/assistant');
  109 |     await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  110 |     await expect(page.getByRole('button', { name: /Auto-Open Screens: Off/i })).toBeVisible();
  111 | 
  112 |     const textInput = page.getByPlaceholder(/Or type your question here/i);
  113 |     await expect(textInput).toBeVisible();
  114 |     await textInput.fill('Hello, what day is it?');
  115 |     await page.getByRole('button', { name: /^Send$/i }).click();
  116 | 
  117 |     await expect(page.getByText('Hello, what day is it?')).toBeVisible();
> 118 |     await expect(page.locator('[aria-live="polite"]')).toContainText(
      |                                                        ^ Error: expect(locator).toContainText(expected) failed
  119 |       /Hello|Good|day|today|help/i,
  120 |       { timeout: 15_000 }
  121 |     );
  122 |     await page.screenshot({ path: 'tests/e2e/artifacts/voice-assistant.png', fullPage: true });
  123 |   });
  124 | 
  125 |   test('Browser storage and cookies never expose infrastructure secrets', async ({ page }) => {
  126 |     await page.goto('/');
  127 |     const clientData = await page.evaluate(() => ({
  128 |       localStorage: JSON.stringify(window.localStorage),
  129 |       sessionStorage: JSON.stringify(window.sessionStorage),
  130 |       cookie: document.cookie,
  131 |     }));
  132 |     const serialized = JSON.stringify(clientData);
  133 |     for (const secretName of [
  134 |       'DATABASE_URL',
  135 |       'JWT_SECRET',
  136 |       'GEMINI_API_KEY',
  137 |       'STORAGE_SECRET_ACCESS_KEY',
  138 |       'MONGO_URI',
  139 |     ]) {
  140 |       expect(serialized).not.toContain(secretName);
  141 |     }
  142 |   });
  143 | });
  144 | 
```