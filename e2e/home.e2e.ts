import { expect, test, type Locator, type Page } from '@playwright/test';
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

	test('offers a web app manifest, so the site opens like an app from a home screen', async ({
		page,
		request
	}) => {
		const link = page.locator('head link[rel="manifest"]');
		await expect(link).toHaveCount(1);
		const manifestUrl = new URL((await link.getAttribute('href')) ?? '', page.url());

		const response = await request.get(manifestUrl.toString());
		expect(response.ok()).toBe(true);
		const manifest = (await response.json()) as {
			name: string;
			display: string;
			start_url: string;
			icons: { src: string; sizes: string }[];
		};
		expect(manifest.name).toBe('Summit Ridge Roofing');
		expect(manifest.display).toBe('standalone');
		expect(new URL(manifest.start_url, manifestUrl).pathname).toBe(new URL(page.url()).pathname);
		expect(manifest.icons.map((icon) => icon.sizes)).toEqual(['192x192', '512x512']);
		for (const icon of manifest.icons) {
			const iconResponse = await request.get(new URL(icon.src, manifestUrl).toString());
			expect(iconResponse.ok(), icon.src).toBe(true);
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
		const actions = await hero.getByRole('link').filter({ visible: true }).all();

		expect(actions.length).toBeGreaterThanOrEqual(1);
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

	test('takes the visitor from the hero to the estimate form', async ({ page, isMobile }) => {
		test.skip(isMobile, 'Phones use the step-by-step sheet instead of the inline form');
		await page.getByRole('link', { name: 'Get a free estimate' }).click();

		await expect(estimateForm(page)).toBeInViewport();
	});

	test('explains what is missing when the form is sent empty', async ({ page, isMobile }) => {
		test.skip(isMobile, 'Phones use the step-by-step sheet instead of the inline form');
		const form = estimateForm(page);

		await form.getByRole('button', { name: 'Send request' }).click();

		await expect(form.getByRole('textbox', { name: /^Name/ })).toBeFocused();
		await expect(form.getByText('Enter a 5-digit ZIP code')).toBeVisible();
		await expectNoAccessibilityViolations(page);
	});

	test('confirms a request in demo mode', async ({ page, isMobile }) => {
		test.skip(isMobile, 'Phones use the step-by-step sheet instead of the inline form');
		await fillValidRequest(page);

		await estimateForm(page).getByRole('button', { name: 'Send request' }).click();

		await expect(page.getByRole('heading', { name: 'Request sent' })).toBeFocused();
		await expect(page.getByText(/Demo mode: nothing was sent/)).toBeVisible();
	});
});

test.describe('on a phone', () => {
	test.skip(({ isMobile }) => !isMobile, 'These layouts only apply to compact screens');

	// About nine iPhone screens for ten sections; the page was 7,100px with six sections as a website.
	const MAX_PAGE_HEIGHT_PX = 6000;
	const MAX_HERO_TITLE_PX = 30;
	const MAX_SECTION_TITLE_PX = 24;

	const actionBar = (page: Page) => page.getByRole('navigation', { name: 'Quick actions' });
	const fontSizeOf = (locator: Locator) =>
		locator.evaluate((element) => Number.parseFloat(getComputedStyle(element).fontSize));

	test.beforeEach(async ({ page }) => {
		await page.goto('/');
	});

	test('fits the headline and the estimate action on the first screen', async ({ page }) => {
		const hero = page.getByRole('region', { name: 'Roofs built for Front Range hail' });

		await expect(hero.getByRole('heading', { level: 1 })).toBeInViewport({ ratio: 1 });
		await expect(hero.getByRole('link', { name: 'Get a free estimate' })).toBeInViewport({
			ratio: 1
		});
	});

	test('sets titles at app sizes, not marketing sizes', async ({ page }) => {
		expect(await fontSizeOf(page.getByRole('heading', { level: 1 }))).toBeLessThanOrEqual(
			MAX_HERO_TITLE_PX
		);
		for (const title of await page.getByRole('heading', { level: 2 }).all()) {
			expect(await fontSizeOf(title)).toBeLessThanOrEqual(MAX_SECTION_TITLE_PX);
		}
	});

	test('keeps the page short enough to scan', async ({ page }) => {
		const height = await page.evaluate(() => document.documentElement.scrollHeight);

		expect(height).toBeLessThanOrEqual(MAX_PAGE_HEIGHT_PX);
	});

	test('keeps the call and estimate actions in thumb reach down the whole page', async ({
		page
	}) => {
		await expect(actionBar(page)).toBeInViewport();
		await expect(actionBar(page).getByRole('link', { name: /^Call/ })).toHaveAttribute(
			'href',
			'tel:+13035550142'
		);
		await expect(actionBar(page).getByRole('link', { name: 'Free estimate' })).toHaveAttribute(
			'href',
			'#estimate'
		);

		await page.getByRole('contentinfo').scrollIntoViewIfNeeded();
		await expect(actionBar(page)).toBeInViewport();
	});

	test('keeps the footer clear of the action bar', async ({ page }) => {
		// Instant, because the page's smooth scrolling would still be moving when we measure.
		await page.evaluate(() =>
			window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })
		);

		const lastLine = await page.getByRole('contentinfo').getByText(/©/).boundingBox();
		const bar = await actionBar(page).boundingBox();
		expect((lastLine?.y ?? 0) + (lastLine?.height ?? 0)).toBeLessThanOrEqual(bar?.y ?? 0);
	});

	test.describe('estimate sheet', () => {
		const sheet = (page: Page) => page.getByRole('dialog', { name: 'Free estimate' });
		const next = (page: Page) => sheet(page).getByRole('button', { name: 'Next' });

		test('walks from the action bar to a confirmed request, one question at a time', async ({
			page
		}) => {
			await actionBar(page).getByRole('link', { name: 'Free estimate' }).click();
			await expect(sheet(page).getByText('Step 1 of 4')).toBeVisible();
			await expect(sheet(page).getByRole('heading', { name: 'What do you need?' })).toBeFocused();

			await sheet(page).getByText('Storm or hail damage').click();
			await next(page).click();
			await sheet(page).getByText('Not sure yet').click();
			await next(page).click();
			await sheet(page).getByText('Within a month').click();
			await next(page).click();
			await sheet(page)
				.getByRole('textbox', { name: /^Full name/ })
				.fill('Jordan Rivera');
			await sheet(page)
				.getByRole('textbox', { name: /^Mobile number/ })
				.fill('303-555-0199');
			await sheet(page)
				.getByRole('textbox', { name: /^ZIP code/ })
				.fill('80401');
			await next(page).click();
			await expect(sheet(page).getByText('Step 5 of 5')).toBeVisible();
			await expect(sheet(page).getByText('Jordan Rivera')).toBeVisible();
			await sheet(page).getByRole('button', { name: 'Send request' }).click();

			await expect(sheet(page).getByRole('heading', { name: 'Request sent' })).toBeFocused();
			await sheet(page).getByRole('button', { name: 'Done' }).click();
			await expect(sheet(page)).toBeHidden();
		});

		test('opens with the service chosen when a service row is tapped', async ({ page }) => {
			await page.getByRole('link', { name: /^Repairs/ }).click();

			await expect(sheet(page).getByRole('radio', { name: 'Repair' })).toBeChecked();
		});

		test('fills the screen and has no accessibility violations', async ({ page }) => {
			await page.getByRole('link', { name: 'Get a free estimate' }).click();
			await expect(sheet(page)).toBeVisible();

			const box = await sheet(page).boundingBox();
			const viewport = page.viewportSize();
			expect(box?.width).toBeCloseTo(viewport?.width ?? 0, 0);
			expect(box?.height).toBeCloseTo(viewport?.height ?? 0, 0);
			await expectNoAccessibilityViolations(page);
		});

		test('closes with the Back button and keeps the answers', async ({ page }) => {
			await actionBar(page).getByRole('link', { name: 'Free estimate' }).click();
			await sheet(page).getByText('Inspection', { exact: true }).click();

			await page.goBack();
			await expect(sheet(page)).toBeHidden();
			await expect(page).toHaveURL(/\/$/);

			await actionBar(page).getByRole('link', { name: 'Free estimate' }).click();
			await expect(sheet(page).getByRole('radio', { name: 'Inspection' })).toBeChecked();
		});

		test('replaces the inline form with a button that starts the sheet', async ({ page }) => {
			await expect(estimateForm(page)).toBeHidden();

			await page.getByRole('link', { name: 'Start your free estimate' }).click();

			await expect(sheet(page)).toBeVisible();
		});
	});

	test('pins a one-row header with no section links', async ({ page }) => {
		const header = page.getByRole('banner');

		await expect(header.getByRole('navigation', { name: 'Sections' })).toBeHidden();
		await expect(header.getByRole('link', { name: /^Call/ })).toBeVisible();
		expect((await header.boundingBox())?.height).toBe(64);

		await page.evaluate(() => window.scrollTo(0, 1200));
		await expect(header).toBeInViewport();
	});
});

