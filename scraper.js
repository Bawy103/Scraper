const puppeteer = require('puppeteer');
const { createObjectCsvWriter } = require('csv-writer');
const path = require('path');
const fs = require('fs');

// Zoektermen
const DEFAULT_SEARCH_TERMS = [
    'school', 'basisschool', 'middelbare school', 'universiteit',
    'supermarkt', 'winkel', 'restaurant', 'café', 'bar',
    'ziekenhuis', 'kliniek', 'apotheek', 'dokter',
    'politiebureau', 'brandweer', 'ambulance',
    'kinderopvang', 'dagverblijf',
    'kerk', 'moskee', 'synagoge',
    'bibliotheek', 'museum', 'theater',
    'sportclub', 'fitness', 'zwembad',
    'park', 'speeltuin', 'recreatie',
    'kantoor', 'bedrijf', 'industrie'
];

// Hoofdfunctie
async function scrapeStakeholders(coordinates, radius, customSearchTerms = []) {
    const browser = await puppeteer.launch({
        headless: false, // Zichtbaar om te debuggen
        slowMo: 50,
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox'
        ]
    });

    try {
        console.log('Browser gestart, begin scraping...');
        
        const allStakeholders = [];
        const searchTerms = customSearchTerms.length > 0 ? customSearchTerms : DEFAULT_SEARCH_TERMS;

        for (const term of searchTerms) {
            console.log(`Zoeken naar: ${term}`);
            const stakeholders = await searchStakeholders(browser, coordinates, radius, term);
            allStakeholders.push(...stakeholders);
            await new Promise(resolve => setTimeout(resolve, 2000));
        }

        const uniqueStakeholders = removeDuplicates(allStakeholders);
        console.log(`Totaal ${uniqueStakeholders.length} unieke stakeholders gevonden`);
        return uniqueStakeholders;

    } catch (error) {
        console.error('Fout bij scrapen:', error);
        throw error;
    } finally {
        await browser.close();
    }
}

// Automatisch scrollen om alle resultaten te laden
async function autoScrollResults(page) {
    let lastHeight = await page.evaluate('document.body.scrollHeight');
    let reachedEnd = false;
    let tries = 0;
    while (!reachedEnd && tries < 20) {
        await page.evaluate(() => {
            const resultsPane = document.querySelector('[role="main"]');
            if (resultsPane) {
                resultsPane.scrollBy(0, 1000);
            } else {
                window.scrollBy(0, 1000);
            }
        });
        await new Promise(resolve => setTimeout(resolve, 1200));
        const newHeight = await page.evaluate('document.body.scrollHeight');
        if (newHeight === lastHeight) {
            reachedEnd = true;
        } else {
            lastHeight = newHeight;
        }
        tries++;
    }
}

// Helper: Cookie consent automatisch accepteren
async function handleGoogleConsent(page) {
    try {
        // Wacht tot consent zichtbaar is (max 5s)
        const consentSelector = 'form[action*="consent"] button, [jsname="higCR"]';
        const found = await page.$(consentSelector);
        if (found) {
            console.log('Cookie consent gevonden, accepteer automatisch...');
            // Probeer op "Alles accepteren" te klikken
            await page.evaluate(() => {
                const acceptBtn = Array.from(document.querySelectorAll('button')).find(btn => btn.textContent && btn.textContent.toLowerCase().includes('accepteer'));
                if (acceptBtn) acceptBtn.click();
            });
            await page.waitForTimeout(2000); // wacht tot melding verdwijnt
        }
    } catch (e) {
        console.log('Cookie consent niet gevonden of niet aangeklikt:', e.message);
    }
}

