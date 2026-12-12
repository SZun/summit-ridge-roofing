// Renders the Apple home-screen icon from the favicon. Run after editing src/lib/assets/favicon.svg.
// Usage: pnpm icons
import { readFileSync } from 'node:fs';
import sharp from 'sharp';

const FAVICON_PATH = 'src/lib/assets/favicon.svg';
const TOUCH_ICON_PATH = 'src/lib/assets/apple-touch-icon.png';
const TOUCH_ICON_SIZE = 180;

// iOS rounds the corners itself, so the touch icon is a full square.
const squareFavicon = readFileSync(FAVICON_PATH, 'utf8').replace(/\srx="[^"]*"/, '');

await sharp(Buffer.from(squareFavicon), { density: 600 })
	.resize(TOUCH_ICON_SIZE, TOUCH_ICON_SIZE)
	.png()
	.toFile(TOUCH_ICON_PATH);
console.log(`Wrote ${TOUCH_ICON_PATH}`);
