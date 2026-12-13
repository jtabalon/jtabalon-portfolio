import assert from 'node:assert/strict';
import { access, readFile, readdir } from 'node:fs/promises';

const indexHtml = await readFile(new URL('../dist/index.html', import.meta.url), 'utf8');
const canonicalUrl = 'https://www.josephtabalonjr.com';
const description =
  'Senior Data Scientist building machine-learning systems from rigorous modeling and evaluation through reliable, secure deployment.';

function documentHead(html) {
  const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i);
  assert.ok(head, 'Discovery metadata requires a document head.');
  return head[1];
}

const homeHead = documentHead(indexHtml);

function matchingTags(html, tagName, key, value) {
  const tags = html.match(new RegExp(`<${tagName}\\b[^>]*>`, 'gi')) ?? [];
  return tags.filter(tag => readAttribute(tag, key) === value);
}

function findTag(tagName, key, value) {
  return matchingTags(indexHtml, tagName, key, value)[0];
}

function uniqueHeadTag(tagName, key, value) {
  const tags = matchingTags(homeHead, tagName, key, value);
  assert.equal(tags.length, 1, `Expected exactly one ${value} tag in the homepage head.`);
  return tags[0];
}

function readAttribute(tag, attribute) {
  return tag?.match(new RegExp(`(?:^|\\s)${attribute}\\s*=\\s*(["'])(.*?)\\1`, 'is'))?.[2];
}

function robotsDirectives(html) {
  return (html.match(/<meta\b[^>]*>/gi) ?? [])
    .filter(tag => readAttribute(tag, 'name')?.toLowerCase() === 'robots')
    .flatMap(tag => (readAttribute(tag, 'content') ?? '').toLowerCase().split(/[\s,]+/))
    .filter(Boolean);
}

assert.ok(
  !robotsDirectives(homeHead).some(directive => ['noindex', 'none'].includes(directive)),
  'The homepage must remain indexable in its initial HTML.',
);

assert.equal(homeHead.match(/<title\b/gi)?.length, 1, 'The homepage must have exactly one title.');
assert.match(
  homeHead,
  /<title[^>]*>Joseph Tabalon \| Senior Data Scientist<\/title>/,
  'The exported homepage must contain its Search identity in the initial HTML.',
);
assert.match(
  indexHtml,
  /I build machine learning systems that hold up beyond the notebook,/,
  'The exported homepage must contain its hero content before hydration.',
);

const heroPortrait = findTag('img', 'alt', 'Portrait of Joseph Tabalon');
assert.equal(
  readAttribute(heroPortrait, 'src'),
  '/portraits/joseph-tabalon-640.webp',
  'The initial homepage HTML must contain its portrait.',
);
assert.equal(
  readAttribute(heroPortrait, 'srcSet') ?? readAttribute(heroPortrait, 'srcset'),
  '/portraits/joseph-tabalon-320.webp 320w, /portraits/joseph-tabalon-640.webp 640w, /portraits/joseph-tabalon-960.webp 960w',
  'The portrait must offer appropriately sized resources before hydration.',
);
assert.equal(readAttribute(heroPortrait, 'sizes'), '(min-width: 1467px) 594px, (min-width: 768px) 40.5vw, 90vw');
assert.equal(readAttribute(heroPortrait, 'width'), '1024');
assert.equal(readAttribute(heroPortrait, 'height'), '1024');

for (const href of [
  'https://doi.org/10.1148/ryai.2021210211',
  'https://github.com/jtabalon/LungQuant',
  'https://github.com/jtabalon',
  'https://www.linkedin.com/in/josephtabalonjr',
]) {
  const link = findTag('a', 'href', href);
  assert.equal(readAttribute(link, 'target'), '_blank',
    `${href} must preserve the declared new-tab behavior before hydration.`);
  const relationships = (readAttribute(link, 'rel') ?? '').toLowerCase().split(/\s+/);
  assert(relationships.includes('noopener') && relationships.includes('noreferrer'),
    `${href} must isolate its new browsing context.`);
}

