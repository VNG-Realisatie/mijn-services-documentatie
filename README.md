| Eigenaar                                                  | Ingevuld door   |
| --------------------------------------------------------- | --------------- |
| Project Omnichannel - MijnServices / Team Dienstverlening | Rutger ter Borg |

<hr/>

# MijnServices Documentatie

Deze repository bevat de documentatie, standaarden, specificaties en architectuur voor **MijnServices**: de interactielaag tussen overheidsbrede kanalen voor burgers en ondernemers (zoals MijnOmgevingen, portalen, KCC/balie) en de uitvoerende systemen en registraties van gemeenten, Rijk en uitvoeringsorganisaties.

Het doel van MijnServices is om publieke dienstverlening van buiten naar binnen begrijpelijk, proactief en betrouwbaar te maken door te standaardiseren op wat burgers en ondernemers willen weten, doen of volgen — over kanalen en organisaties heen.

## Inhoud van de documentatie

De documentatie is onderverdeeld in de volgende onderdelen:

- **[Klantreis en principes](docs/mijn-services/klantreis-en-principes)** — Generieke klantreizen, interactietypen en ontwerpprincipes.
- **[Bouwstenen](docs/mijn-services/bouwstenen)** — De 8 MijnServices-bouwstenen (MijnTaken, MijnZaken, MijnAgenda, MijnBerichten, MijnContactmomenten, MijnGesprekken, MijnProducten en MijnProfiel) inclusief interactiepatronen en functionele informatiemodellen.
- **[Schermprofielen](docs/mijn-services/schermprofielen)** — Schermprofielen en functioneel ontwerp voor portalen en apps (in lijn met het NL Design System, ingedeeld in Overzicht, Context en Uitvoering).
- **[Interactie API](docs/mijn-services/interactie-api)** — De gestandaardiseerde **Interactie API** (inclusief use-cases, schermbeschrijvingen en interactieve API-referentie).
- **[Aansluitprofielen](docs/mijn-services/aansluitprofielen)** — Gestandaardiseerde koppelingen tussen de interactielaag en bronsystemen (zoals Open VTB, ZGW API, NotifyNL).
- **[Architectuur en standaarden](docs/mijn-services/architectuur-en-standaarden)** — Referentiekaders, open standaarden en architectuurprincipes.

## Lokale documentatiesite

Deze repository bevat een complete Docusaurus-omgeving om de documentatie lokaal te bekijken en te ontwikkelen:

```bash
pnpm install
pnpm start
```

De documentatie is vervolgens interactief beschikbaar op `http://localhost:3000`.
De versies van Docusaurus, React en Mermaid zijn afgestemd op DON, maar worden niet automatisch gesynchroniseerd. Een lokale build garandeert geen compatibiliteit met DON.

### Validatie & Build

```bash
# Typecheck
pnpm typecheck

# Controleer OpenAPI-specificatie met Spectral
pnpm lint:api

# Bouw de productiesite (controleert interne links, anchors en afbeeldingen)
pnpm build

# Controleer interne én externe links in de gegenereerde build/
pnpm check:links
```

## Publicatie naar developer.overheid.nl (DON)

Een belangrijk publicatiekanaal voor MijnServices is de kennisbank van [developer.overheid.nl](https://developer.overheid.nl). Om de documentatie daar naadloos te integreren, beschikt de repository over een geautomatiseerde exportflow:

- **Draft-ondersteuning**: Pagina's met `draft: true` in de YAML frontmatter worden lokaal wel getoond, maar bij de export automatisch uitgesloten.
- **Linkcontrole**: Bij de productiebuild (`pnpm build`) controleert Docusaurus op kapotte interne links, anchors en afbeeldingen (`throw`). Vervolgens controleert `pnpm check:links` (`linkinator`) zowel interne als externe URL's en fragmenten in `build/`.
- **Export genereren**:
  ```bash
  pnpm export:don
  ```
  Dit commando draait eerst de productiebuild en linkchecker, en exporteert daarna via `scripts/export-don.mjs` (`pnpm export:don:bundle`) de niet-draft documentatie (`docs/mijn-services/`) en bijbehorende afbeeldingen (`static/img/mijn-services/`) naar `dist/don/`.
- **Geautomatiseerde levering**: Bij elke push naar `main` bouwt en controleert GitHub Actions (`.github/workflows/sync-don.yml`) eerst alle links en publiceert bij slagen de kant-en-klare export naar de distributiebranch `dist-don`. De geautomatiseerde export bevat ook `source.json` met de SHA van de broncommit op `main`.

## Tooling

### Scherm-snapshots ophalen (Playwright)

Automatisch screenshots genereren vanuit Storybook op basis van de definities in `docs/mijn-services/schermprofielen/schermprofiel.yaml`:

```bash
pnpm capture:screens
```

Dit script (`scripts/capture-screen-snapshots.mjs`) bezoekt de Storybook render-bronnen met de juiste viewport, slaat stabiele PNG-snapshots op onder `static/img/mijn-services/schermen/` en werkt het `capture-manifest.json` bij.

### Validatie van aansluitprofielen (Python)

Voor het valideren van aansluitprofielen is aanvullende tooling aanwezig onder `tools/mijn-services/`:

```bash
cd tools/mijn-services
poetry install
poetry run mijn-services validate
```

## Licentie

EUPL 1.2 — zie [LICENSE](LICENSE).
