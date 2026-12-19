---
sidebar_position: 2
sidebar_label: MijnZaken
title: MijnZaken
description: Kanaalonafhankelijk overzicht, duiding en voortgang bij lopende en afgeronde dienstverlening.
sidebar_custom_props:
  icon: /img/mijn-services/icons/mijn-zaken.svg
---

import ModelWeergave from '../../\_model/ModelWeergave';

# MijnZaken

MijnZaken brengt de context, voortgang en documenten van overheidsdienstverlening samen. De bouwsteen maakt voor inwoners en ondernemers begrijpelijk wat er speelt, wat de huidige stand van zaken betekent en wat de verwachte vervolgstappen zijn, onafhankelijk van het kanaal of het onderliggende zaaksysteem.

## Doel en gebruikersbehoeften

Een inwoner of ondernemer wil iets voor elkaar krijgen in het dagelijks leven of bedrijf (een vergunning, voorziening, subsidie of melding). MijnZaken ondersteunt het interactiemoment waarin iemand wil weten hoe het met die aanvraag of melding staat, wat er al gebeurd is en wat men kan verwachten.

Statusinformatie vermindert onzekerheid, voorkomt onnodig herhaald contact en geeft duidelijkheid over waar iemand aan toe is.

| Vraag van de gebruiker                                            | Wat MijnZaken ondersteunt                                                          |
| :---------------------------------------------------------------- | :--------------------------------------------------------------------------------- |
| **Welke aanvragen of meldingen lopen er bij de overheid?**        | Overzicht van lopende en afgeronde dossiers.                                       |
| **Waar staat mijn aanvraag en wat betekent dat nu voor mij?**     | De actuele fase vertaald naar begrijpelijke taal en herkenbare mijlpalen.          |
| **Wat is de verwachte volgende stap en wanneer hoor ik iets?**    | Inzicht in de verwachte behandeltermijn of wat de overheid nu doet.                |
| **Wat is er definitief besloten en welke stukken horen daarbij?** | Inzage in formele besluiten, documenten, eerdere contactmomenten en het resultaat. |
| **Moet ik zelf nog iets doen om verder te kunnen?**               | Maakt vervolgstappen en eventuele openstaande acties in de context zichtbaar.      |

## Scope en samenhang

MijnZaken richt zich op de context, status en historie van de behandeling. Andere bouwstenen vullen dit aan:

- **MijnZaken** toont de voortgang, het actuele beeld en formele documenten van een zaak.
- Actiegerichte handelingen (zoals een document aanleveren of leges betalen) worden afgehandeld via [MijnTaken](../mijn-taken/index.md).
- Vragen stellen of digitaal overleg voeren loopt via MijnGesprekken.
- Formele notificaties en berichten lopen via [MijnBerichten](../mijn-berichten/index.md).
- Interne behandelprocessen, werkverdeling en dossieropbouw blijven binnen de vak- en zaaksystemen van de behandelende organisatie.

## Use cases

<span id="uc-zkn-01" />

### UC-ZKN-01: Zaakoverzicht openen

**Doel:** Overzicht krijgen van lopende en gesloten zaken en de juiste zaak kunnen selecteren.

MijnZaken ondersteunt dat de gebruiker:

- een overzicht heeft van lopende en gesloten zaken waarbij hij daadwerkelijk betrokkene is;
- lopende zaken in één oogopslag ziet en kan onderscheiden op onderwerp en actualiteit;
- het totaal aantal zaken ziet, bijvoorbeeld '89 zaken';
- per zaak de naam of omschrijving, het zaaknummer als unieke referentie en de datum van aanvraag of start ziet;
- per zaak ziet of deze open of gesloten is;
- per zaak de actuele status en, indien aanwezig, het resultaat ziet;
- direct ziet welke organisatie de zaak behandelt en wanneer er voor het laatst iets is gewijzigd;
- duidelijke uitleg krijgt wanneer er geen zaken beschikbaar zijn.

**Resultaat:** De gebruiker heeft overzicht over zijn zaken en kan de juiste zaak selecteren om de context ervan te raadplegen.

#### SD-ZKN-01: Zaakoverzicht openen

