// Renders the home-screen icons from the favicon. Run after editing src/lib/assets/favicon.svg.
// Usage: pnpm icons
import { readFileSync } from 'node:fs';
import sharp from 'sharp';

const FAVICON_PATH = 'src/lib/assets/favicon.svg';
const ICONS = [
	{ path: 'src/lib/assets/apple-touch-icon.png', size: 180 },
	// For the web app manifest (src/routes/manifest.webmanifest).
	{ path: 'src/lib/assets/icon-192.png', size: 192 },
	{ path: 'src/lib/assets/icon-512.png', size: 512 }
];

// Phones round the corners themselves, so home-screen icons are full squares.
const squareFavicon = Buffer.from(readFileSync(FAVICON_PATH, 'utf8').replace(/\srx="[^"]*"/, ''));

for (const { path, size } of ICONS) {
	await sharp(squareFavicon, { density: 600 }).resize(size, size).png().toFile(path);
	console.log(`Wrote ${path}`);
}
