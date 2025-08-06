const axios = require('axios');

/**
 * Converteert een locatie (adres, plaatsnaam, etc.) naar coördinaten
 * Gebruikt OpenStreetMap's Nominatim service (gratis)
 */
async function geocodeLocation(location) {
    try {
        console.log(`Geocoding locatie: ${location}`);
        
        // OpenStreetMap Nominatim API (gratis)
        const url = 'https://nominatim.openstreetmap.org/search';
        const params = {
            q: location,
            format: 'json',
            limit: 1,
            addressdetails: 1
        };

        const response = await axios.get(url, { 
            params,
            headers: {
                'User-Agent': 'StakeholderScraper/1.0'
            }
        });

        if (response.data && response.data.length > 0) {
            const result = response.data[0];
            const coordinates = {
                lat: parseFloat(result.lat),
                lon: parseFloat(result.lon),
                display_name: result.display_name
            };
            
            console.log(`Geocoding succesvol: ${coordinates.lat}, ${coordinates.lon}`);
            return coordinates;
        } else {
            console.log(`Geen resultaten gevonden voor: ${location}`);
            return null;
        }

    } catch (error) {
        console.error('Fout bij geocoding:', error.message);
        return null;
    }
}

/**
 * Controleert of een locatie geldige coördinaten heeft
 */
function isValidCoordinates(lat, lon) {
    return lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180;
}

/**
 * Converteert coördinaten naar een leesbaar adres (reverse geocoding)
 */
async function reverseGeocode(lat, lon) {
    try {
        const url = 'https://nominatim.openstreetmap.org/reverse';
        const params = {
            lat: lat,
            lon: lon,
            format: 'json',
            addressdetails: 1
        };

        const response = await axios.get(url, { 
            params,
            headers: {
                'User-Agent': 'StakeholderScraper/1.0'
            }
        });

        if (response.data && response.data.display_name) {
            return response.data.display_name;
        } else {
            return `${lat}, ${lon}`;
        }

    } catch (error) {
        console.error('Fout bij reverse geocoding:', error.message);
        return `${lat}, ${lon}`;
    }
}

module.exports = {
    geocodeLocation,
    isValidCoordinates,
    reverseGeocode
}; 