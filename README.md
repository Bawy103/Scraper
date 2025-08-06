# Stakeholder Scraper

Een volledig functionele webapp die automatisch **omgevingsstakeholders** verzamelt op basis van een opgegeven locatie en straal. De applicatie gebruikt Google Maps scraping om relevante stakeholders te vinden en exporteert de resultaten naar CSV of JSON.

## 🚀 Functies

### ✅ Volledig Geïmplementeerd
- **Gebruikersinvoer**: Locatie, straal en zoektermen
- **Google Maps Scraping**: Automatisch zoeken naar stakeholders
- **Geocoding**: Gratis OpenStreetMap service voor adres naar coördinaten conversie
- **Export**: CSV en JSON export functionaliteit
- **Moderne UI**: Responsive design met real-time feedback
- **Open Source**: Geen betaalde API's, alleen gratis tools

### 📋 Standaard Zoektermen
De app zoekt automatisch naar:
- **Onderwijs**: school, basisschool, middelbare school, universiteit
- **Winkels**: supermarkt, winkel, restaurant, café, bar
- **Zorg**: ziekenhuis, kliniek, apotheek, dokter
- **Overheid**: politiebureau, brandweer, ambulance
- **Kinderopvang**: kinderopvang, dagverblijf
- **Religie**: kerk, moskee, synagoge
- **Cultuur**: bibliotheek, museum, theater
- **Sport**: sportclub, fitness, zwembad
- **Recreatie**: park, speeltuin, recreatie
- **Zakelijk**: kantoor, bedrijf, industrie

## 🛠️ Installatie

### Vereisten
- Node.js (versie 14 of hoger)
- npm of yarn
- Windows, macOS of Linux

### Stap 1: Clone en Installeer
```bash
# Navigeer naar de project directory
cd stakeholder-scraper

# Installeer dependencies
npm install
```

### Stap 2: Start de Applicatie
```bash
# Start de server
npm start

# Of voor development met auto-reload
npm run dev
```

### Stap 3: Open de Applicatie
Open je browser en ga naar: `http://localhost:3000`

## 📖 Gebruik

### 1. Locatie Invoeren
- Voer een **adres**, **plaatsnaam** of **postcode** in
- Voorbeelden: "Amsterdam", "Hoofdstraat 1, Rotterdam", "1234 AB"

### 2. Straal Instellen
- Kies een **zoekstraal** tussen 100 en 50.000 meter
- Standaard: 1000 meter (1 km)

### 3. Zoektermen (Optioneel)
- Laat leeg voor **standaard zoektermen**
- Of voer **eigen zoektermen** in, gescheiden door komma's
- Voorbeeld: "school, supermarkt, restaurant"

### 4. Start Scraping
- Klik op **"Start Scraping"**
- De app toont real-time voortgang
- Resultaten verschijnen automatisch

### 5. Export Resultaten
- **CSV Export**: Download als spreadsheet
- **JSON Export**: Download als gestructureerde data
- Bestanden worden automatisch gedownload

## 📊 Output Formaat

### CSV Export
```csv
Stakeholder,Soort stakeholder,Adres,Contactgegevens,Website,Rating,Zoekterm
Basisschool De Zon,Onderwijs,Zonstraat 12 Amsterdam,0299-123456,www.basisschooldezon.nl,4.5 sterren,school
Bakkerij Smits,Commercieel,Broodplein 5 Amsterdam,www.bakkersmits.nl,,restaurant
```

### JSON Export
```json
[
  {
    "naam": "Basisschool De Zon",
    "type": "school",
    "adres": "Zonstraat 12, Amsterdam",
    "telefoon": "0299-123456",
    "website": "www.basisschooldezon.nl",
    "rating": "4.5 sterren",
    "zoekterm": "school"
  }
]
```

## 🔧 Technische Details

### Backend (Node.js)
- **Express.js**: Web server
- **Puppeteer**: Headless browser voor Google Maps scraping
- **Axios**: HTTP requests voor geocoding
- **CSV-Writer**: CSV export functionaliteit

