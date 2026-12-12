import { describe, expect, it } from 'vitest';
import { isActionBarVisible, isHeaderVisible } from './visibility';

describe('isHeaderVisible', () => {
	const HEADER_HEIGHT = 64;

	it('always shows the header near the top of the page', () => {
		expect(
			isHeaderVisible({
				previousY: 40,
				currentY: 60,
				wasVisible: false,
				headerHeight: HEADER_HEIGHT
			})
		).toBe(true);
	});

	it('hides the header while the visitor scrolls down past it', () => {
		expect(
			isHeaderVisible({
				previousY: 400,
				currentY: 460,
				wasVisible: true,
				headerHeight: HEADER_HEIGHT
			})
		).toBe(false);
	});

	it('brings the header back as soon as the visitor scrolls up', () => {
		expect(
			isHeaderVisible({
				previousY: 900,
				currentY: 860,
				wasVisible: false,
				headerHeight: HEADER_HEIGHT
			})
		).toBe(true);
	});

	it('ignores scroll jitter of a few pixels', () => {
		expect(
			isHeaderVisible({
				previousY: 900,
				currentY: 902,
				wasVisible: true,
				headerHeight: HEADER_HEIGHT
			})
		).toBe(true);
		expect(
			isHeaderVisible({
				previousY: 900,
				currentY: 898,
				wasVisible: false,
				headerHeight: HEADER_HEIGHT
			})
		).toBe(false);
	});
});

describe('isActionBarVisible', () => {
	const scrolledPastHero = {
		isHeroActionsInView: false,
		isEstimateInView: false,
		isEditingForm: false
	};

	it('shows the bar once the hero actions have scrolled away', () => {
		expect(isActionBarVisible(scrolledPastHero)).toBe(true);
	});

	it('hides the bar while the hero actions are on screen, so the actions are never doubled', () => {
		expect(isActionBarVisible({ ...scrolledPastHero, isHeroActionsInView: true })).toBe(false);
	});

	it('hides the bar while the estimate form is on screen', () => {
		expect(isActionBarVisible({ ...scrolledPastHero, isEstimateInView: true })).toBe(false);
	});

	it('hides the bar while the visitor is typing in the form, so it never covers the keyboard area', () => {
		expect(isActionBarVisible({ ...scrolledPastHero, isEditingForm: true })).toBe(false);
	});
});
