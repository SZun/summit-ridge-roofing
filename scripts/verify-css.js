// Fails if built CSS still contains unprocessed Sass or CSS-mixin syntax,
// which browsers silently ignore (e.g. a missing preprocessor leaves `$space-md` in the output).
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

const ASSETS_DIRECTORY = 'build/_app/immutable/assets';
const UNPROCESSED_SYNTAX = /\$[a-z][\w-]*|@include\b|@apply\b|@use\b/;

const cssFiles = readdirSync(ASSETS_DIRECTORY).filter((file) => file.endsWith('.css'));
const offendingFiles = cssFiles.filter((file) =>
	UNPROCESSED_SYNTAX.test(readFileSync(path.join(ASSETS_DIRECTORY, file), 'utf8'))
);

if (cssFiles.length === 0) {
	console.error(`No CSS found in ${ASSETS_DIRECTORY}. Run the build first.`);
	process.exit(1);
}

if (offendingFiles.length > 0) {
	console.error(`Unprocessed Sass/mixin syntax found in: ${offendingFiles.join(', ')}`);
	process.exit(1);
}

console.log(`CSS verified: ${cssFiles.length} file(s) fully compiled.`);