### Frontend (Vanilla JavaScript)
- **Moderne UI**: CSS Grid en Flexbox
- **Real-time feedback**: Progress bars en status updates
- **Responsive design**: Werkt op alle apparaten
- **Export functionaliteit**: Direct download van resultaten

### Geocoding
- **OpenStreetMap Nominatim**: Gratis geocoding service
- **Reverse geocoding**: Coördinaten naar adres conversie
- **Rate limiting**: Respecteert API limieten

### Scraping
- **Google Maps**: Automatisch zoeken naar stakeholders
- **Headless browser**: Puppeteer voor web scraping
- **Rate limiting**: Pauzes tussen requests om detectie te voorkomen
- **Error handling**: Robuuste foutafhandeling

## 🚨 Belangrijke Opmerkingen

### Legaal Gebruik
- ✅ **Toegestaan**: Persoonlijk gebruik en kleine projecten
- ✅ **Respecteer**: Google's Terms of Service
- ⚠️ **Vermijd**: Massale scraping of commerciële exploitatie
- ⚠️ **Gebruik**: Alleen voor legitieme doeleinden

### Rate Limiting
- De app heeft **ingebouwde pauzes** tussen requests
- **Respecteert** API limieten van OpenStreetMap
- **Voorkomt** detectie door Google

### Privacy
- **Geen data opslag**: Resultaten worden niet opgeslagen
- **Lokale verwerking**: Alles gebeurt op je eigen computer
- **Geen tracking**: Geen analytics of tracking

## 🐛 Troubleshooting

### Veelvoorkomende Problemen

#### 1. "Locatie kon niet worden gevonden"
- **Oplossing**: Probeer een specifiekere locatie
- **Voorbeeld**: "Amsterdam Centrum" in plaats van "Amsterdam"

#### 2. "Geen stakeholders gevonden"
- **Oplossing**: Vergroot de zoekstraal
- **Oplossing**: Probeer andere zoektermen

#### 3. "Scraping fout"
- **Oplossing**: Controleer je internetverbinding
- **Oplossing**: Probeer het later opnieuw

#### 4. "Export mislukt"
- **Oplossing**: Controleer of je browser downloads toestaat
- **Oplossing**: Probeer een andere browser

### Debug Mode
Voor uitgebreide logging:
```bash
# Start met debug logging
DEBUG=* npm start
```

## 📈 Uitbreidingen

### Mogelijke Toevoegingen
- **Google Sheets integratie**: Automatische export naar sheets
- **E-mail notificaties**: Resultaten per e-mail versturen
- **Filters**: Specifieke stakeholder types filteren
- **Batch processing**: Meerdere locaties tegelijk
- **API endpoints**: REST API voor externe integratie

### Custom Zoektermen
Voeg je eigen zoektermen toe in `scraper.js`:
```javascript
const CUSTOM_SEARCH_TERMS = [
    'jouw-zoekterm-1',
    'jouw-zoekterm-2'
];
```

## 🤝 Bijdragen

### Bug Reports
- Open een issue op GitHub
- Beschrijf het probleem duidelijk
- Voeg screenshots toe indien mogelijk

### Feature Requests
- Beschrijf de gewenste functionaliteit
- Leg uit waarom het nuttig is
- Voeg voorbeelden toe

### Code Bijdragen
- Fork het project
- Maak een feature branch
- Submit een pull request

## 📄 Licentie

Dit project is vrijgegeven onder de MIT licentie. Zie `LICENSE` voor details.

## ⚖️ Disclaimer

Deze applicatie is ontwikkeld voor educatieve en persoonlijke doeleinden. Gebruikers zijn verantwoordelijk voor het naleven van alle toepasselijke wetten en servicevoorwaarden. De ontwikkelaars zijn niet aansprakelijk voor misbruik van deze software.

---

**Gemaakt met ❤️ voor het verzamelen van omgevingsstakeholders** 