const webFonts = [
  ['Inter_400Regular', 'inter-400-latin.woff2'],
  ['Inter_500Medium', 'inter-500-latin.woff2'],
  ['Inter_600SemiBold', 'inter-600-latin.woff2'],
  ['JetBrainsMono_400Regular', 'jetbrains-mono-400-latin.woff2'],
  ['JetBrainsMono_500Medium', 'jetbrains-mono-500-latin.woff2'],
];
let fontBytes = 0;
for (const [family, filename] of webFonts) {
  const href = `/fonts/${filename}`;
  assert.ok(
    indexHtml.includes(`font-family:"${family}";src:url("${href}");font-display:swap`),
    `${family} must be available without JavaScript and allow readable fallback text.`,
  );
  const preload = findTag('link', 'href', href);
  assert.equal(readAttribute(preload, 'rel'), 'preload');
  assert.equal(readAttribute(preload, 'as'), 'font');
  const font = await readFile(new URL(`../dist${href}`, import.meta.url));
  assert.equal(font.toString('ascii', 0, 4), 'wOF2', `${filename} must be WOFF2.`);
  assert.equal(font.readUInt32BE(8), font.length, 'WOFF2 length must match its header.');
  fontBytes += font.length;
}
assert.ok(fontBytes < 150 * 1024, 'Keep combined web-font delivery below 150 KiB.');
assert.doesNotMatch(indexHtml, /\.ttf\b/, 'The web page must not preload native TTF resources.');

const descriptionTag = uniqueHeadTag('meta', 'name', 'description');
assert.equal(readAttribute(descriptionTag, 'content'), description);

const canonicalTag = uniqueHeadTag('link', 'rel', 'canonical');
assert.equal(readAttribute(canonicalTag, 'href'), `${canonicalUrl}/`);

const expectedMeta = new Map([
  ['og:type', 'website'],
  ['og:title', 'Joseph Tabalon | Senior Data Scientist'],
  ['og:description', description],
  ['og:url', `${canonicalUrl}/`],
  ['og:image', `${canonicalUrl}/social-preview.png`],
  ['og:image:type', 'image/png'],
  ['og:image:width', '1200'],
  ['og:image:height', '630'],
  ['og:image:alt', 'Joseph Tabalon, Senior Data Scientist'],
]);

for (const [property, content] of expectedMeta) {
  const tag = uniqueHeadTag('meta', 'property', property);
  assert.equal(readAttribute(tag, 'content'), content, `${property} must be exported.`);
}

const expectedTwitterMeta = new Map([
  ['twitter:card', 'summary_large_image'],
  ['twitter:title', 'Joseph Tabalon | Senior Data Scientist'],
  ['twitter:description', description],
  ['twitter:image', `${canonicalUrl}/social-preview.png`],
  ['twitter:image:alt', 'Joseph Tabalon, Senior Data Scientist'],
]);

for (const [name, content] of expectedTwitterMeta) {
  const tag = uniqueHeadTag('meta', 'name', name);
  assert.equal(readAttribute(tag, 'content'), content, `${name} must be exported.`);
}

const identityScripts = [...indexHtml.matchAll(/(<script\b[^>]*>)([\s\S]*?)<\/script>/gi)]
  .filter(([, tag]) => readAttribute(tag, 'type') === 'application/ld+json');
assert.equal(identityScripts.length, 1, 'Export only the approved ProfilePage structured data.');
const structuredData = JSON.parse(identityScripts[0][2]);
assert.deepEqual(structuredData, {
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  url: `${canonicalUrl}/`,
  name: 'Joseph Tabalon | Senior Data Scientist',
  description,
  mainEntity: {
    '@type': 'Person',
    name: 'Joseph Tabalon',
    url: `${canonicalUrl}/`,
    jobTitle: 'Senior Data Scientist',
    image: `${canonicalUrl}/joseph-tabalon.png`,
    sameAs: [
      'https://www.linkedin.com/in/josephtabalonjr',
      'https://github.com/jtabalon',
    ],
  },
});

const robotsTxt = await readFile(new URL('../dist/robots.txt', import.meta.url), 'utf8');
assert.equal(
  robotsTxt,
  `User-agent: *\nAllow: /\n\nSitemap: ${canonicalUrl}/sitemap.xml\n`,
);

const sitemapXml = await readFile(new URL('../dist/sitemap.xml', import.meta.url), 'utf8');
assert.match(sitemapXml, /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);
assert.deepEqual(
  sitemapXml.match(/<loc\b[^>]*>[\s\S]*?<\/loc>/g),
  [`<loc>${canonicalUrl}/</loc>`],
  'Only the canonical homepage belongs in the sitemap.',
);
assert.doesNotMatch(sitemapXml, /<lastmod>|_sitemap/);

await assert.rejects(
  access(new URL('../dist/_sitemap.html', import.meta.url)),
  'Expo’s diagnostic sitemap must not be published.',
);

