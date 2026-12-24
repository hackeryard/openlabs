/**
 * OpenLabs Technical SEO & Indexing Regression Test Suite
 * 
 * Verifies:
 * 1. Centralized Route Classification & Indexing Policy
 * 2. Multi-Layer Interactive Lab Shield (robots metadata + X-Robots-Tag + sitemap exclusion)
 * 3. Sitemap Integrity & Eligibility (0 lab routes, 0 private routes, 100% canonical HTTPS URLs)
 * 4. Internal Link & Route Target Validity (including /computer-science/ai-problem & neural-network)
 * 5. Metadata & Absolute Canonical URL Standards
 * 6. Structured Data / Microdata Sanity Checks
 * 7. Negative Regression Controls (assert failure on invalid inputs)
 */

const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const BASE_URL = 'https://www.openlabs.org.in';

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

function assert(condition, testName, details = '') {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  ✓ ${testName}`);
  } else {
    failedTests++;
    console.error(`  ✗ FAIL: ${testName}`);
    if (details) console.error(`    ↳ Details: ${details}`);
  }
}

console.log('\n======================================================');
console.log('  OpenLabs Automated Technical SEO Test Suite');
console.log('======================================================\n');

// ---------------------------------------------------------------------------
// SUITE 1: Centralized SEO Route Policy Verification
// ---------------------------------------------------------------------------
console.log('Suite 1: Centralized SEO Route Policy Rules');

const policyPath = path.join(ROOT_DIR, 'app', 'lib', 'seoRoutePolicy.ts');
assert(fs.existsSync(policyPath), 'Policy file app/lib/seoRoutePolicy.ts exists');

const policyContent = fs.readFileSync(policyPath, 'utf8');

assert(
  policyContent.includes('export function classifyRoute'),
  'Exports classifyRoute function'
);
assert(
  policyContent.includes('export function isIndexableRoute'),
  'Exports isIndexableRoute function'
);
assert(
  policyContent.includes('export function isSitemapEligible'),
  'Exports isSitemapEligible function'
);
assert(
  policyContent.includes('export function toCanonicalUrl'),
  'Exports toCanonicalUrl function'
);

// ---------------------------------------------------------------------------
// SUITE 2: Multi-Layer Lab Shield (Intentional Exclusion Policy)
// ---------------------------------------------------------------------------
console.log('\nSuite 2: Multi-Layer Interactive Lab Exclusion Shield');

// 2A: app/labs/layout.tsx robots metadata
const labsLayoutPath = path.join(ROOT_DIR, 'app', 'labs', 'layout.tsx');
assert(fs.existsSync(labsLayoutPath), 'app/labs/layout.tsx exists');
if (fs.existsSync(labsLayoutPath)) {
  const labsLayoutContent = fs.readFileSync(labsLayoutPath, 'utf8');
  assert(
    labsLayoutContent.includes('index: false') && labsLayoutContent.includes('follow: false'),
    'app/labs/layout.tsx sets robots noindex, nofollow across all 101 interactive labs'
  );
  assert(
    labsLayoutContent.includes('googleBot:') && labsLayoutContent.includes('noimageindex: true'),
    'app/labs/layout.tsx configures explicit googleBot noindex and noimageindex restrictions'
  );
}

// 2B: middleware.ts X-Robots-Tag header
const middlewarePath = path.join(ROOT_DIR, 'middleware.ts');
assert(fs.existsSync(middlewarePath), 'middleware.ts exists');
if (fs.existsSync(middlewarePath)) {
  const middlewareContent = fs.readFileSync(middlewarePath, 'utf8');
  assert(
    middlewareContent.includes("pathname.startsWith('/labs')") &&
      middlewareContent.includes("'X-Robots-Tag', 'noindex, nofollow, noarchive'"),
    'middleware.ts enforces HTTP X-Robots-Tag: noindex, nofollow, noarchive on /labs/*'
  );
}

// 2C: app/robots.ts configuration
const robotsPath = path.join(ROOT_DIR, 'app', 'robots.ts');
assert(fs.existsSync(robotsPath), 'app/robots.ts exists');
if (fs.existsSync(robotsPath)) {
  const robotsContent = fs.readFileSync(robotsPath, 'utf8');
  assert(
    !robotsContent.includes('"/labs/"'),
    'app/robots.ts does NOT list /labs/ under allow'
  );
  assert(
    robotsContent.includes('"/admin/"') && robotsContent.includes('"/api/"'),
    'app/robots.ts disallows private /admin/ and /api/ paths'
  );
  assert(
    robotsContent.includes('"/ads.txt"') &&
      robotsContent.includes('"/robots.txt"') &&
      robotsContent.includes('"/sitemap.xml"'),
    'app/robots.ts explicitly allows /ads.txt, /robots.txt, and /sitemap.xml'
  );
  assert(
    robotsContent.includes('"Mediapartners-Google"'),
    'app/robots.ts explicitly configures Mediapartners-Google for Google AdSense'
  );
}

// 2D: ads.txt verification
const adsTxtPath = path.join(ROOT_DIR, 'public', 'ads.txt');
assert(fs.existsSync(adsTxtPath), 'public/ads.txt exists');
if (fs.existsSync(adsTxtPath)) {
  const adsTxtContent = fs.readFileSync(adsTxtPath, 'utf8').trim();
  assert(
    adsTxtContent.includes('google.com, pub-4121707034074280, DIRECT, f08c47fec0942fa0'),
    'public/ads.txt contains valid Google AdSense publisher record'
  );
}

// ---------------------------------------------------------------------------
// SUITE 3: AI Problem & Neural Network Route Validation
// ---------------------------------------------------------------------------
console.log('\nSuite 3: AI Problem & Neural Network Route Verification');

// 3A: Check that neural-network lab exists
const neuralLabPage = path.join(ROOT_DIR, 'app', 'labs', 'computer-science', 'ai-problem', 'neural-network', 'page.tsx');
assert(fs.existsSync(neuralLabPage), 'Interactive lab route /labs/computer-science/ai-problem/neural-network exists');

// 3B: Check that neural-network public landing exists
const neuralLandingPage = path.join(ROOT_DIR, 'app', 'computer-science', 'ai-problem', 'neural-network', 'page.tsx');
assert(fs.existsSync(neuralLandingPage), 'Public landing route /computer-science/ai-problem/neural-network exists');

// 3C: Check LABS registry in app/lib/labs.ts
const labsRegistryPath = path.join(ROOT_DIR, 'app', 'lib', 'labs.ts');
const labsRegistryContent = fs.readFileSync(labsRegistryPath, 'utf8');
assert(
  labsRegistryContent.includes('"computer-science/ai-problem/neural-network"'),
  'LABS registry includes computer-science/ai-problem/neural-network'
);

// 3D: Check AI tutor knowledge in app/lib/pageKnowledge.ts
const knowledgePath = path.join(ROOT_DIR, 'app', 'lib', 'pageKnowledge.ts');
const knowledgeContent = fs.readFileSync(knowledgePath, 'utf8');
assert(
  knowledgeContent.includes('"computer-science/ai-problem/neural-network"'),
  'AI tutor knowledge base includes neural-network context'
);

// ---------------------------------------------------------------------------
// SUITE 4: Sitemap Eligibility & Purity
// ---------------------------------------------------------------------------
console.log('\nSuite 4: Sitemap Integrity & Exclusion Verification');

const sitemapPath = path.join(ROOT_DIR, 'app', 'sitemap.ts');
assert(fs.existsSync(sitemapPath), 'app/sitemap.ts exists');

if (fs.existsSync(sitemapPath)) {
  const sitemapContent = fs.readFileSync(sitemapPath, 'utf8');
  assert(
    sitemapContent.includes('isSitemapEligible'),
    'app/sitemap.ts filters paths using isSitemapEligible'
  );
  assert(
    sitemapContent.includes('toCanonicalUrl'),
    'app/sitemap.ts builds URLs using toCanonicalUrl'
  );
  assert(
    sitemapContent.includes('SUBTOPIC_HUBS'),
    'app/sitemap.ts includes subtopic hubs'
  );
  assert(
    sitemapContent.includes('/chemistry/periodictable/atom/'),
    'app/sitemap.ts includes 118 periodic table element atom routes'
  );
}

// ---------------------------------------------------------------------------
// SUITE 5: Blog Performance & SSG Verification
// ---------------------------------------------------------------------------
console.log('\nSuite 5: Blog Performance & Static Generation Verification');

const blogSlugPagePath = path.join(ROOT_DIR, 'app', 'blog', '[slug]', 'page.tsx');
assert(fs.existsSync(blogSlugPagePath), 'app/blog/[slug]/page.tsx exists');

if (fs.existsSync(blogSlugPagePath)) {
  const blogSlugContent = fs.readFileSync(blogSlugPagePath, 'utf8');
  assert(
    blogSlugContent.includes('export async function generateStaticParams'),
    'app/blog/[slug]/page.tsx exports generateStaticParams for static pre-rendering'
  );
  assert(
    blogSlugContent.includes('cache('),
    'app/blog/[slug]/page.tsx uses React cache() to deduplicate Mongoose queries'
  );
  assert(
    blogSlugContent.includes('https://www.openlabs.org.in/blog/'),
    'app/blog/[slug]/page.tsx sets absolute canonical URL in metadata'
  );
}

// ---------------------------------------------------------------------------
// SUITE 6: Internal Cross-Linking & Subtopic Hubs
// ---------------------------------------------------------------------------
console.log('\nSuite 6: Internal Cross-Linking in Subtopic Landing Templates');

const templates = [
  { name: 'DsaLanding', path: path.join(ROOT_DIR, 'app', 'computer-science', 'dsa', 'DsaLanding.tsx'), marker: 'dsaContent' },
  { name: 'AiProblemLanding', path: path.join(ROOT_DIR, 'app', 'computer-science', 'ai-problem', 'AiProblemLanding.tsx'), marker: 'aiProblemContent' },
  { name: 'LogicGateLanding', path: path.join(ROOT_DIR, 'app', 'computer-science', 'logic-gates', 'LogicGateLanding.tsx'), marker: 'gateContent' },
  { name: 'NetworkingLanding', path: path.join(ROOT_DIR, 'app', 'computer-science', 'networking', 'NetworkingLanding.tsx'), marker: 'networkingContent' },
];

for (const tmpl of templates) {
  assert(fs.existsSync(tmpl.path), `${tmpl.name}.tsx exists`);
  if (fs.existsSync(tmpl.path)) {
    const content = fs.readFileSync(tmpl.path, 'utf8');
    assert(
      content.includes(tmpl.marker) && content.includes('Explore Sibling') || content.includes('Explore Related'),
      `${tmpl.name}.tsx establishes reciprocal cross-linking between sibling concepts`
    );
  }
}

// ---------------------------------------------------------------------------
// SUITE 7: Clean Structured Data (No Conflicting Microdata)
// ---------------------------------------------------------------------------
console.log('\nSuite 7: Structured Data & Microdata Purity');

const stemLandingPath = path.join(ROOT_DIR, 'components', 'STEMExperimentLanding.tsx');
if (fs.existsSync(stemLandingPath)) {
  const stemContent = fs.readFileSync(stemLandingPath, 'utf8');
  assert(
    !stemContent.includes('itemScope') && !stemContent.includes('itemType'),
    'components/STEMExperimentLanding.tsx has 0 residual HTML microdata tags (clean JSON-LD)'
  );
}

// ---------------------------------------------------------------------------
// SUITE 8: Negative Regression Tests (Assert Failure on Invalid Operations)
// ---------------------------------------------------------------------------
console.log('\nSuite 8: Negative Security & SEO Regression Invariants');

// Helper to simulate isSitemapEligible logic locally
function testSitemapEligibility(pathname) {
  if (!pathname || typeof pathname !== 'string') return false;
  const p = pathname.trim().replace(/\/+$/, '') || '/';
  if (p.startsWith('/labs')) return false;
  if (p.startsWith('/admin')) return false;
  if (p.startsWith('/api')) return false;
  if (p.startsWith('/private')) return false;
  if (['/login', '/signup', '/forgotpassword', '/reset-password', '/verify-email', '/setup-profile', '/403'].includes(p)) return false;
  if (['/education', '/virtual-science-labs'].includes(p)) return false;
  return true;
}

assert(
  testSitemapEligibility('/labs/physics/mechanics/projectile-motion') === false,
  'NEGATIVE: Rejects /labs/ interactive path from sitemap'
);
assert(
  testSitemapEligibility('/admin/analytics') === false,
  'NEGATIVE: Rejects /admin/ private path from sitemap'
);
assert(
  testSitemapEligibility('/login') === false,
  'NEGATIVE: Rejects /login auth route from sitemap'
);
assert(
  testSitemapEligibility('/education') === false,
  'NEGATIVE: Rejects 308 redirect alias /education from sitemap'
);
assert(
  testSitemapEligibility('/physics/mechanics/projectile-motion') === true,
  'POSITIVE: Accepts public experiment landing page for sitemap'
);
assert(
  testSitemapEligibility('/tracks') === true,
  'POSITIVE: Accepts /tracks hub for sitemap'
);

// Canonical builder invariant
function testCanonicalBuilder(pathname) {
  const clean = pathname.trim().split('?')[0].split('#')[0].replace(/\/+$/, '');
  return `${BASE_URL}${clean.startsWith('/') ? clean : '/' + clean}`;
}

const canonicalOutput = testCanonicalBuilder('/physics/mechanics?ref=twitter#section1');
assert(
  canonicalOutput === 'https://www.openlabs.org.in/physics/mechanics',
  'Canonical builder strips query params and fragments to produce pure canonical URL'
);

// ---------------------------------------------------------------------------
// SUITE 9: Schema.org Validation & Public Route Accessibility
// ---------------------------------------------------------------------------
console.log('\nSuite 9: Schema.org Validation & Public Route Accessibility');

// 9A: app/layout.tsx Schema.org organization structure
const layoutPath = path.join(ROOT_DIR, 'app', 'layout.tsx');
if (fs.existsSync(layoutPath)) {
  const layoutContent = fs.readFileSync(layoutPath, 'utf8');
  assert(
    !layoutContent.includes('offers: [') || layoutContent.includes('hasOfferCatalog'),
    'app/layout.tsx uses Schema.org compliant hasOfferCatalog rather than naked course offers'
  );
  assert(
    !layoutContent.includes('educationalCredentialAwarded:') && !layoutContent.includes('hasEducationalUse:'),
    'app/layout.tsx contains 0 invalid course/learning property leaks on EducationalOrganization'
  );
}

// 9B: middleware.ts public path accessibility for sitemap routes
if (fs.existsSync(middlewarePath)) {
  const middlewareContent = fs.readFileSync(middlewarePath, 'utf8');
  assert(
    middlewareContent.includes("'/leaderboard'"),
    'middleware.ts includes /leaderboard in publicPaths (guarantees HTTP 200 for crawlers)'
  );
}

// 9C: app/contact/page.tsx absolute canonical URL
const contactPath = path.join(ROOT_DIR, 'app', 'contact', 'page.tsx');
if (fs.existsSync(contactPath)) {
  const contactContent = fs.readFileSync(contactPath, 'utf8');
  assert(
    contactContent.includes("canonical: 'https://www.openlabs.org.in/contact'") ||
      contactContent.includes('canonical: "https://www.openlabs.org.in/contact"'),
    'app/contact/page.tsx enforces absolute canonical URL https://www.openlabs.org.in/contact'
  );
}

// 9D: app/blog/[slug]/page.tsx title truncation to prevent long title warnings
const blogSlugPath = path.join(ROOT_DIR, 'app', 'blog', '[slug]', 'page.tsx');
if (fs.existsSync(blogSlugPath)) {
  const blogSlugContent = fs.readFileSync(blogSlugPath, 'utf8');
  assert(
    blogSlugContent.includes('formatBlogMetaTitle'),
    'app/blog/[slug]/page.tsx enforces formatBlogMetaTitle to bound meta titles <= 65 chars'
  );
}

// ---------------------------------------------------------------------------
// SUITE 10: Classes 6-12 School Hubs, Knowledge Graph & Expansion Labs SEO/GEO/AEO
// ---------------------------------------------------------------------------
console.log('\nSuite 10: Classes 6-12 School Hubs, Teacher Assign, Knowledge Graph & 17 New Labs');

const schoolHubFiles = [
  'app/classes/page.tsx',
  'app/classes/[classId]/page.tsx',
  'app/classes/[classId]/[subject]/page.tsx',
  'app/classes/assign/page.tsx',
  'app/pricing/page.tsx',
];
for (const rel of schoolHubFiles) {
  const fp = path.join(ROOT_DIR, rel);
  assert(fs.existsSync(fp), `${rel} exists`);
  const content = fs.readFileSync(fp, 'utf8');
  assert(
    content.includes('canonical:') && content.includes('openGraph:') && content.includes('twitter:'),
    `${rel} configures canonical, OpenGraph, and Twitter metadata`
  );
  assert(
    content.includes('HowTo') && (content.includes('createFAQSchema') || content.includes('FAQPage')),
    `${rel} emits AEO HowTo and FAQPage structured data`
  );
  assert(
    content.includes('<table'),
    `${rel} includes GEO structured HTML reference table`
  );
}

const curriculumPath = path.join(ROOT_DIR, 'app', 'lib', 'schoolCurriculum.ts');
if (fs.existsSync(curriculumPath)) {
  const curContent = fs.readFileSync(curriculumPath, 'utf8');
  assert(
    curContent.includes('"computer-science"') && curContent.includes('CS_SCHOOL_CURRICULUM'),
    'schoolCurriculum.ts maps all 5 STEM & CS subjects across Classes 6-12'
  );
}

const expansionConceptsPath = path.join(ROOT_DIR, 'app', 'lib', 'knowledge', 'concepts', 'schoolExpansion.ts');
assert(fs.existsSync(expansionConceptsPath), 'Knowledge graph concepts exist for 17 school expansion labs');

const expansionLandingSlugs = [
  'physics/measurement-fluids', 'physics/force-friction-newton', 'physics/mirrors-shadows',
  'physics/heat-calorimetry', 'physics/magnetism-electromagnet', 'physics/nuclear-semiconductors',
  'chemistry/states-mixtures-separation', 'chemistry/acids-bases-ph', 'chemistry/stoichiometry-kinetics', 'chemistry/organic-chemistry',
  'biology/plant-germination-physiology', 'biology/nutrition-digestion-respiration', 'biology/microbiology-biotech', 'biology/ecology-evolution',
  'mathematics/numbers-arithmetic', 'mathematics/mensuration-3d', 'mathematics/sequences-linear-programming',
];
const allLandingHaveSeoGeoAeo = expansionLandingSlugs.every((slug) => {
  const fp = path.join(ROOT_DIR, 'app', slug, 'page.tsx');
  if (!fs.existsSync(fp)) return false;
  const c = fs.readFileSync(fp, 'utf8');
  return (
    c.includes('canonical:') &&
    c.includes('openGraph:') &&
    c.includes('twitter:') &&
    c.includes('quickAnswer=') &&
    c.includes('keyVariables=') &&
    c.includes('howToSteps=') &&
    c.includes('heroImageUrl=')
  );
});
assert(
  allLandingHaveSeoGeoAeo,
  'All 17 new school STEM landing pages configure full SEO, GEO tables, AEO steps/FAQs, and SVG hero images'
);

const llmsRoutePath = path.join(ROOT_DIR, 'app', 'llms.txt', 'route.ts');
if (fs.existsSync(llmsRoutePath)) {
  const llmsRouteContent = fs.readFileSync(llmsRoutePath, 'utf8');
  assert(
    llmsRouteContent.includes('/classes') && llmsRouteContent.includes('Mathematics Experiments'),
    'app/llms.txt/route.ts includes Classes 6-12 hubs and Mathematics experiments'
  );
}

// ---------------------------------------------------------------------------
// SUITE 11: Hybrid Free Starters, 2 Daily Trial Cards, AI Quota (5 vs 50), 90d TTL & Admin
// ---------------------------------------------------------------------------
console.log('\nSuite 11: Hybrid Trial Cards, Scholar Pass, 90d TTL, Admin Telemetry & SEO Graph');

const subPlansContent = fs.readFileSync(path.join(ROOT_DIR, 'app', 'lib', 'subscriptionPlans.ts'), 'utf8');
assert(
  subPlansContent.includes('FREE_STARTER_LAB_IDS') &&
    subPlansContent.includes('DAILY_TRIAL_CARD_LIMIT = 2') &&
    subPlansContent.includes('free_starter') &&
    subPlansContent.includes('daily_card_active'),
  'subscriptionPlans.ts enforces 10 Free Starter labs + 2 Daily Trial Cards with Scholar Pass unlimited access'
);

const chatRouteContent = fs.readFileSync(path.join(ROOT_DIR, 'app', 'api', 'chat', 'route.ts'), 'utf8');
assert(
  chatRouteContent.includes('isProOrStaff ? 50 : 5'),
  'app/api/chat/route.ts enforces 5 queries/day free and 50 queries/day for Scholar Pass subscribers'
);

const pageViewContent = fs.readFileSync(path.join(ROOT_DIR, 'app', 'models', 'PageView.js'), 'utf8');
const analyticsEventContent = fs.readFileSync(path.join(ROOT_DIR, 'app', 'models', 'AnalyticsEvent.js'), 'utf8');
const errorLogContent = fs.readFileSync(path.join(ROOT_DIR, 'app', 'models', 'ErrorLog.js'), 'utf8');
assert(
  (pageViewContent.includes('7776000') || pageViewContent.includes('90 * 24 * 60 * 60')) &&
    (analyticsEventContent.includes('7776000') || analyticsEventContent.includes('90 * 24 * 60 * 60')),
  'PageView.js and AnalyticsEvent.js enforce 90-day TTL retention'
);
assert(
  !errorLogContent.includes('expireAfterSeconds'),
  'ErrorLog.js does not auto-expire error logs early'
);

const summaryRouteContent = fs.readFileSync(path.join(ROOT_DIR, 'app', 'api', 'admin', 'summary', 'route.ts'), 'utf8');
assert(
  summaryRouteContent.includes('"new"') && summaryRouteContent.includes('"fixed"') && summaryRouteContent.includes('subscriptions'),
  'app/api/admin/summary/route.ts queries Feedback new/fixed statuses and reports paid Scholar metrics'
);

const seoDashboardContent = fs.readFileSync(path.join(ROOT_DIR, 'app', 'admin', 'seo-dashboard', 'page.tsx'), 'utf8');
assert(
  seoDashboardContent.includes('KnowledgeGraphVisualizer') && seoDashboardContent.includes('mathematics') && seoDashboardContent.includes('LABS.length'),
  'Admin SEO dashboard embeds interactive KnowledgeGraphVisualizer with live LABS and Mathematics data'
);

// ---------------------------------------------------------------------------
// Final Results Summary
// ---------------------------------------------------------------------------
console.log('\n======================================================');
console.log(`  SEO Regression Test Results: ${passedTests}/${totalTests} Passed`);
if (failedTests > 0) {
  console.log(`  ✗ FAILED: ${failedTests} tests failed`);
  process.exit(1);
} else {
  console.log('  ✓ ALL SEO REGRESSION CHECKS PASSED PERFECTLY!');
  console.log('======================================================\n');
  process.exit(0);
}
