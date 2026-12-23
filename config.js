/**
 * Configuration for BBC Historical Scraper
 */

// Year-specific selector chains for different BBC layouts
const yearConfigs = {
    2025: ['main ul:first-of-type li div[spacing="2"] a', 'main ul li a'],
    2024: ['main ul:first-of-type li div[spacing="2"] a', 'main ul li a'],
    2023: ['main ul:first-of-type li div[spacing="2"] a', 'main ul li a'],
    2022: ['main ul:first-of-type li div[spacing="2"] a', 'main ul li a'],
    2021: [
        'main ul:first-of-type li div[spacing="2"] a',
        'main ul li a',
        'main#main-content div[class*="-Container"]:nth-of-type(1) ul li p a',
        'main#main-content div[class*="-Container"]:nth-of-type(2) ul li p a',
        'main#main-content div[class*="-Container"]:nth-of-type(3) ul li p a',
        'section.module--promo ul li h3 a',
        'main#main-content div[class*="-Container"] ul li p a',
        'section.uk-hero-promos-container div a.top-story',
        'section.top-stories-container a.top-story',
    ],
    2020: [
        'main#main-content div[class*="-Container"]:nth-of-type(1) ul li p a',
        'main#main-content div[class*="-Container"]:nth-of-type(2) ul li p a',
        'main#main-content div[class*="-Container"]:nth-of-type(3) ul li p a',
        'section.module--promo ul li h3 a',
        'section.uk-hero-promos-container div a.top-story',
        'section.top-stories-container a.top-story',
    ],
    2019: [
        'section.uk-hero-promos-container div a.top-story',
        'section.top-stories-container a.top-story',
    ],
    2018: [
        'section.uk-hero-promos-container div a.top-story',
        'section.top-stories-container a.top-story',
    ],
    2017: ['section.module--promo ul li h3 a'],
    2016: [
        'section.module--promo ul li h3 a',
        'section.uk-hero-promos-container a',
        'section.top-stories-container .top-stories__stories a',
    ],
    2015: [
        'div.promo .hero2 a.hero_image_link',
        'div#dz-gridbbcnow .promo-panel h4 a',
        'div#dz-gridbbcnow .grid-slot-container:nth-of-type(2) .top-story h4 a',
        'div#dz-gridbbcnow .grid-slot-container:nth-of-type(2) .top-story + .headline ul li a',
        'div.promo div.container div a',
        'section.uk-hero-promos-container a',
        'section.top-stories-container .top-stories__stories a',
    ],
    2014: [
        'div#promo2 dl.news dt a',
        '#news div#news_hero a',
        '#news #news_hero_mini a',
        '#news #news_moreTopStories ul li a',
        'div#dz-gridbbcnow .promo-panel h4 a',
        'div#dz-gridbbcnow .grid-slot-container:nth-of-type(2) .top-story h4 a',
        'div#dz-gridbbcnow .grid-slot-container:nth-of-type(2) .top-story + .headline ul li a',
    ],
    2013: [
        'div#promo2 dl.news dt a',
        '#news div#news_hero a',
        '#news #news_hero_mini a',
        '#news #news_moreTopStories ul li a',
    ],
    2012: [
        'div#promo2 dl.news dt a',
        'div#promo_carousel dl.news dt a',
        '#news div#news_hero a',
        '#news #news_hero_mini a',
        '#news #news_moreTopStories ul li a',
    ],
    2011: [
        'div#promo h3 a',
        'div#news div#news_hero a.heroLink',
        'div#promo2 dl.news dt a',
        '#news div#news_hero a',
        '#news #news_hero_mini a',
        '#news #news_moreTopStories ul li a',
    ],
    2010: [
        'div#promo h3 a',
        'div#news div#news_hero a.heroLink',
        'div#promo2 dl.news dt a',
        '#news div#news_hero a',
        '#news #news_hero_mini a',
        '#news #news_moreTopStories ul li a',
        'div#blq-content div#hpFeatureBoxInt h3 a',
        'div#hpColOne div.carousel ol li p a',
        'div#hpColOne ul li p a',
    ],
    2009: [
        'div#blq-content div#hpFeatureBoxInt h3 a',
        'div#hpColOne div.carousel ol li p a',
        'div#hpColOne ul li p a',
    ],

    // Fallback for any year not specifically handled
    default: [
        'div[type="article"] a',
        'article a',
        'main a',
        'h3 a',
        'h2 a',
        '.story a',
        '.headline a',
        'section a',
    ],
};

const config = {
    rateLimitDelay: 1500,  // Wayback Machine recommends ~1-2 seconds between requests
    enableScreenshots: true,
    randomMode: false, // when disabled will process all dates between start and end
    randomCount: 5,
    retryOfflinePages: false, // when enabled, retries a "Temporarily Offline" page once with a hard refresh
    // Output settings
    output: {
        resultsFile: './results.json',
        screenshotsDir: './screenshots',
    },
    // Puppeteer settings
    puppeteer: {
        headless: 'new', // Use new headless mode
        viewport: {
            width: 1920,
            height: 1080,
        },
        timeout: 60000, // 1 minute for very slow archive pages
        extractionDelay: 0, // Delay before extracting links (ms)
    },
    // Link extraction settings
    yearConfigs,
    linksToExtract: 5,
};

export default config;
