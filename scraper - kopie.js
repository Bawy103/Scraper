const puppeteer = require('puppeteer');
const { createObjectCsvWriter } = require('csv-writer');
const path = require('path');
const fs = require('fs');

// Standaard zoektermen voor stakeholders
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

/**
 * Hoofdfunctie voor het scrapen van stakeholders
 */
async function scrapeStakeholders(coordinates, radius, customSearchTerms = []) {
    const browser = await puppeteer.launch({
        headless: true,
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage',
            '--disable-accelerated-2d-canvas',
            '--no-first-run',
            '--no-zygote',
            '--disable-gpu'
        ]
    });

    try {
        console.log('Browser gestart, begin scraping...');
        
        const allStakeholders = [];
        const searchTerms = customSearchTerms.length > 0 ? customSearchTerms : DEFAULT_SEARCH_TERMS;
        
        // Voor elke zoekterm stakeholders zoeken
        for (const term of searchTerms) {
            console.log(`Zoeken naar: ${term}`);
            const stakeholders = await searchStakeholders(browser, coordinates, radius, term);
            allStakeholders.push(...stakeholders);
            
            // Korte pauze tussen zoekopdrachten om rate limiting te voorkomen
            await new Promise(resolve => setTimeout(resolve, 2000));
        }

        // Duplicaten verwijderen op basis van naam en adres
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

/**
 * Zoekt stakeholders voor een specifieke zoekterm
 */
async function searchStakeholders(browser, coordinates, radius, searchTerm) {
    const page = await browser.newPage();
    
    try {
        // User agent instellen om detectie te voorkomen
        await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36');
        
        // Google Maps URL samenstellen
        const mapsUrl = `https://www.google.com/maps/search/${encodeURIComponent(searchTerm)}/@${coordinates.lat},${coordinates.lon},${radius/1000}z`;
        console.log(`Navigeren naar: ${mapsUrl}`);
        
        await page.goto(mapsUrl, { waitUntil: 'networkidle2', timeout: 30000 });
        
        // Wachten tot de resultaten geladen zijn
        await page.waitForSelector('[role="main"]', { timeout: 10000 });
        
        // Scroll om meer resultaten te laden
        await scrollForMoreResults(page);
        
        // Stakeholders extraheren
        const stakeholders = await extractStakeholders(page, searchTerm);
        
        return stakeholders;

    } catch (error) {
        console.error(`Fout bij zoeken naar ${searchTerm}:`, error.message);
        return [];
    } finally {
        await page.close();
    }
}

/**
 * Scrollt door de resultaten om meer te laden
 */
async function scrollForMoreResults(page) {
    try {
        // Scroll naar beneden om meer resultaten te laden
        await page.evaluate(() => {
            const scrollContainer = document.querySelector('[role="main"]');
            if (scrollContainer) {
                scrollContainer.scrollTop = scrollContainer.scrollHeight;
            }
        });
        
        // Wachten op nieuwe content
        await new Promise(resolve => setTimeout(resolve, 2000));
        
    } catch (error) {
        console.log('Scrollen mislukt, doorgaan met beschikbare resultaten');
    }
}

/**
 * Extraheert stakeholder informatie van de pagina
 */
async function extractStakeholders(page, searchTerm) {
    try {
        const stakeholders = await page.evaluate((term) => {
            const results = [];
            const elements = document.querySelectorAll('[role="article"]');
            
            elements.forEach((element, index) => {
                try {
                    // Naam extraheren
                    const nameElement = element.querySelector('h3, [data-value="title"]');
                    const name = nameElement ? nameElement.textContent.trim() : `Onbekende ${term} ${index + 1}`;
                    
                    // Adres extraheren
                    const addressElement = element.querySelector('[data-value="address"], [aria-label*="adres"]');
                    const address = addressElement ? addressElement.textContent.trim() : 'Adres niet beschikbaar';
                    
                    // Telefoonnummer extraheren
                    const phoneElement = element.querySelector('[data-value="phone"], [aria-label*="telefoon"]');
                    const phone = phoneElement ? phoneElement.textContent.trim() : '';
                    
                    // Website extraheren
                    const websiteElement = element.querySelector('a[href*="http"]');
                    const website = websiteElement ? websiteElement.href : '';
                    
                    // Rating extraheren
                    const ratingElement = element.querySelector('[aria-label*="sterren"]');
                    const rating = ratingElement ? ratingElement.getAttribute('aria-label') : '';
                    
                    if (name && name !== 'Onbekende') {
                        results.push({
                            naam: name,
                            type: term,
                            adres: address,
                            telefoon: phone,
                            website: website,
                            rating: rating,
                            zoekterm: term
                        });
                    }
                } catch (error) {
                    console.log('Fout bij extraheren van element:', error);
                }
            });
            
            return results;
        }, searchTerm);
        
        return stakeholders;
        
    } catch (error) {
        console.error('Fout bij extraheren van stakeholders:', error);
        return [];
    }
}

/**
 * Verwijdert duplicaten op basis van naam en adres
 */
function removeDuplicates(stakeholders) {
    const seen = new Set();
    return stakeholders.filter(stakeholder => {
        const key = `${stakeholder.naam.toLowerCase()}-${stakeholder.adres.toLowerCase()}`;
        if (seen.has(key)) {
            return false;
        }
        seen.add(key);
        return true;
    });
}

/**
 * Exporteert stakeholders naar CSV
 */
async function exportToCSV(stakeholders, filename = 'stakeholders.csv') {
    const csvWriter = createObjectCsvWriter({
        path: path.join(__dirname, 'exports', filename),
        header: [
            { id: 'naam', title: 'Stakeholder' },
            { id: 'type', title: 'Soort stakeholder' },
            { id: 'adres', title: 'Adres' },
            { id: 'telefoon', title: 'Contactgegevens' },
            { id: 'website', title: 'Website' },
            { id: 'rating', title: 'Rating' },
            { id: 'zoekterm', title: 'Zoekterm' }
        ]
    });

    // Export directory maken als deze niet bestaat
    const exportDir = path.join(__dirname, 'exports');
    if (!fs.existsSync(exportDir)) {
        fs.mkdirSync(exportDir, { recursive: true });
    }

    await csvWriter.writeRecords(stakeholders);
    console.log(`CSV geëxporteerd naar: ${path.join(exportDir, filename)}`);
    
    return path.join(exportDir, filename);
}

/**
 * Exporteert stakeholders naar JSON
 */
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