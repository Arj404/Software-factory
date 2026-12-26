#!/usr/bin/env node
/**
 * design-audit.mjs — opt-in, standalone UI verification.
 *
 * Opens a page in Chromium (Playwright) across viewport tiers and runs heuristic
 * checks for common UI defects: horizontal overflow, focus-visible indicators,
 * tap target size, image alt text, approximate text contrast, and console errors.
 *
 * Usage:
 *   node scripts/design-audit.mjs <url-or-file> [--report] [options]
 *   node scripts/design-audit.mjs --url http://localhost:3000
 *   node scripts/design-audit.mjs --file ./index.html --report
 *
 * Options:
 *   --url <url>            Page URL to audit.
 *   --file <path>          Local HTML file to audit.
 *   --report               Write JSON report to artifact/task/ui-audit/report.json.
 *   --report-path <path>   Write JSON report to a custom path (implies --report).
 *   --screenshots <dir>    Save full-page screenshots per viewport to <dir>.
 *   --executable <path>    Force a specific Chromium binary.
 *   --timeout <ms>         Navigation timeout in milliseconds (default: 30000).
 *   -h, --help             Show this help.
 *
 * Playwright is optional and loaded via dynamic import. Install it only when
 * running this script:
 *   npm install --no-save playwright
 *   npx playwright install chromium
 *
 * Notes:
 *   - Heuristic, not a substitute for the observed visual review in
 *     prompts/UI-code-review.md. Use it as a lead and for a fast local pass.
 *   - Contrast is approximate (nearest opaque background); treat it as a lead.
 *   - Exit codes: 0 = no high findings, 2 = high findings present, 1 = error.
 */
import { existsSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const VIEWPORTS = [
  { name: 'mobile-360', width: 360, height: 800 },
  { name: 'mobile-480', width: 480, height: 844 },
  { name: 'tablet-768', width: 768, height: 1024 },
  { name: 'laptop-1024', width: 1024, height: 768 },
  { name: 'desktop-1280', width: 1280, height: 800 },
  { name: 'wide-1920', width: 1920, height: 1080 },
];

const DEFAULT_REPORT_PATH = 'artifact/task/ui-audit/report.json';

const USAGE = `Usage: node scripts/design-audit.mjs <url-or-file> [options]

Arguments:
  <url-or-file>          Page URL (http/https) or local HTML file path.

Options:
  --url <url>            Page URL to audit.
  --file <path>          Local HTML file to audit.
  --report               Write JSON report to ${DEFAULT_REPORT_PATH}.
  --report-path <path>   Write JSON report to a custom path (implies --report).
  --screenshots <dir>    Save full-page screenshots per viewport to <dir>.
  --executable <path>    Force a specific Chromium binary (or set PW_EXECUTABLE_PATH).
  --timeout <ms>         Navigation timeout in milliseconds (default: 30000).
  -h, --help             Show this help.

Viewports checked: ${VIEWPORTS.map((v) => v.width).join(', ')} px.
Exit codes: 0 = no high findings, 2 = high findings present, 1 = error.`;

function parseArgs(argv) {
  const args = {
    target: null,
    url: null,
    file: null,
    report: false,
    reportPath: null,
    screenshots: null,
    executable: null,
    timeout: 30000,
    help: false,
  };

  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '-h' || a === '--help') args.help = true;
    else if (a === '--url') args.url = argv[++i];
    else if (a === '--file') args.file = argv[++i];
    else if (a === '--report') args.report = true;
    else if (a === '--report-path') {
      args.reportPath = argv[++i];
      args.report = true;
    } else if (a === '--screenshots') args.screenshots = argv[++i];
    else if (a === '--executable') args.executable = argv[++i];
    else if (a === '--timeout') {
      const ms = Number.parseInt(argv[++i], 10);
      if (!Number.isFinite(ms) || ms <= 0) {
        throw new Error('--timeout must be a positive integer in milliseconds.');
      }
      args.timeout = ms;
    } else if (a.startsWith('-')) {
      throw new Error(`Unknown option: ${a}`);
    } else if (!args.target) {
      args.target = a;
    } else {
      throw new Error(`Unexpected extra argument: ${a}`);
    }
  }

  if (args.help) return args;

  const rawTarget = args.url || args.file || args.target;
  if (!rawTarget) {
    throw new Error('Provide a URL (--url <http…>) or a file path (--file <path> or positional).');
  }
  return { ...args, target: rawTarget };
}

