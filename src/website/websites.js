const siteHome = {"src":"/media/websites/shapeviz-home-1440.webp","small":"/media/websites/shapeviz-home-720.webp","width":1440,"height":900,"smallWidth":720};
const sitePortfolio = {"src":"/media/websites/shapeviz-portfolio-1440.webp","small":"/media/websites/shapeviz-portfolio-720.webp","width":1440,"height":900,"smallWidth":720};
const figure = (image, caption, alt) => ({image, caption, alt});

export const websitesService = {
  id: 'websites',
  image: {src: '/media/shapeviz-logo.webp', width: 360, height: 75},
  en: {
    slug: 'websites-applications', name: 'Websites & applications', title: 'Business Websites & Custom Applications | SHAPEVIZ',
    description: 'Business websites, databases, CRM systems, chatbots and custom applications. Digital tools built around your brief, team and everyday business processes.',
    intro: 'I create websites and applications around what your business needs. From a company website to a database, CRM or internal tool, I turn your brief into a practical solution. The aim is to make your services clear to customers and help your team spend less time on repetitive work.',
    imageAlt: 'Shapeviz logo',
    heroNote: 'Built around your business',
    heroHighlights: [
      ['Present your company', 'Business websites, service pages and campaign landing pages.'],
      ['Organise your work', 'Databases, CRM systems and internal applications for your team.'],
      ['Connect and automate', 'Chatbots, integrations and tools for everyday productivity.'],
    ],
    scopeTitle: 'Websites and tools tailored to your brief',
    deliverables: [
      ['Business websites', 'I build company websites, service presentations and landing pages with clear navigation, responsive layouts and contact forms. The design follows your brand identity and helps visitors find the information they need and get in touch.'],
      ['Databases and records', 'I design databases and interfaces for managing clients, products, projects or other business records. Search, filters, imports, exports and access permissions can be part of the solution, depending on how your team works with the data.'],
      ['CRM systems', 'I can create a CRM for contacts, enquiries, business opportunities and customer history. We define the stages, responsibilities and views your team needs so the system follows your sales process.'],
      ['Chatbots and assistants', 'I build chatbots for websites and internal use, such as answering questions about services, helping visitors navigate or finding information in company documents. We agree on the knowledge sources, access rules and when the assistant should hand over to a person.'],
      ['Productivity applications', 'I create tools for task management, time tracking, reporting, approvals and recurring work. The functions are based on a specific workflow, with the goal of reducing manual steps and keeping information in one place.'],
      ['Custom business applications', 'I develop client portals, project management tools and other applications based on your brief. Where the existing systems support it, I can connect the application to your data and services so the team does not have to enter the same information repeatedly.'],
    ],
    stories: [
      {
        id: "website-examples",
        label: "Website examples",
        title: "Business website and portfolio",
        text: "The Shapeviz homepage introduces the studio and its services. The portfolio gives projects their own space with large previews.",
        figures: [
          figure(siteHome, "Shapeviz / studio homepage", "Shapeviz homepage with a large wordmark over a dark interior image"),
          figure(sitePortfolio, "Shapeviz / portfolio website", "Portfolio homepage with a large train station render"),
        ],
      },
    ],
    process: [
      ['Your brief and current workflow', 'We discuss who will use the website or application, what they need to do and which existing tools or data it should work with. Together we define priorities and the scope of the first version.'],
      ['Design and development', 'I prepare the structure and main screens, then develop the agreed features. You can review the solution during development and give feedback on how it works.'],
      ['Testing and handover', 'We check the key user journeys, forms, data flows and permissions. I prepare the agreed deployment, explain how to use the solution and define any further development or maintenance.'],
    ],
    brief: 'Describe the problem you want to solve, who will use the solution and the essential functions. Include your existing website or tools, the data you work with, any integrations, brand materials, budget and target date. A few examples of everyday tasks are often enough to start.',
    endText: 'Tell me what your customers or team need to do. I will help you turn that requirement into a clear scope for a website or application.',
    questions: [
      ['Can you build a simple company website?', 'Yes. The project can be a small company website, a presentation of your services or a landing page for a specific campaign. We agree on the content, pages and required functions before development.'],
      ['Do I need a detailed technical specification?', 'No. Start with what you want to improve and examples of the tasks involved. I will help you define the user journeys, essential features and a practical first version.'],
      ['Can the application connect to our existing systems?', 'Where the systems provide suitable interfaces or data exports, yes. I review the available integration options, access permissions and data structure before confirming the scope.'],
      ['Can you create an internal application for our team?', 'Yes. I can build an application for your processes, including databases, CRM, reporting, approvals or client and project management. User roles and access to information are defined as part of the brief.'],
      ['Can we add more features later?', 'Yes. We can start with the most useful functions and expand the application based on how the team uses it. Further development, hosting and maintenance are agreed according to the project.'],
    ],
  },
  sk: {
    slug: 'weby-aplikacie', name: 'Weby a aplikácie', title: 'Firemné weby a aplikácie na mieru | SHAPEVIZ',
    description: 'Firemné weby, databázy, CRM, chatboty a aplikácie na mieru. Digitálne nástroje podľa vášho zadania, potrieb tímu a každodenných firemných procesov.',
    intro: 'Tvorím weby a aplikácie podľa toho, čo vaša firma potrebuje. Od firemnej prezentácie cez databázu a CRM až po interný nástroj pretavím vaše zadanie do praktického riešenia. Cieľom je zrozumiteľne predstaviť vaše služby zákazníkom a pomôcť tímu venovať menej času opakujúcej sa práci.',
    imageAlt: 'Logo Shapeviz',
    heroNote: 'Podľa potrieb vašej firmy',
    heroHighlights: [
      ['Prezentácia firmy', 'Firemné weby, stránky služieb a vstupné stránky kampaní.'],
      ['Organizácia práce', 'Databázy, CRM systémy a interné aplikácie pre váš tím.'],
      ['Prepojenie a automatizácia', 'Chatboty, integrácie a nástroje pre každodennú produktivitu.'],
    ],
    scopeTitle: 'Weby a nástroje podľa vášho zadania',
    deliverables: [
      ['Firemné weby', 'Tvorím firemné weby, prezentácie služieb aj vstupné stránky kampaní s prehľadnou navigáciou, zobrazením na mobile a kontaktnými formulármi. Dizajn vychádza z identity značky a pomáha návštevníkovi nájsť potrebné informácie a ozvať sa vám.'],
      ['Databázy a evidencia', 'Navrhnem databázu aj rozhranie na správu klientov, produktov, projektov či iných firemných údajov. Súčasťou môžu byť vyhľadávanie, filtre, importy, exporty a prístupové oprávnenia podľa toho, ako váš tím s dátami pracuje.'],
      ['CRM systémy', 'Vytvorím CRM na evidenciu kontaktov, dopytov, obchodných príležitostí a histórie komunikácie so zákazníkmi. Spoločne nastavíme fázy, zodpovednosti a prehľady tak, aby systém nadväzoval na váš obchodný proces.'],
      ['Chatboty a asistenti', 'Tvorím chatboty pre web aj interné použitie: na otázky o službách, orientáciu návštevníkov alebo vyhľadávanie informácií vo firemných dokumentoch. Dohodneme zdroje informácií, pravidlá prístupu aj situácie, v ktorých má asistent odovzdať otázku človeku.'],
      ['Aplikácie pre produktivitu', 'Pripravím nástroje na správu úloh, evidenciu času, reporting, schvaľovanie či opakujúce sa činnosti. Funkcie vychádzajú z konkrétneho pracovného postupu s cieľom obmedziť ručné kroky a sústrediť informácie na jedno miesto.'],
      ['Firemné aplikácie na mieru', 'Vyvíjam klientské portály, nástroje na riadenie projektov a ďalšie aplikácie podľa zadania klienta. Ak to existujúce systémy umožňujú, aplikáciu prepojím s vašimi dátami a službami, aby tím nemusel zadávať rovnaké informácie opakovane.'],
    ],
    stories: [
      {
        id: "ukazky-webov",
        label: "Ukážky webov",
        title: "Firemný web a portfólio",
        text: "Úvodná stránka Shapeviz predstavuje štúdio a jeho služby. V portfóliu majú jednotlivé projekty priestor na veľké obrazové ukážky.",
        figures: [
          figure(siteHome, "Shapeviz / úvodná stránka štúdia", "Úvodná stránka Shapeviz s veľkým logom na tmavom zábere interiéru"),
          figure(sitePortfolio, "Shapeviz / webové portfólio", "Úvodná stránka portfólia s veľkým renderom vlakovej stanice"),
        ],
      },
    ],
    process: [
      ['Zadanie a váš pracovný postup', 'Prejdeme si, kto bude web alebo aplikáciu používať, čo v nej potrebuje robiť a s akými nástrojmi či dátami má pracovať. Spoločne určíme priority a rozsah prvej verzie.'],
      ['Návrh a vývoj', 'Pripravím štruktúru a hlavné obrazovky, potom vyvíjam dohodnuté funkcie. Riešenie si môžete priebežne pozrieť a pripomienkovať spôsob, akým funguje.'],
      ['Testovanie a odovzdanie', 'Overíme hlavné používateľské postupy, formuláre, prenos dát a oprávnenia. Pripravím dohodnuté nasadenie, vysvetlím používanie a nastavíme prípadný ďalší rozvoj alebo údržbu.'],
    ],
    brief: 'Popíšte problém, ktorý chcete vyriešiť, používateľov riešenia a najdôležitejšie funkcie. Doplňte existujúci web alebo nástroje, dáta, s ktorými pracujete, potrebné prepojenia, podklady značky, rozpočet a termín. Na začiatok často stačí niekoľko príkladov každodenných úloh.',
    endText: 'Napíšte, čo potrebujú vaši zákazníci alebo tím robiť. Pomôžem vám z tejto potreby vytvoriť jasné zadanie pre web alebo aplikáciu.',
    questions: [
      ['Viete vytvoriť aj jednoduchý firemný web?', 'Áno. Môže ísť o menší firemný web, prezentáciu služieb alebo vstupnú stránku konkrétnej kampane. Pred vývojom si dohodneme obsah, stránky a potrebné funkcie.'],
      ['Potrebujem podrobné technické zadanie?', 'Nie. Stačí začať tým, čo chcete zlepšiť, a príkladmi úloh, ktoré riešite. Pomôžem vám určiť používateľské postupy, dôležité funkcie a praktickú prvú verziu.'],
      ['Dá sa aplikácia prepojiť s našimi systémami?', 'Áno, ak systémy poskytujú vhodné rozhrania alebo exporty dát. Pred potvrdením rozsahu preverím možnosti prepojenia, prístupové oprávnenia a štruktúru údajov.'],
      ['Viete spraviť internú aplikáciu pre náš tím?', 'Áno. Vytvorím aplikáciu pre vaše procesy vrátane databáz, CRM, reportingu, schvaľovania alebo správy klientov a projektov. Roly používateľov a prístup k informáciám nastavíme v rámci zadania.'],
      ['Môžeme neskôr doplniť ďalšie funkcie?', 'Áno. Začať môžeme najpotrebnejšími funkciami a aplikáciu rozširovať podľa skúseností tímu. Ďalší vývoj, hosting a údržbu si dohodneme podľa projektu.'],
    ],
  },
};
