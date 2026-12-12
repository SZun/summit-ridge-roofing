import { expect, test } from '@playwright/test';
import { expectNoAccessibilityViolations } from './a11y';

test.describe('home page', () => {
	test.beforeEach(async ({ page }) => {
		await page.goto('/');
	});

	test('shows the main heading', async ({ page }) => {
		await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
	});

	test('has a descriptive document title', async ({ page }) => {
		await expect(page).toHaveTitle(/Summit Ridge Roofing/);
	});
});

for (const colorScheme of ['light', 'dark'] as const) {
	test.describe(`home page in ${colorScheme} mode`, () => {
		// Set before navigation, like a real visitor, so no color transition is in flight during the scan.
		test.use({ colorScheme });

		test('has no WCAG 2.2 AA violations', async ({ page }) => {
			await page.goto('/');

			await expectNoAccessibilityViolations(page);
		});
	});
}
