/** Scroll movement smaller than this is treated as jitter, not a change of direction. */
const SCROLL_JITTER_PX = 4;

export interface HeaderScroll {
	previousY: number;
	currentY: number;
	wasVisible: boolean;
	headerHeight: number;
}

/** A hide-on-scroll header: out of the way while reading down, back the moment the visitor scrolls up. */
export function isHeaderVisible({
	previousY,
	currentY,
	wasVisible,
	headerHeight
}: HeaderScroll): boolean {
	if (currentY <= headerHeight) return true;
	const delta = currentY - previousY;
	if (Math.abs(delta) <= SCROLL_JITTER_PX) return wasVisible;
	return delta < 0;
}

export interface ActionBarContext {
	isHeroActionsInView: boolean;
	isEstimateInView: boolean;
	isEditingForm: boolean;
}

/** The phone action bar fills in only when neither the hero actions nor the form itself is at hand. */
export function isActionBarVisible({
	isHeroActionsInView,
	isEstimateInView,
	isEditingForm
}: ActionBarContext): boolean {
	return !isHeroActionsInView && !isEstimateInView && !isEditingForm;
}
