import { expect, test, type Page } from '@playwright/test';
import { expectNoAccessibilityViolations } from './a11y';

const MIN_TAP_TARGET_PX = 44;

const estimateForm = (page: Page) => page.getByRole('form', { name: 'Estimate request' });

async function fillValidRequest(page: Page) {
	const form = estimateForm(page);
	await form.getByRole('textbox', { name: /^Name/ }).fill('Jordan Rivera');
	await form.getByRole('textbox', { name: /^Phone/ }).fill('303-555-0199');
	await form.getByRole('textbox', { name: /^ZIP code/ }).fill('80401');
	await form.getByRole('combobox', { name: /^Service needed/ }).selectOption('storm-damage');
}

test.describe('home page', () => {
	test.beforeEach(async ({ page }) => {
		await page.goto('/');
	});

	test('shows the main heading and a descriptive title', async ({ page }) => {
		await expect(page.getByRole('heading', { level: 1 })).toHaveText(
			'Roofs built for Front Range hail'
		);
		await expect(page).toHaveTitle(/Summit Ridge Roofing/);
	});

	test('links a favicon and an Apple touch icon that both load', async ({ page, request }) => {
		for (const rel of ['icon', 'apple-touch-icon']) {
			const link = page.locator(`head link[rel="${rel}"]`);
			await expect(link, `link rel="${rel}"`).toHaveCount(1);
			const href = await link.getAttribute('href');
			expect(href, `link rel="${rel}"`).toBeTruthy();
			// Vite inlines small images as data: URLs, which need no request.
			if (href?.startsWith('data:image/')) continue;
			const response = await request.get(new URL(href ?? '', page.url()).toString());
			expect(response.ok(), `${rel} at ${href}`).toBe(true);
		}
	});

	test('gives the hero actions at least a 44px tap target', async ({ page }) => {
		const hero = page.getByRole('region', { name: 'Roofs built for Front Range hail' });
		const actions = [
			hero.getByRole('link', { name: 'Get a free estimate' }),
			hero.getByRole('link', { name: /^Call / })
		];

		for (const action of actions) {
			const box = await action.boundingBox();
			expect(box?.height).toBeGreaterThanOrEqual(MIN_TAP_TARGET_PX);
		}
	});

	test('takes the visitor from the hero to the estimate form', async ({ page }) => {
		await page.getByRole('link', { name: 'Get a free estimate' }).click();

		await expect(estimateForm(page)).toBeInViewport();
	});

	test('explains what is missing when the form is sent empty', async ({ page }) => {
		const form = estimateForm(page);

		await form.getByRole('button', { name: 'Send request' }).click();

		await expect(form.getByRole('textbox', { name: /^Name/ })).toBeFocused();
		await expect(form.getByText('Enter a 5-digit ZIP code')).toBeVisible();
		await expectNoAccessibilityViolations(page);
	});

	test('confirms a request in demo mode', async ({ page }) => {
		await fillValidRequest(page);

		await estimateForm(page).getByRole('button', { name: 'Send request' }).click();

		await expect(page.getByRole('heading', { name: 'Request sent' })).toBeFocused();
		await expect(page.getByText(/Demo mode: nothing was sent/)).toBeVisible();
	});
});

test.describe('estimate shortcut on phones', () => {
	test.skip(
		({ isMobile }) => !isMobile,
		'The floating estimate button only exists on compact screens'
	);

	test('shows the floating estimate button until the form is on screen', async ({ page }) => {
		await page.goto('/');
		const fab = page.getByRole('link', { name: 'Free estimate', exact: true });
		await expect(fab).toBeVisible();

		await estimateForm(page).scrollIntoViewIfNeeded();

		await expect(fab).toBeHidden();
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

test('never scrolls sideways on a phone', async ({ page, isMobile }) => {
	test.skip(!isMobile, 'Horizontal overflow matters on compact screens');
	await page.goto('/');

	const overflow = await page.evaluate(
		() => document.documentElement.scrollWidth - document.documentElement.clientWidth
	);

	expect(overflow).toBe(0);
});
