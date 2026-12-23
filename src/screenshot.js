/**
 * Screenshot Capture Module
 * Uses Puppeteer to capture viewport screenshots of archived pages
 */
import puppeteer from 'puppeteer';
import path from 'path';
import fs from 'fs';
import config from '../config.js';
let browser = null;

/**
 * Initialize Puppeteer browser instance
 * @returns {Promise<Browser>}
 */
export async function initBrowser() {
    if (!browser) {
        browser = await puppeteer.launch({
            headless: config.puppeteer.headless,
        });
    }
    return browser;
}

/**
 * Close browser instance
 */
export async function closeBrowser() {
    if (browser) {
        await browser.close();
        browser = null;
    }
}

/**
 * Ensure screenshots directory exists
 */
export function ensureScreenshotsDir() {
    const dir = config.output.screenshotsDir;
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
}

/**
 * Navigate to page with timeout handling - captures whatever has loaded
 * @param {Page} page - Puppeteer page instance
 * @param {string} url - URL to navigate to
 * @returns {Promise<{ timedOut: boolean, error: string | null }>}
 */
export async function navigateWithFallback(page, url) {
    try {
        await page.goto(url, {
            waitUntil: 'domcontentloaded',
            timeout: config.puppeteer.timeout,
        });
        return { timedOut: false, error: null };
    } catch (error) {
        if (error.message.includes('timeout') || error.message.includes('Timeout')) {
            console.log('  ⚠ Navigation timeout - capturing partial page load...');
            return { timedOut: true, error: null };
        }
        console.log(`  ⚠ Navigation error: ${error.message} - attempting to continue...`);
        return { timedOut: false, error: error.message };
    }
}

const INTERNATIONAL_HOMEPAGE = /\/web\/\d+[a-z_]*\/https?:\/\/(www\.)?bbc\.com\/?([?#]|$)/;

// BBC geo-lookup script (~2014-2016 pages). The archived copy reports uk:0 (the
// crawler was outside the UK), which makes the page redirect to bbc.com and stop
// parsing before <body>. Serve a stub that reports a UK visitor instead.
const FIG_SCRIPT = /\/frameworks\/fig\/\d+\/fig\.js/;
const UK_FIG_STUB = `(function(){
var o={uk:1,ck:0,ad:0,ap:0,tb:0,mb:0,eu:0};
window.orb=window.orb||{};
orb.fig=function(k){return arguments.length?o[k]:o};
window.define&&define('orb/fig',o);
})();`;

async function blockInternationalRedirect(page) {
    await page.setRequestInterception(true);
    page.on('request', (request) => {
        if (FIG_SCRIPT.test(request.url())) {
            request
                .respond({ status: 200, contentType: 'application/javascript', body: UK_FIG_STUB })
                .catch(() => {});
            return;
        }

        const isClientRedirect =
            request.isNavigationRequest() &&
            request.frame() === page.mainFrame() &&
            request.redirectChain().length === 0;

        if (isClientRedirect && INTERNATIONAL_HOMEPAGE.test(request.url())) {
            console.log('  Blocked redirect to bbc.com');
            // Other error codes replace the current page with a Chrome error page
            request.abort('aborted').catch(() => {});
            return;
        }
        request.continue().catch(() => {});
    });
}

async function waitForHeadlinesOrOffline(page, selectors, timeout) {
    try {
        const state = await page.waitForFunction(
            (sels) => {
                if (document.body?.innerText.includes('Temporarily Offline')) return 'offline';
                return sels.some((sel) => document.querySelector(sel)) && 'ready';
            },
            { timeout, polling: 100 },
            selectors,
        );
        return (await state.jsonValue()) === 'offline';
    } catch {
        return false;
    }
}

/**
 * Get a page instance for link extraction
 * @param {string} archiveUrl
 * @param {number} year - The year of the snapshot (for selector selection)
 * @returns {Promise<{ page: Page | null, error: string | null, partial: boolean }>}
 */
export async function getPage(archiveUrl, year) {
    try {
        await initBrowser();
        const page = await browser.newPage();

        await page.setViewport(config.puppeteer.viewport);
        await blockInternationalRedirect(page);

        let navResult = await navigateWithFallback(page, archiveUrl);

        let offline = await waitForHeadlinesOrOffline(page, config.yearConfigs[year], 5000);

        if (offline && config.retryOfflinePages) {
            console.log('  Received offline page, retrying with a full refresh in 3s...');
            await new Promise((resolve) => setTimeout(resolve, 3000));
            // Disable cache so the retry is a hard refresh
            await page.setCacheEnabled(false);
            navResult = await navigateWithFallback(page, archiveUrl);
            offline = await waitForHeadlinesOrOffline(page, config.yearConfigs[year], 5000);
        }

        return {
            page,
            error: navResult.error,
            partial: navResult.timedOut || navResult.error !== null,
            offline,
        };
    } catch (error) {
        return { page: null, error: error.message, partial: false };
    }
}

/**
 * Capture screenshot from an already-loaded page
 * @param {Page} page - Puppeteer page instance
 * @param {string} date - Date for filename (yyyy-mm-dd)
 * @returns {Promise<{ success: boolean, screenshotPath: string | null, error: string | null }>}
 */
export async function captureScreenshotFromPage(page, date) {
    ensureScreenshotsDir();
    const screenshotPath = path.join(config.output.screenshotsDir, `${date}.jpg`);

    try {
        await page.waitForNetworkIdle({ idleTime: 500, timeout: 5000 }).catch(() => {});
        await page.screenshot({
            path: screenshotPath,
            type: 'jpeg',
            quality: 85,
            clip: {
                x: 0,
                y: 0,
                width: config.puppeteer.viewport.width,
                height: config.puppeteer.viewport.height,
            },
        });

        console.log(`  Screenshot saved: ${screenshotPath}`);
        return { success: true, screenshotPath, error: null };
    } catch (error) {
        console.error(`  Screenshot error: ${error.message}`);
        return { success: false, screenshotPath: null, error: error.message };
    }
}