test('keeps marketing-size titles and the section links on a desktop', async ({
	page,
	isMobile
}) => {
	test.skip(isMobile, 'The website layout applies to wide screens');
	await page.goto('/');

	const title = page.getByRole('heading', { level: 2 }).first();
	const fontSize = await title.evaluate((element) =>
		Number.parseFloat(getComputedStyle(element).fontSize)
	);
	expect(fontSize).toBeGreaterThanOrEqual(36);
	await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible();
	await expect(page.getByRole('navigation', { name: 'Quick actions' })).toBeHidden();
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

// The narrowest phones in use, a common size, and a phone whose owner has set large text.
const PHONE_CASES = [
	{ name: 'a 320px phone', width: 320, textScale: 1 },
	{ name: 'a 390px phone', width: 390, textScale: 1 },
	{ name: 'a 390px phone with large text', width: 390, textScale: 1.5 }
];

for (const { name, width, textScale } of PHONE_CASES) {
	test(`never scrolls sideways on ${name}`, async ({ page }) => {
		await page.setViewportSize({ width, height: 800 });
		await page.goto('/');
		await page.evaluate((scale) => {
			document.documentElement.style.fontSize = `${scale * 100}%`;
		}, textScale);

		const overflow = await page.evaluate(
			() => document.documentElement.scrollWidth - document.documentElement.clientWidth
		);
		expect(overflow, 'content wider than the screen').toBe(0);

		// Belt and braces: an actual attempt to scroll sideways must go nowhere.
		const scrolledTo = await page.evaluate(() => {
			window.scrollTo({ left: 200, behavior: 'instant' });
			return window.scrollX;
		});
		expect(scrolledTo, 'page moved sideways').toBe(0);
	});
}