function targetToUrl(target) {
  if (/^https?:\/\//i.test(target)) return target;
  const filePath = target.startsWith('file://') ? fileURLToPath(target) : resolve(target);
  if (!existsSync(filePath)) {
    throw new Error(`File not found: ${filePath}`);
  }
  return pathToFileURL(filePath).href;
}

// Runs inside the page. Returns structured findings for the current viewport.
function inPageChecks() {
  const findings = [];
  const push = (severity, check, message, detail) =>
    findings.push({ severity, check, message, detail: detail || null });

  const vw = window.innerWidth;

  // 1. Horizontal overflow
  const docW = document.documentElement.scrollWidth;
  if (docW > vw + 1) {
    const wide = [...document.querySelectorAll('*')]
      .filter((el) => el.getBoundingClientRect().right > vw + 1)
      .slice(0, 5)
      .map((el) => {
        const cls =
          el.className && typeof el.className === 'string'
            ? '.' + el.className.trim().split(/\s+/).filter(Boolean)[0]
            : '';
        return el.tagName.toLowerCase() + (cls || '');
      });
    push(
      'high',
      'horizontal-overflow',
      `Page is ${docW}px wide at ${vw}px viewport (horizontal scroll).`,
      wide.join(', '),
    );
  }

  // 2. Image alt text
  const imgs = [...document.querySelectorAll('img')];
  const noAlt = imgs.filter((im) => im.getAttribute('alt') === null);
  if (noAlt.length) {
    const sample = noAlt
      .slice(0, 3)
      .map((im) => im.getAttribute('src') || '(inline image)')
      .join(', ');
    push(
      'high',
      'img-alt',
      `${noAlt.length} <img> missing alt attribute.`,
      noAlt.length <= 3 ? sample : `${noAlt.length} images; first: ${sample}`,
    );
  }

  // 3. Tap targets (mobile viewports only)
  if (vw <= 480) {
    const small = [...document.querySelectorAll('a,button,[role=button],input,select')]
      .filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && (r.width < 44 || r.height < 44);
      })
      .slice(0, 5)
      .map((el) => {
        const r = el.getBoundingClientRect();
        return `${el.tagName.toLowerCase()} ${Math.round(r.width)}×${Math.round(r.height)}`;
      });
    if (small.length) {
      push(
        'medium',
        'tap-target',
        `Interactive targets < 44×44px on mobile.`,
        small.join(', '),
      );
    }
  }

  // 4. Focus visibility (sample of focusables)
  const focusables = [
    ...document.querySelectorAll(
      'a[href],button,input,select,textarea,[tabindex]:not([tabindex="-1"])',
    ),
  ];
  let checked = 0;
  let noFocus = 0;
  for (const el of focusables) {
    if (checked >= 25) break;
    if (el.disabled) continue;
    if (el.closest('[inert]')) continue;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) continue;
    el.focus();
    if (document.activeElement !== el) continue;
    checked++;
    const s = getComputedStyle(el);
    const hasOutline = s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0;
    const hasShadow = s.boxShadow && s.boxShadow !== 'none';
    if (!hasOutline && !hasShadow) noFocus++;
    el.blur();
  }
  if (noFocus > 0) {
    push(
      'high',
      'focus-visible',
      `${noFocus}/${checked} sampled interactive elements show no visible focus indicator.`,
    );
  }

  // 5. Approximate text contrast (sampled)
  const toRgb = (c) => {
    const m = c.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const p = m[1].split(',').map((x) => parseFloat(x));
    return { r: p[0], g: p[1], b: p[2], a: p[3] ?? 1 };
  };
  const lum = ({ r, g, b }) => {
    const f = (v) => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const ratio = (a, b) => {
    const L1 = lum(a);
    const L2 = lum(b);
    return (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
  };
  const bgOf = (el) => {
    let n = el;
    while (n) {
      const c = toRgb(getComputedStyle(n).backgroundColor);
      if (c && c.a !== 0) return c;
      n = n.parentElement;
    }
    return { r: 255, g: 255, b: 255, a: 1 };
  };
  const textEls = [...document.querySelectorAll('p,span,a,li,h1,h2,h3,h4,button,label,td')]
    .filter((el) => (el.textContent || '').trim().length > 1 && el.offsetParent !== null)
    .slice(0, 120);
  let lowContrast = 0;
  const lowSamples = [];
  for (const el of textEls) {
    const s = getComputedStyle(el);
    const fg = toRgb(s.color);
    if (!fg) continue;
    const bg = bgOf(el);
    const size = parseFloat(s.fontSize);
    const bold = parseInt(s.fontWeight, 10) >= 700;
    const large = size >= 24 || (size >= 18.66 && bold);
    const need = large ? 3 : 4.5;
    const actual = ratio(fg, bg);
    if (actual < need - 0.05) {
      lowContrast++;
      if (lowSamples.length < 3) {
        lowSamples.push(
          `${el.tagName.toLowerCase()} ${actual.toFixed(2)}:1 (need ${need}:1)`,
        );
      }
    }
  }
  if (lowContrast > 0) {
    push(
      'medium',
      'contrast',
      `~${lowContrast}/${textEls.length} sampled text nodes below WCAG AA contrast (approximate).`,
      lowSamples.join('; '),
    );
  }

  return findings;
}

// Scroll through the full page to trigger lazy-loaded media and reveal animations.
async function autoScroll(page) {
  await page.evaluate(async () => {
    await new Promise((res) => {
      let y = 0;
      const step = Math.max(200, Math.floor(window.innerHeight * 0.8));
      const timer = setInterval(() => {
        window.scrollBy(0, step);
        y += step;
        if (y >= document.body.scrollHeight) {
          clearInterval(timer);
          res();
        }
      }, 80);
    });
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(300);
}

async function loadPlaywright() {
  try {
    return await import('playwright');
  } catch (err) {
    console.error('design-audit requires Playwright, which is not installed or failed to load.');
    console.error('Install it with:');
    console.error('  npm install --no-save playwright');
    console.error('  npx playwright install chromium');
    console.error(`(or set PW_EXECUTABLE_PATH to an existing Chromium binary)`);
    console.error(`Detail: ${err && err.message ? err.message : err}`);
    process.exit(1);
  }
}

async function launchBrowser(chromium, executable) {
  const exe = executable || process.env.PW_EXECUTABLE_PATH;
  try {
    return await chromium.launch(exe ? { executablePath: exe } : {});
  } catch (err) {
    // Fall back to a common preinstalled path in managed CI images.
    if (!exe) {
      try {
        return await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
      } catch {
        // fall through to the clear install message
      }
    }
    throw new Error(
      `Could not launch Chromium: ${err.message}\n` +
        'Install browsers with: npx playwright install chromium (or set PW_EXECUTABLE_PATH).',
    );
  }
}

async function main() {
  let args;
  try {
    args = parseArgs(process.argv);
  } catch (err) {
    console.error(`Error: ${err.message}`);
    console.error(USAGE);
    process.exit(1);
  }

  if (args.help) {
    console.log(USAGE);
    return;
  }

  let targetUrl;
  try {
    targetUrl = targetToUrl(args.target);
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }

  const { chromium } = await loadPlaywright();
  let browser;
  try {
    browser = await launchBrowser(chromium, args.executable);
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }

  const consoleErrors = [];
  const results = [];
  const screenshotDir = args.screenshots ? resolve(args.screenshots) : null;
  if (screenshotDir) await mkdir(screenshotDir, { recursive: true });

  for (const vp of VIEWPORTS) {
    const ctx = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      deviceScaleFactor: 1,
    });
    const page = await ctx.newPage();
    page.on('console', (m) => {
      if (m.type() === 'error') consoleErrors.push({ viewport: vp.name, message: m.text() });
    });
    page.on('pageerror', (e) => {
      consoleErrors.push({ viewport: vp.name, message: `pageerror: ${e.message}` });
    });

    try {
      await page
        .goto(targetUrl, { waitUntil: 'networkidle', timeout: args.timeout })
        .catch(() => page.goto(targetUrl, { waitUntil: 'load', timeout: args.timeout }));
      await page.waitForTimeout(400);
      await autoScroll(page);

      let shot = null;
      if (screenshotDir) {
        shot = resolve(screenshotDir, `${vp.name}.png`);
        await page.screenshot({ path: shot, fullPage: true });
      }

      const findings = await page.evaluate(inPageChecks);
      results.push({ vp, shot, findings });
    } catch (err) {
      await ctx.close();
      await browser.close();
      console.error(`Error navigating to ${targetUrl} at ${vp.name}: ${err.message}`);
      process.exit(1);
    }
    await ctx.close();
  }
  await browser.close();

  // Aggregate findings (dedupe by check+message+detail, tracking viewports).
  const agg = new Map();
  for (const { vp, findings } of results) {
    for (const f of findings) {
      const key = `${f.check}|${f.message}|${f.detail || ''}`;
      if (!agg.has(key)) agg.set(key, { ...f, viewports: [] });
      agg.get(key).viewports.push(vp.name);
    }
  }
  const order = { high: 0, medium: 1, low: 2 };
  const findings = [...agg.values()].sort((a, b) => order[a.severity] - order[b.severity]);

  const summary = { high: 0, medium: 0, low: 0, consoleErrors: consoleErrors.length };
  for (const f of findings) summary[f.severity]++;
  if (consoleErrors.length) {
    summary.high++;
    findings.push({
      severity: 'high',
      check: 'console-errors',
      message: `${consoleErrors.length} console error(s) recorded across viewports.`,
      detail: consoleErrors
        .slice(0, 5)
        .map((e) => `[${e.viewport}] ${e.message}`)
        .join(' | '),
      viewports: [...new Set(consoleErrors.map((e) => e.viewport))],
    });
    findings.sort((a, b) => order[a.severity] - order[b.severity]);
  }

  const report = {
    tool: 'design-audit',
    target: targetUrl,
    generatedAt: new Date().toISOString(),
    viewports: results.map(({ vp, shot, findings: vpFindings }) => ({
      name: vp.name,
      width: vp.width,
      height: vp.height,
      screenshot: shot ? relative(process.cwd(), shot) : null,
      findings: vpFindings,
    })),
    findings,
    consoleErrors,
    summary,
  };

  console.log(`\ndesign-audit — ${targetUrl}`);
  console.log(`Viewports: ${VIEWPORTS.map((v) => v.width).join(' / ')} px`);
  console.log(
    `Findings: ${summary.high} high · ${summary.medium} medium · ${summary.low} low · ${summary.consoleErrors} console errors`,
  );
  for (const f of findings) {
    console.log(
      `  [${f.severity}] ${f.check} — ${f.message}${f.detail ? ` (${f.detail})` : ''} @ ${f.viewports.join(', ')}`,
    );
  }
  if (summary.high === 0 && summary.medium === 0 && summary.low === 0) {
    console.log('  No heuristic findings.');
  }

  if (args.report) {
    const reportPath = resolve(args.reportPath || DEFAULT_REPORT_PATH);
    await mkdir(dirname(reportPath), { recursive: true });
    await writeFile(reportPath, JSON.stringify(report, null, 2), 'utf8');
    console.log(`JSON report: ${relative(process.cwd(), reportPath)}`);
  }

  process.exit(summary.high > 0 ? 2 : 0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