De ingelogde inwoner of ondernemer opent het zaakoverzicht in MijnOmgeving. MijnOmgeving vraagt bij het Zaakregistratiecomponent (ZRC) de zaken op waarbij de gebruiker betrokkene is. Het ZRC haalt bij het Zaaktyperegistratiecomponent (ZTC) de omschrijvingen op van de bijbehorende statustypen en resultaattypen. MijnOmgeving toont per zaak de actuele status en, indien aanwezig, het resultaat.

```mermaid
sequenceDiagram
    autonumber
    actor I as Inwoner / ondernemer
    participant MO as MijnOmgeving
    participant ZRC as Zaak<br/>registratie<br/>component
    participant ZTC as Zaaktype<br/>registratie<br/>component

    Note over I,MO: Start: Gebruiker is ingelogd
    I->>MO: Open zaakoverzicht
    MO->>ZRC: Haal zaken van de betrokkene op
    ZRC->>ZTC: Haal statustypen en resultaattypen op
    ZTC-->>ZRC: Statustypen en resultaattypen
    ZRC-->>MO: Zaken met actuele status<br/>en eventueel resultaat
    MO-->>I: Toon zaakoverzicht
```

| Nr. | Toelichting |
| ---: | --- |
| 1 | De ingelogde inwoner of ondernemer opent het zaakoverzicht om de eigen zaken te raadplegen. |
| 2 | MijnOmgeving vraagt bij het ZRC de zaken op waar de gebruiker betrokkene is. |
| 3 | Het ZRC vraagt bij het ZTC de definities op van de statustypen en resultaattypen die bij de gevonden zaken horen. |
| 4 | Het ZTC levert de gevraagde definities, inclusief de bijbehorende omschrijvingen. |
| 5 | Het ZRC levert de gevonden zaken aan MijnOmgeving, met per zaak de geregistreerde status en, indien aanwezig, het resultaat en de bijbehorende omschrijvingen. |
| 6 | MijnOmgeving toont de ontvangen zaken in het zaakoverzicht. |

<span id="uc-zkn-02" />

### UC-ZKN-02: Zaken zoeken en filteren

**Doel:** Lopende en gesloten zaken kunnen terugvinden in het zaakoverzicht.

MijnZaken ondersteunt dat de gebruiker:

- afgeronde zaken en uitkomsten uit het verleden kan terugvinden en filteren;
- zaken kan filteren op open of gesloten;
- zaken kan doorzoeken op naam of omschrijving;
- ziet hoeveel zaken zijn gevonden van het totale aantal zaken, bijvoorbeeld '12 van 89 zaken'.

**Resultaat:** De gebruiker ziet de zaken die aan de zoek- en filtercriteria voldoen en kan de juiste zaak selecteren.

#### SD-ZKN-02: Zaken zoeken en filteren

De inwoner of ondernemer voert een zoekterm in of wijzigt het filter voor open en gesloten zaken. MijnOmgeving stuurt de zoekterm en het gekozen filter naar het Zaakregistratiecomponent (ZRC). Het ZRC vraagt de bijbehorende statustypegegevens op bij het Zaaktyperegistratiecomponent (ZTC) en levert de zaken die aan de criteria voldoen. MijnOmgeving toont hoeveel zaken zijn gevonden van het totale aantal zaken van de gebruiker.

```mermaid
sequenceDiagram
    autonumber
    actor I as Inwoner / ondernemer
    participant MO as MijnOmgeving
    participant ZRC as Zaak<br/>registratie<br/>component
    participant ZTC as Zaaktype<br/>registratie<br/>component

    Note over I,MO: Start: Gebruiker bekijkt het zaakoverzicht
    I->>MO: Geef zoekterm op of wijzig filter
    MO->>ZRC: Zoek zaken van de betrokkene<br/>met zoekterm en filter
    ZRC->>ZTC: Haal statustypegegevens op
    ZTC-->>ZRC: Statustypegegevens
    ZRC-->>MO: Gevonden zaken met statusgegevens,<br/>aantal gevonden zaken en totaal
    MO-->>I: Toon gevonden zaken en aantallen
```

