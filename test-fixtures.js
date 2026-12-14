// Optional local test fixtures. Never include private sound data in the repository.
const fs = require('node:fs'), path = require('node:path');
function skip(reason) { console.log('SKIP: ' + reason); process.exit(0); }
function records(explicit) {
  const json = explicit || process.env.TRAINWRECK_LIBRARY_JSON;
  if (json) {
    const data = JSON.parse(fs.readFileSync(json, 'utf8'));
    if (data.format !== 'ForgeSoundLibrary1' || !Array.isArray(data.presets)) throw Error('Expected a ForgeSoundLibrary1 JSON export');
    return data.presets;
  }
  const local = path.join(__dirname, 'personal-library.js');
  if (!fs.existsSync(local)) skip('No private sound fixture. Set TRAINWRECK_LIBRARY_JSON to your exported library JSON.');
  const old = global.window;
  try { global.window = {}; require(local); if (!Array.isArray(window.ForgePersonalLibrary)) throw Error('Invalid optional personal-library.js'); return window.ForgePersonalLibrary; }
  finally { if (old === undefined) delete global.window; else global.window = old; }
}
// Optional focus for local fixture runs. The default still exercises every profile.
function genres(engine) {
  const name = process.env.TRAINWRECK_TEST_GENRE;
  if (!name) return Object.keys(engine.genres);
  if (!Object.hasOwn(engine.genres, name)) throw Error('Unknown test genre ' + name);
  console.log('Fixture genre loop limited to ' + name);
  return [name];
}
module.exports = {records, skip, genres};
