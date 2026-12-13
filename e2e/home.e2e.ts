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

const estimateSheet = (page: Page) => page.getByRole('dialog', { name: 'Free estimate' });

/** The sheet fades in; a scan during the fade would read half-transparent colors. */
async function expectOpenSheetToBeAccessible(page: Page) {
	await estimateSheet(page).evaluate((sheet) =>
		Promise.all(sheet.getAnimations().map((animation) => animation.finished))
	);
	await expectNoAccessibilityViolations(page);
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

	test('gives the hero actions at least a 44px tap target', async ({ page, isMobile }) => {
		test.skip(isMobile, 'Phones use the floating button and the tab bar instead');
		const hero = page.getByRole('region', { name: 'Roofs built for Front Range hail' });

		for (const action of await hero.getByRole('link').all()) {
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

	test('opens the estimate steps from the hero, as a panel over the page', async ({
		page,
		isMobile
	}) => {
		test.skip(isMobile, 'Phones start from the floating button and get a full-screen sheet');
		await page.getByRole('link', { name: 'Get a free estimate' }).click();

		await expect(
			estimateSheet(page).getByRole('heading', { name: 'What do you need?' })
		).toBeFocused();
		const box = await estimateSheet(page).boundingBox();
		const viewport = page.viewportSize();
		expect(box?.width).toBeLessThan((viewport?.width ?? 0) / 2);
		expect(box?.height).toBeLessThan(viewport?.height ?? 0);
		await expectOpenSheetToBeAccessible(page);
	});

	test('starts an estimate with the service already chosen from a service card', async ({
		page
	}) => {
		await page.getByRole('link', { name: /^Repairs/ }).click();

		await expect(estimateSheet(page).getByRole('radio', { name: 'Repair' })).toBeChecked();
	});

	test('has one estimate flow: the estimate section starts the same steps', async ({ page }) => {
		await expect(page.getByRole('form')).toHaveCount(0);

		await page.getByRole('link', { name: 'Start your free estimate' }).click();

		await expect(estimateSheet(page)).toBeVisible();
	});

	test('confirms a request in demo mode', async ({ page }) => {
		const sheet = estimateSheet(page);
		const next = sheet.getByRole('button', { name: 'Next' });
		await page.getByRole('link', { name: 'Start your free estimate' }).click();

		await sheet.getByText('Inspection', { exact: true }).click();
		await next.click();
		await sheet.getByText('Within a month').click();
		await next.click();
		await next.click();
		await expect(sheet.getByText('Enter a 5-digit ZIP code')).toBeVisible();
		await sheet.getByRole('textbox', { name: /^Full name/ }).fill('Jordan Rivera');
		await sheet.getByRole('textbox', { name: /^Mobile number/ }).fill('303-555-0199');
		await sheet.getByRole('textbox', { name: /^ZIP code/ }).fill('80401');
		await next.click();
		await sheet.getByRole('button', { name: 'Send request' }).click();

		await expect(sheet.getByRole('heading', { name: 'Request sent' })).toBeFocused();
		await expect(sheet.getByText(/Demo mode: nothing was sent/)).toBeVisible();
	});

	test('shows project photos and trust signals without leaving the page', async ({ page }) => {
		const projects = page.getByRole('region', { name: 'Recent projects' });
		await expect(projects.getByRole('img')).toHaveCount(3);
		await expect(page.getByRole('list', { name: 'Why homeowners choose us' })).toBeVisible();

		await projects.getByRole('link', { name: 'See all our work' }).click();

		await expect(page).toHaveURL(/\/projects$/);
	});

	test('numbers each step once', async ({ page }) => {
		const steps = page.getByRole('region', { name: 'How it works' }).getByRole('listitem');

		await expect(steps.first()).toHaveText(/^\s*Request an estimate/);
		expect(
			await steps
				.first()
				.locator('[aria-hidden="true"]')
				.evaluate((number) => getComputedStyle(number, '::before').content)
		).toBe('counter(step)');
	});
});

test.describe('on a phone', () => {
	test.skip(({ isMobile }) => !isMobile, 'These layouts only apply to compact screens');

	// About nine iPhone screens for ten sections; the page was 7,100px with six sections as a website.
	const MAX_PAGE_HEIGHT_PX = 6000;
	const MAX_HERO_TITLE_PX = 30;
	const MAX_SECTION_TITLE_PX = 24;

	const tabs = (page: Page) => page.getByRole('navigation', { name: 'Pages', exact: true });
	const estimateButton = (page: Page) =>
		page.getByRole('link', { name: 'Free estimate', exact: true });
	const fontSizeOf = (locator: Locator) =>
		locator.evaluate((element) => Number.parseFloat(getComputedStyle(element).fontSize));

	test.beforeEach(async ({ page }) => {
		await page.goto('/');
	});

	test('fits the headline on the first screen, clear of the floating button', async ({ page }) => {
		const hero = page.getByRole('region', { name: 'Roofs built for Front Range hail' });
		const heading = hero.getByRole('heading', { level: 1 });

		await expect(heading).toBeInViewport({ ratio: 1 });
		await expect(hero.getByRole('link', { name: 'Get a free estimate' })).toBeHidden();
		const headingBox = await heading.boundingBox();
		const buttonBox = await estimateButton(page).boundingBox();
		expect((headingBox?.y ?? 0) + (headingBox?.height ?? 0)).toBeLessThan(buttonBox?.y ?? 0);
	});

	test('gives the tabs and the floating button at least a 44px tap target', async ({ page }) => {
		const targets = [...(await tabs(page).getByRole('link').all()), estimateButton(page)];

		for (const target of targets) {
			const box = await target.boundingBox();
			expect(box?.height).toBeGreaterThanOrEqual(MIN_TAP_TARGET_PX);
		}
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

	test('moves between the four pages from the bottom bar', async ({ page }) => {
		const destinations = [
			{ tab: 'Services', path: /\/services$/, heading: 'What we do' },
			{ tab: 'Our work', path: /\/projects$/, heading: 'Recent projects' },
			{ tab: 'About', path: /\/about$/, heading: 'A local crew since 2009' },
			{ tab: 'Home', path: /\/$/, heading: 'Roofs built for Front Range hail' }
		];

		for (const { tab, path, heading } of destinations) {
			await tabs(page).getByRole('link', { name: tab }).click();

			await expect(page).toHaveURL(path);
			await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
			await expect(tabs(page).locator('[aria-current="page"]')).toHaveText(tab);
			await expect(tabs(page)).toBeInViewport();
		}

		await page.goBack();
		await expect(page).toHaveURL(/\/about$/);
	});

	test('keeps a call and a free estimate one tap away on every page', async ({ page }) => {
		for (const path of ['/', '/services', '/projects', '/about']) {
			await page.goto(path);

			await expect(estimateButton(page)).toBeInViewport();
			await expect(page.getByRole('banner').getByRole('link', { name: /^Call/ })).toHaveAttribute(
				'href',
				'tel:+13035550142'
			);
		}
	});

	test('opens the estimate sheet on the page the visitor is on', async ({ page }) => {
		await page.goto('/projects');

		await estimateButton(page).click();
		await expect(page.getByRole('dialog', { name: 'Free estimate' })).toBeVisible();
		await expect(page).toHaveURL(/\/projects$/);

		await page.goBack();
		await expect(page.getByRole('dialog', { name: 'Free estimate' })).toBeHidden();
		await expect(page).toHaveURL(/\/projects$/);
	});

	test('keeps the footer clear of the tab bar and the floating button', async ({ page }) => {
		// Instant, because the page's smooth scrolling would still be moving when we measure.
		await page.evaluate(() =>
			window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })
		);

		const lastLine = await page.getByRole('contentinfo').getByText(/©/).boundingBox();
		const button = await estimateButton(page).boundingBox();
		expect((lastLine?.y ?? 0) + (lastLine?.height ?? 0)).toBeLessThanOrEqual(button?.y ?? 0);
	});

	test.describe('estimate sheet', () => {
		const sheet = (page: Page) => page.getByRole('dialog', { name: 'Free estimate' });
		const next = (page: Page) => sheet(page).getByRole('button', { name: 'Next' });

		test('walks from the action bar to a confirmed request, one question at a time', async ({
			page
		}) => {
			await estimateButton(page).click();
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

		test('fills the screen and has no accessibility violations', async ({ page }) => {
			await estimateButton(page).click();
			await expect(sheet(page)).toBeVisible();

			const box = await sheet(page).boundingBox();
			const viewport = page.viewportSize();
			expect(box?.width).toBeCloseTo(viewport?.width ?? 0, 0);
			expect(box?.height).toBeCloseTo(viewport?.height ?? 0, 0);
			await expectOpenSheetToBeAccessible(page);
		});

		test('closes with the Back button and keeps the answers', async ({ page }) => {
			await estimateButton(page).click();
			await sheet(page).getByText('Inspection', { exact: true }).click();

			await page.goBack();
			await expect(sheet(page)).toBeHidden();
			await expect(page).toHaveURL(/\/$/);

			await estimateButton(page).click();
			await expect(sheet(page).getByRole('radio', { name: 'Inspection' })).toBeChecked();
		});
	});

	test('pins a one-row header with no section links', async ({ page }) => {
		const header = page.getByRole('banner');

		await expect(header.getByRole('navigation', { name: 'Site pages' })).toBeHidden();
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
	await expect(page.getByRole('navigation', { name: 'Site pages' })).toBeVisible();
	await expect(page.getByRole('navigation', { name: 'Pages', exact: true })).toBeHidden();
});

test('reaches every page from the top links on a desktop', async ({ page, isMobile }) => {
	test.skip(isMobile, 'Phones use the bottom bar');
	await page.goto('/');
	const nav = page.getByRole('banner').getByRole('navigation', { name: 'Site pages' });

	await nav.getByRole('link', { name: 'Our work' }).click();
	await expect(page).toHaveURL(/\/projects$/);
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Recent projects');
	await expect(nav.locator('[aria-current="page"]')).toHaveText('Our work');

	await page.getByRole('banner').getByRole('link', { name: 'Get estimate' }).click();
	await expect(estimateSheet(page)).toBeVisible();
	await expect(page).toHaveURL(/\/projects$/);
	await estimateSheet(page).getByRole('button', { name: 'Close' }).click();
	await expect(estimateSheet(page)).toBeHidden();

	await page.getByRole('banner').getByRole('link', { name: 'Summit Ridge Roofing home' }).click();
	await expect(page.getByRole('heading', { level: 1 })).toHaveText(
		'Roofs built for Front Range hail'
	);
});

const PAGE_PATHS = ['/', '/services', '/projects', '/about'];

for (const colorScheme of ['light', 'dark'] as const) {
	test.describe(`in ${colorScheme} mode`, () => {
		// Set before navigation, like a real visitor, so no color transition is in flight during the scan.
		test.use({ colorScheme });

		for (const path of PAGE_PATHS) {
			test(`${path} has no WCAG 2.2 AA violations`, async ({ page }) => {
				await page.goto(path);

				await expectNoAccessibilityViolations(page);
			});
		}
	});
}

// The narrowest phones in use, a common size, and a phone whose owner has set large text.
const PHONE_CASES = [
	{ name: 'a 320px phone', width: 320, textScale: 1 },
	{ name: 'a 390px phone', width: 390, textScale: 1 },
	{ name: 'a 390px phone with large text', width: 390, textScale: 1.5 }
];

for (const { name, width, textScale } of PHONE_CASES) {
	for (const path of PAGE_PATHS) {
		test(`${path} never scrolls sideways on ${name}`, async ({ page }) => {
			await page.setViewportSize({ width, height: 800 });
			await page.goto(path);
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
}
