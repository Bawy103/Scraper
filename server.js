const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const { scrapeStakeholders } = require('./scraper');
const { geocodeLocation } = require('./geocoder');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

// Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// API endpoint voor het scrapen van stakeholders
app.post('/api/scrape', async (req, res) => {
    try {
        const { location, radius, searchTerms } = req.body;
        
        if (!location) {
            return res.status(400).json({ error: 'Locatie is verplicht' });
        }

        console.log(`Scraping gestart voor locatie: ${location}, straal: ${radius}m`);
        
        // Geocoding van de locatie
        const coordinates = await geocodeLocation(location);
        if (!coordinates) {
            return res.status(400).json({ error: 'Locatie kon niet worden gevonden' });
        }

        // Scrapen van stakeholders
        const stakeholders = await scrapeStakeholders(coordinates, radius, searchTerms);
        
        res.json({
            success: true,
            data: stakeholders,
            coordinates: coordinates,
            totalFound: stakeholders.length
        });

    } catch (error) {
        console.error('Fout bij scrapen:', error);
        res.status(500).json({ 
            error: 'Er is een fout opgetreden bij het scrapen',
            details: error.message 
        });
    }
});

// API endpoint voor geocoding
app.post('/api/geocode', async (req, res) => {
    try {
        const { location } = req.body;
        
        if (!location) {
            return res.status(400).json({ error: 'Locatie is verplicht' });
        }

        const coordinates = await geocodeLocation(location);
        
        if (!coordinates) {
            return res.status(400).json({ error: 'Locatie kon niet worden gevonden' });
        }

        res.json({
            success: true,
            coordinates: coordinates
        });

    } catch (error) {
        console.error('Fout bij geocoding:', error);
        res.status(500).json({ 
            error: 'Er is een fout opgetreden bij geocoding',
            details: error.message 
        });
    }
});

// Export endpoints
app.post('/api/export/csv', async (req, res) => {
    try {
        const { data } = req.body;
        
        if (!data || !Array.isArray(data)) {
            return res.status(400).json({ error: 'Geen geldige data voor export' });
        }

        const { exportToCSV } = require('./scraper');
        const filename = `stakeholders_${new Date().toISOString().split('T')[0]}.csv`;
        const filePath = await exportToCSV(data, filename);
        
        res.download(filePath, filename, (err) => {
            if (err) {
                console.error('Download fout:', err);
            }
        });

    } catch (error) {
        console.error('CSV export fout:', error);
        res.status(500).json({ error: 'Export naar CSV mislukt' });
    }
});

app.post('/api/export/json', async (req, res) => {
    try {
        const { data } = req.body;
        
        if (!data || !Array.isArray(data)) {
            return res.status(400).json({ error: 'Geen geldige data voor export' });
        }

        const { exportToJSON } = require('./scraper');
        const filename = `stakeholders_${new Date().toISOString().split('T')[0]}.json`;
        const filePath = await exportToJSON(data, filename);
        
        res.download(filePath, filename, (err) => {
            if (err) {
                console.error('Download fout:', err);
            }
        });

    } catch (error) {
        console.error('JSON export fout:', error);
        res.status(500).json({ error: 'Export naar JSON mislukt' });
    }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
    console.log(`Server draait op http://localhost:${PORT}`);
    console.log('Stakeholder Scraper is klaar voor gebruik!');
}); 