| Nr. | Toelichting |
| ---: | --- |
| 1 | De gebruiker voert een zoekterm in of wijzigt het filter voor open en gesloten zaken. |
| 2 | MijnOmgeving vraagt het ZRC om de zaken van de ingelogde gebruiker te doorzoeken met de opgegeven zoekterm of het geselecteerde filter. |
| 3 | Het ZRC vraagt bij het ZTC de gegevens op van de statustypen die horen bij de huidige statussen van de zaken. |
| 4 | Het ZTC levert de gevraagde statustypegegevens. Het ZRC gebruikt deze bij het toepassen van het filter voor open en gesloten zaken. |
| 5 | Het ZRC levert de gevonden zaken met de gegevens voor het overzicht. Het levert ook het aantal gevonden zaken en het totale aantal zaken van de gebruiker vóór toepassing van de zoekterm en het filter. |
| 6 | MijnOmgeving toont de gevonden zaken en vermeldt hoeveel zaken zijn gevonden van het totale aantal zaken. |

<span id="uc-zkn-03" />

### UC-ZKN-03: Zaak openen

**Doel:** Begrijpen wat de actuele stand van een specifieke zaak is en de bijbehorende informatie kunnen raadplegen.

MijnZaken ondersteunt dat de gebruiker:

- de huidige status en doorlopen mijlpalen begrijpt via een duidelijke tijdlijn;
- een overzicht heeft van de documenten die bij de zaak horen;
- alleen documenten ziet die voor hem toegankelijk zijn en niet bestemd zijn voor interne ambtelijke inzage;
- contactmomenten kan raadplegen die bij de zaak horen;
- taken kan terugvinden die bij de zaak horen.

**Resultaat:** De gebruiker heeft duidelijkheid over waar de aanvraag staat en welke stappen zijn doorlopen. Hij kan de documenten, taken en contactmomenten vanuit de zaakcontext terugvinden.

#### SD-ZKN-03: Zaak openen

De inwoner of ondernemer opent een zaak vanuit het zaakoverzicht. MijnOmgeving vraagt de zaakgegevens op bij het Zaakregistratiecomponent (ZRC). Het ZRC haalt de omschrijvingen van de statustypen op bij het Zaaktyperegistratiecomponent (ZTC) en de gegevens van de gekoppelde documenten bij het Documentenregistratiecomponent (DRC). MijnOmgeving vraagt de taken rechtstreeks op bij het Taakregistratiecomponent (TRC) en de contactmomenten bij het Contactmomentenregistratiecomponent (CMC). MijnOmgeving toont deze informatie samen met de zaakdetails en het statusverloop.

```mermaid
sequenceDiagram
    autonumber
    actor I as Inwoner / ondernemer
    participant MO as MijnOmgeving
    participant ZRC as Zaak<br/>registratie<br/>component
    participant ZTC as Zaaktype<br/>registratie<br/>component
    participant DRC as Documenten<br/>registratie<br/>component
    participant TRC as Taak<br/>registratie<br/>component
    participant CMC as Contactmomenten<br/>registratie<br/>component

    Note over I,MO: Start: Gebruiker bekijkt het zaakoverzicht
    I->>MO: Open geselecteerde zaak
    MO->>ZRC: Haal zaak met<br/>bijbehorende gegevens op
    ZRC->>ZTC: Haal statustypegegevens op
    ZTC-->>ZRC: Statustypegegevens
    ZRC->>DRC: Haal gegevens van gekoppelde<br/>documenten op
    DRC-->>ZRC: Documentgegevens
    ZRC-->>MO: Zaakdetails, statusverloop<br/>en documentgegevens
    MO->>TRC: Haal taken gekoppeld aan de zaak op
    TRC-->>MO: Taken van de zaak
    MO->>CMC: Haal contactmomenten gekoppeld aan de zaak op
    CMC-->>MO: Contactmomenten van de zaak
    MO-->>I: Toon zaakdetails, statusverloop,<br/>documenten, taken en contactmomenten
```

| Nr. | Toelichting |
| ---: | --- |
| 1 | De gebruiker selecteert een zaak in het zaakoverzicht om de details te bekijken. |
| 2 | MijnOmgeving vraagt bij het ZRC de geselecteerde zaak en de bijbehorende gegevens op. |
| 3 | Het ZRC vraagt bij het ZTC de statustypegegevens op die horen bij de geregistreerde statussen van de zaak. |
| 4 | Het ZTC levert de gevraagde statustypegegevens, waaronder de omschrijvingen die in het statusverloop worden getoond. |
| 5 | Het ZRC vraagt bij het Documentenregistratiecomponent (DRC) de gegevens van de documenten op die aan de zaak zijn gekoppeld. |
| 6 | Het DRC levert de gegevens van de gekoppelde documenten aan het ZRC. |
| 7 | Het ZRC levert de zaakdetails, het statusverloop en de documentgegevens aan MijnOmgeving. |
| 8 | MijnOmgeving vraagt bij het Taakregistratiecomponent (TRC) de taken op die horen bij de zaak. |
| 9 | Het TRC levert de gekoppelde taken aan MijnOmgeving. |
| 10 | MijnOmgeving vraagt bij het Contactmomentenregistratiecomponent (CMC) de contactmomenten op die aan de zaak zijn gekoppeld. |
| 11 | Het CMC levert de gekoppelde contactmomenten aan MijnOmgeving. |
| 12 | MijnOmgeving toont de zaakdetails met het statusverloop, de taken, de documenten en de contactmomenten. |