const missingPageHtml = await readFile(new URL('../dist/404.html', import.meta.url), 'utf8');
assert.equal(
  missingPageHtml,
  await readFile(new URL('../dist/+not-found.html', import.meta.url), 'utf8'),
  'The hosting fallback must match the exported recovery document after normalization.',
);
assert.match(
  missingPageHtml,
  /<title[^>]*>Page not found \| Joseph Tabalon<\/title>/,
  'The missing-page experience must have a useful title before hydration.',
);
assert.match(
  missingPageHtml,
  /<main\b|\brole="main"/,
  'The missing-page explanation must have a main landmark.',
);
assert.match(
  missingPageHtml,
  /<a\b[^>]*href="\/"[^>]*>[\s\S]*?Return to homepage[\s\S]*?<\/a>/,
  'Missing-page recovery must work through a real homepage link without JavaScript.',
);

const exportDirectory = new URL('../dist/', import.meta.url);
const htmlPages = (await readdir(exportDirectory, { recursive: true }))
  .filter(filename => /\.html?$/i.test(filename));
assert.deepEqual(
  htmlPages.sort(),
  ['+not-found.html', '404.html', 'index.html'],
  'Only the homepage and its generated recovery aliases belong in the static export; reject stale routes.',
);
const exportedPages = htmlPages.filter(filename => filename !== 'index.html');
for (const filename of exportedPages) {
  const html = await readFile(new URL(filename, exportDirectory), 'utf8');
  assert.ok(
    robotsDirectives(documentHead(html)).includes('noindex'),
    `${filename} must remain outside indexing, including when served directly.`,
  );
}

function readPngSize(image) {
  assert.deepEqual(
    [...image.subarray(0, 8)],
    [137, 80, 78, 71, 13, 10, 26, 10],
    'The public image must be a PNG.',
  );

  return {
    width: image.readUInt32BE(16),
    height: image.readUInt32BE(20),
  };
}

const socialPreview = await readFile(
  new URL('../dist/social-preview.png', import.meta.url),
);
assert.deepEqual(readPngSize(socialPreview), { width: 1200, height: 630 });

const portrait = await readFile(new URL('../dist/joseph-tabalon.png', import.meta.url));
assert.deepEqual(readPngSize(portrait), { width: 1024, height: 1024 });

function readWebpSize(image) {
  assert.equal(image.toString('ascii', 0, 4), 'RIFF');
  assert.equal(image.toString('ascii', 8, 12), 'WEBP');
  for (let offset = 12; offset + 8 <= image.length;) {
    const chunk = image.toString('ascii', offset, offset + 4);
    const length = image.readUInt32LE(offset + 4);
    const data = offset + 8;
    assert.ok(data + length <= image.length, 'WebP chunks must fit in the file.');
    if (chunk === 'VP8 ') {
      assert.equal(image.toString('hex', data + 3, data + 6), '9d012a');
      return {
        width: image.readUInt16LE(data + 6) & 0x3fff,
        height: image.readUInt16LE(data + 8) & 0x3fff,
      };
    }
    if (chunk === 'VP8L') {
      assert.equal(image[data], 0x2f);
      const bits = image.readUInt32LE(data + 1);
      return { width: (bits & 0x3fff) + 1, height: ((bits >>> 14) & 0x3fff) + 1 };
    }
    if (chunk === 'VP8X') {
      return { width: image.readUIntLE(data + 4, 3) + 1, height: image.readUIntLE(data + 7, 3) + 1 };
    }
    offset = data + length + (length % 2);
  }
  assert.fail('The responsive portrait must contain WebP image dimensions.');
}

for (const width of [320, 640, 960]) {
  const image = await readFile(
    new URL(`../dist/portraits/joseph-tabalon-${width}.webp`, import.meta.url),
  );
  assert.deepEqual(readWebpSize(image), { width, height: width });
  assert.ok(image.length < 200 * 1024, 'Responsive portrait resources must stay below 200 KiB.');
}

const vercelConfig = JSON.parse(
  await readFile(new URL('../vercel.json', import.meta.url), 'utf8'),
);
assert.deepEqual(vercelConfig.redirects, [
  {
    source: '/:path*',
    destination: `${canonicalUrl}/:path*`,
    permanent: true,
    has: [{ type: 'host', value: 'josephtabalonjr.com' }],
  },
]);

console.log(
  'Verified initial HTML, metadata, public identity, discovery files, images, and canonical redirect configuration.',
);
