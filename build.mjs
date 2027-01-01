// Production build. Uses only Node.js and leaves the editable site untouched.
import {createHash} from 'node:crypto';
import {existsSync, readFileSync, mkdirSync, writeFileSync} from 'node:fs';
import {Script} from 'node:vm';
import assert from 'node:assert/strict';

const text = path => readFileSync(path, 'utf8');
const files = new Map();
const emit = (path, data) => {
  files.set(path, Buffer.from(data));
  return './' + path;
};
const version = (file, data) => {
  const key = createHash('sha256').update(data).digest('hex').slice(0, 12);
  const name = file.replace(/-[0-9a-f]{12}(?=\.avif$)/, '').replace(/(\.[a-z0-9]+)$/, '.' + key + '$1');
  return emit('static/' + name, data);
};
function compact(source) {
  // Keep line breaks for JS statement boundaries. Leave multi-line strings alone.
  return /[\x60]|\\\r?\n/.test(source) ? source : source.replace(/^[ \t]+/gm, '');
}
function script(name, code) {
  const result = compact(code);
  new Script(result, {filename: name});
  return version(name, result);
}
// Keep the Word file out of Git. A source-only preview uses the live download.
const resume = 'resume.docx';
const liveResume = 'https://zubportfolio.vercel.app/' + resume;
const input = process.env.PORTFOLIO_RESUME_FILE || resume;
let resumeUrl = liveResume;
if (process.env.PORTFOLIO_RESUME_FILE || existsSync(input) || process.env.VERCEL_ENV === 'production') {
  const bytes = readFileSync(input);
  assert.equal(createHash('sha256').update(bytes).digest('hex'),
    'c1ee4328bba17ccffbd3e8f05954e79d7a53d6c3493a8e82b913d5ba4852dda9', 'Expected the public résumé without a street address or phone number');
  resumeUrl = emit(resume, bytes);
  console.log('Verified Word résumé', bytes.length, 'bytes');
}
// Serve only the reviewed standalone app. The developer ZIP includes private source.
const pocket = 'downloads/PocketAI.exe';
const livePocket = 'https://zubportfolio.vercel.app/' + pocket;
const appInput = process.env.PORTFOLIO_POCKETAI_FILE || pocket;
let pocketUrl = livePocket;
if (process.env.PORTFOLIO_POCKETAI_FILE || existsSync(appInput) || process.env.VERCEL_ENV === 'production') {
  const bytes = readFileSync(appInput);
  assert.equal(createHash('sha256').update(bytes).digest('hex'),
    '9c07ee1fecb80170bc93edf842b1b7c3833f7653b79e3ac2f873d4c46e6fd00c', 'Expected PocketAI 1.1 for Windows');
  pocketUrl = emit(pocket, bytes);
  console.log('Verified PocketAI', bytes.length, 'bytes');
}
const before = text('index.html').replaceAll(liveResume, resumeUrl).replaceAll(livePocket, pocketUrl);
const scenes = script('scenes.js', text('scenes.js'));
const app = text('portfolio.js').replaceAll('./scenes.js', scenes);
assert(app.includes(scenes), 'The scene loader needs its production URL');
// Classic script scope keeps the locale dictionary available to the lazy scenes.
const main = script('main.js', text('avatar.js') + '\n;\n' + app);
const css = version('style.css', compact(text('style.css')));
const media = new Map();
const html = before
  .replace(/<script src="\.\/avatar\.js" defer><\/script>\s*/, '')
  .replace('./portfolio.js', main)
  .replace('./style.css', css)
  .replace(/\.\/assets\/([\w.-]+\.(?:avif|svg|webp|png|jpg))/g, (url, file) => {
    if (!media.has(url)) media.set(url, version(file, readFileSync('assets/' + file)));
    return media.get(url);
  });
emit('index.html', html);
// Stable public URLs for résumés and social previews. Only referenced site files ship.
const pdf = 'zubayr-domun-resume-public.pdf';
emit(pdf, readFileSync(pdf));
emit('assets/social.jpg', readFileSync('assets/social.jpg'));

assert.equal((html.match(/<script src=/g) || []).length, 1);
assert(html.includes(main) && html.includes(css));
assert.equal(html.split('href="' + resumeUrl + '" download="resume___zubdomun(2).docx"').length - 1, 2);
assert(html.includes('href="' + pocketUrl + '" download="PocketAI.exe"'));
assert(html.includes('href="https://www.hwait.ing/downloads/hwAIting-Setup.exe?v=16" download="hwAIting-Setup.exe"'));
assert(files.get(pdf).subarray(0, 5).toString() === '%PDF-');
const anchorList = doc => Array.from(doc.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g), m => m[1]);
assert.deepEqual(anchorList(html), anchorList(before));
const poster = html.match(/<link rel="preload" as="image"[^>]*href="([^"]+)"/)?.[1];
assert(poster && html.includes('srcset="' + poster + '"'), 'Ensure the avatar uses its preload');
for (const [, file] of html.matchAll(/(?:href|src|srcset)="\.\/([^"]+)"/g))
  assert(files.has(file), 'Missing local asset ' + file);
for (const folder of ['dist/static', 'dist/assets', 'dist/downloads']) mkdirSync(folder, {recursive: true});
for (const [file, bytes] of files) writeFileSync('dist/' + file, bytes);

const original = ['style.css','avatar.js','portfolio.js','scenes.js']
  .reduce((sum, file) => sum + readFileSync(file).length, 0);
const packed = [css, main, scenes].reduce((sum, url) => sum + files.get(url.slice(2)).length, 0);
console.log('CSS and JavaScript (raw bytes)', original, '->', packed);
console.log('Generated', files.size, 'public files. Script syntax, local assets, links and résumé checks passed.');