<span id="uc-zkn-04" />

### UC-ZKN-04: Zaakdocument inzien of downloaden

**Doel:** Formele stukken, ingediende bijlagen en het definitieve besluit raadplegen.

MijnZaken ondersteunt dat de gebruiker:

- beschikbare documenten kan inzien of downloaden;
- besluiten die bij de zaak horen kan inzien;
- het formele besluit en de toelichting daarop kan inzien en downloaden;
- begrijpt wat het resultaat betekent en welke rechtsmiddelen, zoals bezwaar, eventueel openstaan.

**Resultaat:** De gebruiker kan het gekozen document inzien of downloaden en beschikt daarmee over de relevante formele stukken.

#### SD-ZKN-04: Zaakdocument inzien of downloaden

De inwoner of ondernemer kiest bij een document in een geopende zaak voor Inzien of Downloaden. MijnOmgeving vraagt de documentinhoud rechtstreeks op bij het Documentenregistratiecomponent (DRC) en geeft de identificatie van de zaak en het document mee. Afhankelijk van de keuze van de gebruiker toont MijnOmgeving het document of biedt het bestand aan als download.

```mermaid
sequenceDiagram
    autonumber
    actor I as Inwoner / ondernemer
    participant MO as MijnOmgeving
    participant DRC as Documenten<br/>registratie<br/>component

    Note over I,MO: Start: Gebruiker heeft zaak geopend
    I->>MO: Kies Inzien of Downloaden bij een document
    MO->>DRC: Haal documentinhoud op met<br/>zaak- en documentidentificatie
    DRC-->>MO: Documentinhoud

    alt Gebruiker kiest Inzien
        MO-->>I: Toon het document
    else Gebruiker kiest Downloaden
        MO-->>I: Bied het bestand aan als download
    end
```

| Nr. | Toelichting |
| ---: | --- |
| 1 | De gebruiker kiest bij een document in de geopende zaak voor Inzien of Downloaden. |
| 2 | MijnOmgeving vraagt de documentinhoud op bij het DRC en geeft de identificatie van de zaak en het document mee. |
| 3 | Het DRC levert de documentinhoud aan MijnOmgeving. |
| 4 | Bij Inzien toont MijnOmgeving het document aan de gebruiker. |
| 5 | Bij Downloaden biedt MijnOmgeving het bestand aan als download. |

## Attenderen

Attenderingen rond MijnZaken informeren de gebruiker proactief over relevante veranderingen in het behandelproces:

- **Belangrijke mijlpaal bereikt:** bijvoorbeeld wanneer een aanvraag formeel in behandeling is genomen.
- **Termijnwijziging of vertraging:** wanneer een verwachte behandeltermijn verschuift, voorzien van toelichting.
- **Besluit beschikbaar:** zodra het formele besluit klaarstaat om in te zien.

Een attendering vermeldt waar het over gaat en verwijst veilig direct naar de betreffende zaakcontext in het portaal.

## Begrippenkader

Onderstaand model toont de onderlinge relaties tussen de verschillende begrippen. Daaronder zijn in de tabel de definities van de begrippen opgenomen.

De begrippen sluiten aan bij het woordgebruik en de informatiemodellen binnen overheidsorganisaties. Ze beschrijven de betekenis aan de organisatiekant; in communicatie met inwoners en ondernemers kan een begrijpelijker benaming passender zijn.

<ModelWeergave weergave="mijn-zaken" />

## Gerelateerd

| Onderdeel           | Verwijzingen                                                                                                                                   |
| :------------------ | :--------------------------------------------------------------------------------------------------------------------------------------------- |
| **Informatiemodellen** | [Gemeentelijke modellen](../../informatiemodellen.md#gemeentelijke-modellen) |
