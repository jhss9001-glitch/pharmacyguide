// Privacy policy check (계획_개인정보 P3, P4)
//   npm run check:privacy              app and server text must be the same file; placeholders → warning
//   npm run check:privacy -- --release placeholders → failure (run before publishing the store listing)
// The server repo is expected next to this one (../tourist-pharmacy); override with PRIVACY_SERVER_FILE.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const appFile = path.join(root, 'src/content/privacy.json');
const serverFile = process.env.PRIVACY_SERVER_FILE || path.resolve(root, '../tourist-pharmacy/content/privacy.json');
const release = process.argv.includes('--release');
let failed = false;

const app = fs.readFileSync(appFile, 'utf8');
JSON.parse(app);
if (!fs.existsSync(serverFile)) {
  console.error(`✖ server copy not found: ${serverFile}`);
  failed = true;
} else if (fs.readFileSync(serverFile, 'utf8').replace(/\r\n/g, '\n') !== app.replace(/\r\n/g, '\n')) {
  console.error(`✖ app and server privacy text differ. Copy src/content/privacy.json to ${serverFile}`);
  failed = true;
} else {
  console.log('✔ app and server privacy text are the same');
}

const placeholders = [...new Set(app.match(/\[(?:[A-Z_]{3,}|이름|이메일|로그 보관 기간)\]/g) ?? [])];
if (placeholders.length) {
  const msg = `placeholders left: ${placeholders.join(' ')}`;
  if (release) {
    console.error(`✖ ${msg}`);
    failed = true;
  } else {
    console.warn(`⚠ ${msg} (fill in before release)`);
  }
} else {
  console.log('✔ no placeholders');
}
process.exit(failed ? 1 : 0);
