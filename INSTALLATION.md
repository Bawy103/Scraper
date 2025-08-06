# Installatie Instructies

## Vereisten

Voordat je de Stakeholder Scraper kunt gebruiken, moet je eerst Node.js installeren.

### 1. Node.js Installeren

#### Optie A: Download van officiële website
1. Ga naar [nodejs.org](https://nodejs.org/)
2. Download de **LTS (Long Term Support)** versie
3. Voer het installatieprogramma uit
4. Volg de installatie-instructies

#### Optie B: Via Windows Package Manager (als beschikbaar)
```powershell
# Als je winget hebt
winget install OpenJS.NodeJS

# Of via Chocolatey
choco install nodejs
```

### 2. Verificatie
Na installatie, controleer of alles werkt:
```powershell
node --version
npm --version
```

Je zou output moeten zien zoals:
```
v18.17.0
9.6.7
```

### 3. Dependencies Installeren
```powershell
# Navigeer naar de project directory
cd stakeholder-scraper

# Installeer alle dependencies
npm install
```

### 4. Applicatie Starten
```powershell
# Start de server
npm start
```

### 5. Open de Applicatie
Open je browser en ga naar: `http://localhost:3000`

## Troubleshooting

### "npm is not recognized"
- **Oplossing**: Herstart je computer na Node.js installatie
- **Oplossing**: Controleer of Node.js correct is geïnstalleerd

### "Permission denied"
- **Oplossing**: Voer PowerShell uit als Administrator
- **Oplossing**: Controleer je antivirus instellingen

### "Port 3000 is already in use"
- **Oplossing**: Sluit andere applicaties die poort 3000 gebruiken
- **Oplossing**: Of wijzig de poort in `server.js`

## Alternatieve Installatie Methoden

### Via Docker (Geavanceerd)
Als je Docker hebt geïnstalleerd:

```dockerfile
# Dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

```bash
# Build en run
docker build -t stakeholder-scraper .
docker run -p 3000:3000 stakeholder-scraper
```

### Via nvm (Node Version Manager)
Voor gebruikers die meerdere Node.js versies willen beheren:

```bash
# Installeer nvm-windows
# Download van: https://github.com/coreybutler/nvm-windows/releases

# Installeer Node.js via nvm
nvm install 18.17.0
nvm use 18.17.0
```

## Systeem Vereisten

### Minimum Vereisten
- **OS**: Windows 10/11, macOS 10.15+, of Linux
- **RAM**: 4GB (8GB aanbevolen)
- **Opslag**: 1GB vrije ruimte
- **Internet**: Breedband verbinding

### Aanbevolen Specificaties
- **OS**: Windows 11 of macOS 12+
- **RAM**: 8GB of meer
- **Opslag**: SSD met 2GB vrije ruimte
- **Internet**: Snelle, stabiele verbinding

## Veiligheid

### Antivirus Software
Sommige antivirus programma's kunnen Puppeteer blokkeren. Voeg deze uitzonderingen toe:
- `node_modules/puppeteer/`
- `stakeholder-scraper/`

### Firewall
Zorg ervoor dat de applicatie toegang heeft tot:
- Poort 3000 (lokale server)
- Internet toegang (voor scraping en geocoding)

## Support

Als je problemen ondervindt:

1. **Controleer de logs**: Kijk naar foutmeldingen in de terminal
2. **Update Node.js**: Zorg dat je de nieuwste LTS versie gebruikt
3. **Herstart**: Sluit alle terminals en herstart je computer
4. **Reinstall**: Verwijder en herinstalleer Node.js indien nodig

---

**Nadat je Node.js hebt geïnstalleerd, ga terug naar de hoofd-README voor gebruiksinstructies.** 