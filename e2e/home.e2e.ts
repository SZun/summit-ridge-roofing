import { expect, test, type Page } from '@playwright/test';
import { expectNoAccessibilityViolations } from './a11y';

const MIN_TAP_TARGET_PX = 44;

/** '#faf9fc' → 'rgb(250, 249, 252)', the form getComputedStyle reports. */
function hexToRgb(hex: string): string {
	const [red, green, blue] = [1, 3, 5].map((start) =>
		Number.parseInt(hex.slice(start, start + 2), 16)
	);
	return `rgb(${red}, ${green}, ${blue})`;
}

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

	test('tints the browser bar to match the page in light and dark mode', async ({ page }) => {
		const themeColors = page.locator('head meta[name="theme-color"]');

		await expect(themeColors).toHaveCount(2);
		await expect(themeColors.nth(0)).toHaveAttribute('media', '(prefers-color-scheme: light)');
		await expect(themeColors.nth(1)).toHaveAttribute('media', '(prefers-color-scheme: dark)');
		const headerColor = await page
			.getByRole('banner')
			.evaluate((header) => getComputedStyle(header).backgroundColor);
		const lightColor = await themeColors.nth(0).getAttribute('content');
		expect(headerColor).toBe(hexToRgb(lightColor ?? ''));
	});

	test('preloads the one font file the page needs', async ({ page, request }) => {
		const preload = page.locator('head link[rel="preload"][as="font"]');

		await expect(preload).toHaveCount(1);
		await expect(preload).toHaveAttribute('type', 'font/woff2');
		await expect(preload).toHaveAttribute('crossorigin', '');
		const href = await preload.getAttribute('href');
		expect(href).toMatch(/archivo-latin-wdth-normal.*\.woff2$/);
		const response = await request.get(new URL(href ?? '', page.url()).toString());
		expect(response.ok()).toBe(true);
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

	test('visibly darkens or lightens a button under the pointer', async ({ page, isMobile }) => {
		test.skip(isMobile, 'Touch screens have no hover');
		const button = page.getByRole('link', { name: 'Get a free estimate' });
		const stateLayerOpacity = () =>
			button.evaluate((element) => Number(getComputedStyle(element, '::after').opacity));
		expect(await stateLayerOpacity()).toBe(0);

		await button.hover();

		await expect.poll(stateLayerOpacity).toBeGreaterThanOrEqual(0.16);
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

test.describe('on a phone', () => {
	test.skip(({ isMobile }) => !isMobile, 'These layouts only apply to compact screens');

	// A page this long is about six and a half iPhone screens; it was more than eight before.
	const MAX_PAGE_HEIGHT_PX = 5600;

	const actionBar = (page: Page) => page.getByRole('navigation', { name: 'Quick actions' });

	test.beforeEach(async ({ page }) => {
		await page.goto('/');
	});

	test('fits the headline and both actions on the first screen', async ({ page }) => {
		const hero = page.getByRole('region', { name: 'Roofs built for Front Range hail' });

		await expect(hero.getByRole('heading', { level: 1 })).toBeInViewport({ ratio: 1 });
		await expect(hero.getByRole('link', { name: 'Get a free estimate' })).toBeInViewport({
			ratio: 1
		});
		await expect(hero.getByRole('link', { name: /^Call/ })).toBeInViewport({ ratio: 1 });
	});

	test('keeps the page short enough to scan', async ({ page }) => {
		const height = await page.evaluate(() => document.documentElement.scrollHeight);

		expect(height).toBeLessThanOrEqual(MAX_PAGE_HEIGHT_PX);
	});

	test('shows call and estimate actions after the hero, and hides them at the form', async ({
		page
	}) => {
		await expect(actionBar(page)).toBeHidden();

		await page.locator('#services').scrollIntoViewIfNeeded();
		await expect(actionBar(page)).toBeVisible();
		await expect(actionBar(page).getByRole('link', { name: /^Call/ })).toHaveAttribute(
			'href',
			'tel:+13035550142'
		);
		await expect(actionBar(page).getByRole('link', { name: 'Free estimate' })).toHaveAttribute(
			'href',
			'#estimate'
		);

		await estimateForm(page).scrollIntoViewIfNeeded();
		await expect(actionBar(page)).toBeHidden();
		await expect(page.locator('nav[aria-label="Quick actions"]')).toHaveAttribute('inert');
	});

	test('tucks the header away while scrolling down and brings it back on scroll up', async ({
		page
	}) => {
		const header = page.getByRole('banner');

		await page.evaluate(() => window.scrollTo(0, 1200));
		await expect(header).not.toBeInViewport();

		await page.evaluate(() => window.scrollTo(0, 1100));
		await expect(header).toBeInViewport();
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