// Stakeholders per zoekterm
async function searchStakeholders(browser, coordinates, radius, searchTerm) {
    const page = await browser.newPage();
    try {
        await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36');
        const zoom = 15;
        const mapsUrl = `https://www.google.com/maps/search/${encodeURIComponent(searchTerm)}/@${coordinates.lat},${coordinates.lon},${zoom}z`;
        console.log(`Navigeren naar: ${mapsUrl}`);
        await page.goto(mapsUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
        await handleGoogleConsent(page); // Accepteer cookies indien nodig
        await new Promise(resolve => setTimeout(resolve, 4000));
        await autoScrollResults(page); // Scroll om alle resultaten te laden
        const stakeholders = await extractStakeholders(page, searchTerm);
        // Filter op radius
        const filtered = await filterByRadius(stakeholders, coordinates, radius);
        return filtered;
    } catch (error) {
        if (error.message && error.message.includes('net::ERR_SOCKET_NOT_CONNECTED')) {
            console.error(`Netwerkfout bij zoeken naar ${searchTerm}, probeer opnieuw...`);
            try {
                await new Promise(resolve => setTimeout(resolve, 2000));
                await page.goto(mapsUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
                await handleGoogleConsent(page);
                await new Promise(resolve => setTimeout(resolve, 4000));
                await autoScrollResults(page);
                const stakeholders = await extractStakeholders(page, searchTerm);
                const filtered = await filterByRadius(stakeholders, coordinates, radius);
                return filtered;
            } catch (retryError) {
                console.error(`Tweede poging mislukt voor ${searchTerm}:`, retryError.message);
                return [];
            }
        }
        console.error(`Fout bij zoeken naar ${searchTerm}:`, error.message);
        return [];
    } finally {
        await page.close();
    }
}

// Filter op radius (adres of coördinaten)
const axios = require('axios');
async function filterByRadius(stakeholders, center, radius) {
    const filtered = [];
    for (const s of stakeholders) {
        let lat = null, lon = null;
        // Probeer adres te geocoderen
        if (s.adres && s.adres !== '(adres niet gevonden)') {
            try {
                const url = `https://nominatim.openstreetmap.org/search`;
                const params = { q: s.adres, format: 'json', limit: 1 };
                const response = await axios.get(url, { params, headers: { 'User-Agent': 'StakeholderScraper/1.0' } });
                if (response.data && response.data.length > 0) {
                    lat = parseFloat(response.data[0].lat);
                    lon = parseFloat(response.data[0].lon);
                }
            } catch (e) { /* negeer */ }
        }
        if (lat && lon) {
            const dist = haversine(center.lat, center.lon, lat, lon);
            if (dist <= radius) {
                filtered.push(s);
            }
        } else {
            // Geen adres, voeg toe als fallback
            filtered.push(s);
        }
    }
    if (!filtered.length) {
        console.log('Geen resultaten binnen de opgegeven straal gevonden!');
    }
    return filtered;
}
// Haversine formule (meter)
function haversine(lat1, lon1, lat2, lon2) {
    function toRad(x) { return x * Math.PI / 180; }
    const R = 6371000;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
}

// Verbeterde extractStakeholders
async function extractStakeholders(page, searchTerm) {
    try {
        await page.waitForSelector('[role="article"], .hfpxzc', {timeout: 10000});
        const isCaptcha = await page.evaluate(() => {
            return !!document.querySelector('form[action*="/sorry/"]') || !!document.querySelector('input#captcha');
        });
        if (isCaptcha) {
            console.error('Google captcha gedetecteerd! Probeer het later opnieuw of met een ander IP.');
            return [];
        }
        const stakeholders = await page.evaluate((term) => {
            const results = [];
            const cards = document.querySelectorAll('[role="article"], .hfpxzc');
            cards.forEach((card, index) => {
                // Naam
                let naam = card.querySelector('div[aria-label]')?.getAttribute('aria-label')
                    || card.querySelector('h3, h2, span')?.textContent?.trim()
                    || card.querySelector('.qBF1Pd')?.textContent?.trim()
                    || card.querySelector('a')?.textContent?.trim()
                    || `Onbekende ${term} ${index + 1}`;
                // Adres
                let adres = '';
                const adresNode = Array.from(card.querySelectorAll('span, div')).find(el => el.textContent && (el.textContent.includes('straat') || el.textContent.match(/\d{4}\s?[A-Z]{2}/) || el.textContent.match(/\d+\s[A-Za-z]+/)));
                if (adresNode) {
                    adres = adresNode.textContent.trim();
                } else {
                    const altAdres = card.querySelector('.rllt__details span')?.textContent?.trim();
                    adres = altAdres || '(adres niet gevonden)';
                }
                // Telefoon
                let telefoon = '';
                const telNode = Array.from(card.querySelectorAll('span, div')).find(el => el.textContent && el.textContent.match(/^0[0-9\-\s]{8,}$/));
                if (telNode) {
                    telefoon = telNode.textContent.trim();
                }
                // Website
                let website = '';
                const websiteNode = card.querySelector('a[href^="http"]');
                if (websiteNode) {
                    website = websiteNode.getAttribute('href');
                }
                results.push({
                    naam,
                    type: term,
                    adres,
                    telefoon,
                    website,
                    zoekterm: term
                });
            });
            return results;
        }, searchTerm);
        if (!stakeholders.length) {
            console.log('Geen stakeholders gevonden na extractie!');
        }
        return stakeholders;
    } catch (error) {
        console.error('Fout bij extraheren van stakeholders:', error);
        return [];
    }
}

// Duplicaten filteren
function removeDuplicates(stakeholders) {
    const seen = new Set();
    return stakeholders.filter(stakeholder => {
        const key = `${stakeholder.naam.toLowerCase()}-${stakeholder.website.toLowerCase()}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
    });
}

// CSV-export
async function exportToCSV(stakeholders, filename = 'stakeholders.csv') {
    const exportDir = path.join(__dirname, 'exports');
    if (!fs.existsSync(exportDir)) {
        fs.mkdirSync(exportDir, { recursive: true });
    }

    const filePath = path.join(exportDir, filename);

    const csvWriter = createObjectCsvWriter({
        path: filePath,
        header: [
            { id: 'naam', title: 'Stakeholder' },
            { id: 'type', title: 'Soort stakeholder' },
            { id: 'adres', title: 'Adres' },
            { id: 'telefoon', title: 'Contactgegevens' },
            { id: 'website', title: 'Website' },
            { id: 'zoekterm', title: 'Zoekterm' }
        ]
    });

    await csvWriter.writeRecords(stakeholders);
    console.log(`CSV geëxporteerd naar: ${filePath}`);
    return filePath;
}

// JSON-export
async function exportToJSON(stakeholders, filename = 'stakeholders.json') {
    const exportDir = path.join(__dirname, 'exports');
    if (!fs.existsSync(exportDir)) {
        fs.mkdirSync(exportDir, { recursive: true });
    }

    const filePath = path.join(exportDir, filename);
    fs.writeFileSync(filePath, JSON.stringify(stakeholders, null, 2));
    console.log(`JSON geëxporteerd naar: ${filePath}`);
    return filePath;
}

module.exports = {
    scrapeStakeholders,
    exportToCSV,
    exportToJSON,
    DEFAULT_SEARCH_TERMS
};
