const sofaRoom = {"src":"/media/milenium-interior-1440.webp","small":"/media/milenium-interior-720.webp","width":1440,"height":960,"smallWidth":720};
const kitchenDaylight = {"src":"/media/hero-interior-1920.webp","small":"/media/hero-interior-960.webp","width":1920,"height":2400,"smallWidth":960};
const chairDetail = {"src":"/media/gallery/detail_02-1664.webp","small":"/media/gallery/detail_02-640.webp","width":1664,"height":2224,"smallWidth":640};
const media = (folder, name, width, height, fullSize = 1920) => ({
  src: `/media/${folder}/${name}-${fullSize}.webp`,
  small: `/media/${folder}/${name}-720.webp`,
  smallWidth: 720,
  width,
  height,
});
const furniture = media('modeling', 'model-4', 1809, 964);
const furnitureMesh = media('modeling', 'model-5', 1770, 1006);
const living = media('visualization', 'living-room', 1920, 2133);
const kitchen = media('visualization', 'kitchen-interior', 1920, 2133);
const elixir = media('visualization', 'hevi-elixir', 1400, 2000);
const magnesium = media('visualization', 'hevi-magnesium', 1400, 2000);
const studioSofa = {
  src:'/media/articles/product-studio.webp', small:'/media/articles/product-studio-small.webp',
  smallWidth:800, width:1600, height:1195,
};
const chairVariants = media('modeling', 'swan-chair-variants', 1500, 1500, 1500);
const chairSide = media('modeling', 'swan-chair-side', 1500, 1500, 1500);
const chairWireframe = media('modeling', 'swan-chair-wireframe', 1500, 1500, 1500);
const bedroom = media('modeling', 'bed-interior', 1920, 2133);

const kitchenDetail = media('visualization', 'kitchen-drawer', 1792, 2304);
const kitchenLifestyle = media('visualization', 'kitchen-lifestyle', 1920, 2400);

const photo = (image, caption) => ({image, caption, alt:caption});

export const specialistServices = [
  {
    id:'furniture-modeling', parent:'modeling', image:furniture,
    sk:{
      slug:'3d-modelovanie-nabytku', name:'3D modelovanie nábytku',
      title:'3D modelovanie nábytku na mieru | SHAPEVIZ',
      description:'3D modely nábytku podľa rozmerov, fotografií a výkresov. Modelujem sedačky, postele, čalúnenie aj kuchynské zostavy pre výrobcov a dizajnérov.',
      intro:'Modelujem sedačky, postele a kuchynské zostavy pre výrobcov nábytku, interiérové štúdiá a dodávateľov 3D vizualizácií. Podľa fotografií, výkresov a rozmerov vytvorím 3D model v skutočnej mierke, ktorý môžete použiť v katalógu, interiérovej scéne alebo animácii.',
      imageAlt:'Neotextúrovaný 3D model čalúnenej sedačky s tromi sedákmi a prešívaným operadlom',
      caption:'3D model sedačky s gombíkovým prešívaním',
      scopeTitle:'3D modely pre výrobcov a interiérové štúdiá',
      deliverables:[
        ['Čalúnený nábytok','Pri sedačkách a posteliach modelujem tvar výplne, napätie látky, švy aj prešívanie. Rozsah detailov dohodneme podľa toho, ako blízko bude kamera.'],
        ['Kuchyne a skriňové zostavy','Pri skrinkách a pracovných doskách vychádzam z rozmerov a členenia zostavy. Úchytky, spotrebiče a kovania pripravím v rozsahu potrebnom pre záber.'],
        ['Model pripravený na ďalšie použitie','Geometriu, UV mapovanie, materiály a formát odovzdania nastavím podľa vášho softvéru a toho, či model pôjde do vizualizácie, katalógu alebo animácie.'],
      ],
      stories:[
        {
          id:'model-calunenej-stolicky',label:'Modelovanie čalúnenia',title:'Vysoká čalúnená stolička v dvoch variantoch',
          text:'Na drôtenom modeli vidno sieť prešívaného operadla a sedadla. Bočný pohľad ukazuje plynulý prechod operadla do sedadla. Hotové rendery ukazujú spoločný tvar stoličky s podrúčkami aj bez nich.',
          layout:'triptych',
          figures:[
            photo(chairWireframe,'Drôtený model stoličky s prešívaným sedadlom, operadlom a podrúčkami'),
            photo(chairSide,'Bočný profil čalúnenej stoličky bez podrúčok'),
            photo(chairVariants,'Hotové rendery stoličiek s podrúčkami aj bez nich'),
          ],
        },
        {id:'topologia-calunenia',label:'Ukážka 3D modelu',title:'Topológia čalúnenia v detaile',text:'Drôtený náhľad ukazuje, ako sieť kopíruje prešívané čalúnenie. Tvar záhybov je súčasťou samotnej geometrie a ostáva čitateľný pri zmene svetla aj pri záberoch zblízka.',layout:'wide',figures:[photo(furnitureMesh,'Drôtený 3D model gombíkového prešívania a záhybov látky')]},
        {
          id: "rendery-nabytku",
          label: "Finálne rendery",
          title: "Nábytok v štúdiu a v interiéri",
          text: "Štúdiový záber ukazuje siluetu a členenie modulárnej sedačky. Render spálne ukazuje čalúnenú posteľ a textílie v dennom svetle.",
          layout: "details",
          figures: [
            photo(studioSofa, 'Milenium / štúdiový render terakotovej modulárnej sedačky'),
            photo(bedroom, 'Milenium / render čalúnenej postele s lavicou a textíliami'),
          ],
        },
      ],
      process:[
        ['Referencie a rozmery','Z fotografií a výkresov určím tvar, mierku, členenie dielov a potrebnú úroveň detailu.'],
        ['Náhľad geometrie','Pred prípravou finálnych materiálov odsúhlasíme proporcie, švy a dôležité výrobné detaily.'],
        ['Odovzdanie modelu','Model a dohodnuté textúry pripravím pre váš softvér. Podľa zadania nadviažem produktovými rendermi.'],
      ],
      brief:'Pošlite rozmery nábytku, fotografie spredu, zboku a zozadu, prípadne technický výkres alebo 3D sken. Uveďte, koľko variantov potrebujete, či chcete aj textúry a v akom softvéri budete model používať.',
      questions:[
        ['Je možné vytvoriť model sedačky z fotografií?','Áno. Fotografie z viacerých uhlov a aspoň základné rozmery pomôžu zachovať mierku aj proporcie. Detailné fotky látky, švov a nôh spresnia materiály a geometriu.'],
        ['Dá sa z jedného modelu pripraviť viac variantov?','Áno. Zmeny látky alebo farby sa dajú pripraviť na spoločnej geometrii. Odlišný tvar, modul či rozmer môže vyžadovať úpravu modelu.'],
      ],
    },
    en:{
      slug:'furniture-3d-modeling', name:'Furniture 3D modeling',
      title:'Custom 3D Furniture Modeling | SHAPEVIZ',
      description:'Custom 3D furniture models from photographs, measurements and drawings. Sofas, beds, upholstery and kitchen units for manufacturers and design studios.',
      intro:'I create true-scale 3D models of sofas, beds and fitted cabinetry for furniture makers, interior studios and visualization teams. I work from drawings, photographs and measurements so the asset can move into a catalogue, an interior scene or an animation.',
      imageAlt:'Untextured 3D model of a three-seat sofa with button-tufted upholstery',
      caption:'Upholstered sofa / shaded 3D model',
      scopeTitle:'Furniture assets for production workflows',
      deliverables:[
        ['Upholstered furniture','I model cushion volume, fabric tension, seams and button tufting. The closest planned camera views help determine how much surface detail to build.'],
        ['Fitted furniture and cabinetry','I follow the measured layout for cabinets, worktops and built-ins. Handles, fittings and appliances are detailed to suit the planned views.'],
        ['Geometry and material handoff','I agree on the target software and intended use before preparing the mesh, UVs, textures and file format.'],
      ],
      stories:[
        {
          id:'upholstered-chair-model',label:'Upholstery modeling',title:'A high-backed upholstered chair in two configurations',
          text:'The wireframe shows the mesh across the quilted backrest and seat. The side view shows the curve where the backrest meets the seat. The finished renders show the shared silhouette with and without armrests.',
          layout:'triptych',
          figures:[
            photo(chairWireframe,'Wireframe of a chair with a quilted backrest and seat, and curved armrests'),
            photo(chairSide,'Side profile of the upholstered chair without armrests'),
            photo(chairVariants,'Finished renders of the chair with and without armrests'),
          ],
        },
        {id:'upholstery-topology',label:'Modeling example',title:'How the mesh follows upholstery',text:'The wireframe shows geometry around the buttons and folds. Building those forms into the mesh preserves their shape across different lighting setups and close-up camera angles.',layout:'wide',figures:[photo(furnitureMesh,'Wireframe detail of button tufting and upholstery folds')]},
        {
          id: "furniture-render-previews",
          label: "Finished renders",
          title: "Furniture in the studio and in a room",
          text: "The studio view shows the modular sofa’s silhouette and sections. The bedroom render shows an upholstered bed and textiles in daylight.",
          layout: "details",
          figures: [
            photo(studioSofa, 'Milenium / studio render of a terracotta modular sofa'),
            photo(bedroom, 'Milenium / render of an upholstered bed with a matching bench and textiles'),
          ],
        },
      ],
      process:[['Reference review','I check the dimensions, photographs and required product variants.'],['Geometry preview','We review proportions and construction details before final material work.'],['Handoff','I package the model and agreed textures for your target workflow.']],
      brief:'Send dimensioned drawings or measured photographs from several angles. Include close-ups of seams and materials, the number of variants and the software you plan to use.',
      questions:[
        ['Can you model a sofa from photos?','Yes. Measured dimensions and views from several angles help preserve scale. Close-ups make seams, fabric and hardware easier to reproduce.'],
        ['Can one model support several finishes?','Yes. Fabric and colour variants can share the base geometry. A new module, size or silhouette may need geometry changes.'],
      ],
    },
  },
  {
    id:'interior-rendering', parent:'visualization', image:living,
    sk:{
      slug:'3d-vizualizacie-interierov', name:'3D vizualizácie interiérov',
      title:'3D vizualizácie interiérov a rendering | SHAPEVIZ',
      description:'Fotorealistické 3D vizualizácie interiérov podľa pôdorysu alebo 3D modelu. Rendery bytov, kuchýň a obytných priestorov pre dizajnérov a developerov.',
      intro:'Pripravujem fotorealistické 3D vizualizácie interiérov pre dizajnérov, architektov a developerov. Z pôdorysu alebo existujúceho 3D modelu vytvorím zábery, ktoré ukážu dispozíciu, materiály, nábytok a svetlo ešte pred realizáciou.',
      imageAlt:'3D vizualizácia obývačky so svetlou modulárnou sedačkou a kuchyňou v pozadí',
      caption:'Milenium / vizualizácia obývacej časti',
      scopeTitle:'Interiérový rendering pre návrh a prezentáciu',
      deliverables:[
        ['Celkové pohľady','Kamery vyberiem podľa toho, čo má klient pochopiť. Pri otvorenom priestore zachytia spojenie obývačky, jedálne a kuchyne.'],
        ['Materiály a osvetlenie','Podlahy, textílie a povrchy pripravím podľa vzoriek alebo referencií. Denné a umelé osvetlenie môžu ukázať, ako sa atmosféra mení počas dňa.'],
        ['Detaily a varianty','Pripravím bližšie zábery nábytku alebo materiálu a dohodnuté varianty povrchov. Formát prispôsobím prezentácii, webu alebo tlači.'],
      ],
      stories:[{
        id:'kuchyna-milenium',label:'Milenium',title:'Obývačka a kuchyňa v jednej scéne',
        text:'Pri vizualizácii Milenium som pripravil dva pohľady na jeden otvorený priestor. Kamera v obývačke zvýrazňuje modulárnu sedačku a zároveň ukazuje kuchyňu v pozadí. Druhý záber sa sústreďuje na kamenný ostrovček a ukazuje, ako kuchyňa nadväzuje na jedáleň. V oboch pohľadoch som zachoval rovnaké materiály a osvetlenie, aby pri spoločnej prezentácii pôsobili ako jeden celok.',
        figures:[
          photo(living,'Obývačka s modulárnou sedačkou a priehľadom do kuchyne'),
          photo(kitchen,'Kuchyňa s kamenným ostrovčekom a nadväzujúcou jedálňou'),
        ],
      },
        {
          id: "kuchyna-celok-a-detail",
          label: "Kuchynské CGI",
          title: "Od celkového pohľadu po detail",
          text: "Širší záber ukazuje materiály a dennú atmosféru. Detail otvorenej zásuvky približuje vnútorné vybavenie kuchyne.",
          figures: [
            photo(kitchenLifestyle, 'Presvetlená kuchyňa s postavou pri pracovnej doske'),
            photo(kitchenDetail, 'Detail otvorených kuchynských zásuviek so sklenenými dózami'),
          ],
        },
      ],
      process:[['Podklady a zábery','Prejdeme pôdorys, výšky, materiály a pohľady, ktoré má projekt ukázať.'],['Náhľad priestoru','Pripravím scénu a pracovné rendery na odsúhlasenie kamery, zariadenia a osvetlenia.'],['Finálne rendery','Po zapracovaní spätnej väzby vyrenderujem schválené zábery v dohodnutom rozlíšení.']],
      brief:'Pre nacenenie uveďte počet miestností, požadované pohľady a termín. Ak máte pôdorys s rozmermi, 3D model alebo referencie k zariadeniu, vložte do správy odkaz na súbory.',
      briefCta:'Požiadať o nacenenie vizualizácie',
      questions:[
        ['Dá sa spraviť vizualizácia podľa pôdorysu?','Áno. Na presnú geometriu potrebujem rozmery a výšky. Ak už existuje návrh zariadenia, priložte ho spolu s referenciami materiálov.'],
        ['Čo ovplyvní cenu interiérového renderingu?','Najmä stav podkladov, počet miestností a pohľadov, množstvo nábytku na mieru a počet materiálových či svetelných variantov.'],
      ],
    },
    en:{
      slug:'interior-3d-rendering', name:'Interior 3D rendering',
      title:'Photorealistic Interior 3D Rendering | SHAPEVIZ',
      description:'Photorealistic interior renders from floor plans or existing models. Furnished rooms, kitchens and material details for designers, architects and developers.',
      intro:'I create interior renders from floor plans or existing models for designers, architects and developers. Cameras, materials and lighting show how a room will look before construction, from the relationship between spaces to the details of a finish.',
      imageAlt:'Living room CGI with a pale modular sofa, stone table and adjoining kitchen',
      caption:'Milenium / living-room visualization',
      scopeTitle:'Interior renders for presentation and design review',
      deliverables:[
        ['Rooms and connected spaces','I plan views around the layout and the details the audience needs to understand, such as the transition between a kitchen, dining room and living area.'],
        ['Materials and lighting','I use finish references to develop surfaces and agree on an appropriate daylight or artificial lighting setup.'],
        ['Detail views and alternatives','The same scene supports closer views and agreed alternatives for materials or lighting. I prepare output dimensions for the intended presentation or publication.'],
      ],
      stories:[{id:'milenium-kitchen',label:'Milenium',title:'Two views of the same interior',text:'The living room and kitchen share a single lighting and material setup. A second camera gives the stone kitchen island and dining area the visual emphasis.',layout:'wide',figures:[photo(kitchen,'Kitchen render with a stone island, stools and an adjoining dining space')]},
        {
          id: "kitchen-wide-and-detail",
          label: "Kitchen CGI",
          title: "From the room to the detail",
          text: "The wide shot shows the materials in daylight. A close-up of the open drawer shows the kitchen’s fittings and storage.",
          figures: [
            photo(kitchenLifestyle, 'Daylit kitchen with a person beside the worktop'),
            photo(kitchenDetail, 'Close-up of open kitchen drawers with glass storage jars'),
          ],
        },
      ],
      process:[['Plans and cameras','We agree on which spaces and features to show.'],['Draft renders','I share working images to review layout, lighting, materials and composition.'],['Final images','I render the approved views and deliver them at the agreed sizes.']],
      brief:'Send a dimensioned plan, ceiling heights and elevations or an existing 3D scene. Include furniture references, finishes, the required views and how the images will be used.',
      questions:[
        ['Can you build a scene from a floor plan?','Yes. Measurements, heights and furniture or finish references help establish the interior accurately.'],
        ['What drives the cost of interior rendering?','The condition of the source material, room count, camera count, custom furniture and lighting or finish variations determine the production scope.'],
      ],
    },
  },
  {
    id:'product-rendering', parent:'visualization', image:elixir,
    sk:{
      slug:'produktove-3d-vizualizacie', name:'Produktové 3D vizualizácie',
      title:'Produktové 3D vizualizácie a CGI rendery | SHAPEVIZ',
      description:'Produktový rendering pre e-shopy, katalógy a reklamu. Štúdiové CGI packshoty, detaily materiálov a vizualizácie farebných variantov produktu.',
      intro:'Vytváram fotorealistické produktové rendery pre e-shopy, katalógy a reklamné kampane. Podľa dodaného modelu alebo fotografií s rozmermi pripravím štúdiové packshoty, detaily produktu aj zábery vo vlastnej CGI scéne.',
      imageAlt:'CGI vizualizácia zeleného balenia Hevi Natural Sleep Elixir v machovej scéne',
      caption:'Hevi / Natural Sleep Elixir v CGI scéne',
      scopeTitle:'Rendery od packshotu po kampaň',
      deliverables:[
        ['Packshoty pre e-shop','Produkt nasvietim na čistom pozadí a pripravím dohodnuté uhly a orez. Zjednotená kamera a svetlo pomáhajú, aby produktový rad pôsobil konzistentne.'],
        ['Detaily a materiálové varianty','Detailné zábery ukážu textúru, povrch alebo dôležité prvky balenia. Z pripraveného modelu môžu vzniknúť rendery s rôznymi farbami a etiketami.'],
        ['CGI záber do kampane','Pre banner, reklamu alebo prvý obrázok produktovej stránky navrhnem scénu s rekvizitami, nasvietením a kompozíciou podľa značky a formátu.'],
      ],
      stories:[{id:'hevi-produktova-kampan',label:'Hevi / produktové CGI',title:'Dva produkty s vlastným vizuálnym svetom',text:'Pre Natural Sleep Elixir som použil mach, rastliny a zelené tóny. Deep Sleep Magnesium+ má svetlú skalnatú scénu, v ktorej vynikne fialové balenie. Oba zábery prepája kompozícia s levitujúcou dózou, viečkom a kapsulami.',layout:'wide',figures:[photo(magnesium,'Produktový render Hevi Deep Sleep Magnesium+ medzi svetlými skalami')]},
        {
          id: "studiovy-packshot",
          label: "Štúdiové CGI",
          title: "Produkt a detail čalúnenia",
          text: "Celkový záber ukáže tvar sedačky na čistom pozadí. Detailný render kresla zachytí štruktúru látky a oblú podrúčku.",
          layout: "details",
          figures: [
            photo(studioSofa, 'Štúdiový render modulárnej sedačky na neutrálnom pozadí'),
            photo(chairDetail, 'Detail zeleného čalúneného kresla so zreteľnou štruktúrou látky'),
          ],
        },
      ],
      process:[['Podklady k produktu','Skontrolujem model alebo rozmery, materiály a grafiku etikety.'],['Náhľad kompozície','Pripravím pracovný záber na schválenie kamery, materiálov a svetla.'],['Katalógové a reklamné formáty','Vyrenderujem odsúhlasené pohľady a varianty v pomeroch strán potrebných pre jednotlivé použitia.']],
      brief:'Pošlite model alebo fotografie s rozmermi, grafiku etikety a referencie materiálov. Uveďte počet produktov, variantov, záberov a kde sa budú používať.',
      questions:[
        ['Viete vyrobiť CGI aj pred spustením výroby?','Ak sú k dispozícii výkresy, rozmery, finálne materiálové referencie a dáta obalu, môžem pripraviť vizualizáciu ešte pred dostupnosťou fyzickej vzorky.'],
        ['Dajú sa odovzdať rendery s priehľadným pozadím?','Áno, pri štúdiových záberoch to môžeme zahrnúť do zadania. Vopred dohodneme formát, rozlíšenie a prípadný tieň.'],
      ],
    },
    en:{
      slug:'product-3d-rendering', name:'3D Packshot Rendering for E-commerce',
      title:'3D Packshot Rendering for E-commerce | SHAPEVIZ',
      description:'CGI packshots for online stores and catalogues. Get consistent product angles, fabric or packaging variants, and close-ups on white or transparent backgrounds.',
      intro:'I create photorealistic CGI packshots for online stores and catalogues. From a 3D model or product photos with dimensions, I prepare a main listing image, additional angles and close-ups. An approved scene lets me keep framing and lighting consistent across colours, finishes and packaging variants.',
      image:studioSofa,
      imageAlt:'Studio render of a terracotta corner sofa on a neutral background',
      caption:'Milenium / studio packshot of a modular sofa',
      scopeTitle:'Product imagery for listings and campaigns',
      deliverables:[
        ['Studio packshots','Set up repeatable camera angles and lighting across a product range for images on plain or transparent backgrounds.'],
        ['Material and packaging variants','Reuse approved geometry to show different colours, finishes or labels and create detail crops for important features.'],
        ['Campaign sets','Build a scene around the product using props, surfaces and lighting tailored to its brand and intended format.'],
      ],
      stories:[
        {
          id:'studio-packshot-example',label:'Studio CGI',title:'Chair variants and a side view for a product listing',
          text:'The comparison shows the upholstered chair with and without armrests on a white background. A separate side view shows the depth of the seat and the curve of the high backrest. Together, the two images show shoppers the available configurations and the shape.',
          figures:[
            photo(chairVariants,'White-background packshot of the chair with and without armrests'),
            photo(chairSide,'Side-view packshot showing the curve of the backrest and seat'),
          ],
        },
        {
          id:'hevi-product-campaign',label:'Hevi / campaign CGI',title:'Two packaging designs in a coordinated campaign',
          text:'Natural Sleep Elixir uses moss and green tones. Deep Sleep Magnesium+ uses pale rocks to frame its purple packaging. The floating jar, lid and capsules connect the two compositions.',
          figures:[
            photo(elixir,'Hevi Natural Sleep Elixir campaign render in a moss-covered set'),
            photo(magnesium,'Hevi Deep Sleep Magnesium+ campaign render framed by pale rocks'),
          ],
        },
        {
          id: "upholstery-closeup",
          label: "Product detail",
          title: "Fabric texture in a close-up",
          text: "A close camera view shows the fabric weave and the shape of the upholstered arm.",
          layout: "wide",
          figures: [
            photo(chairDetail, 'Close-up render of the green chair’s fabric and curved arm'),
          ],
        },
      ],
      process:[['Product references','I check the model, finishes and packaging artwork.'],['Composition preview','We review the product look, lighting and camera position before rendering.'],['Final delivery','I export the approved versions for product pages, catalogues and campaign formats.']],
      brief:'For a quote, list the products, variants and views you need, along with target dimensions, background and deadline. Include links to any product photographs, 3D files, finish references and packaging artwork.',
      briefCta:'Request a packshot quote',
      questions:[
        ['Can you render a product before it is manufactured?','Yes, when reliable dimensions, drawings, finish references and packaging artwork are available.'],
        ['Can the final image use a transparent background?','Yes, for suitable studio views. Let me know the intended layout so we can agree on the format, dimensions and shadows.'],
        ['Can you match the framing across a range of products?','Yes. We agree on the camera angles, lighting and crop for a reference product first, then use that setup for the rest of the range.'],
      ],
    },
  },
  {
    id:'virtual-staging', parent:'visualization', image:bedroom,
    sk:{
      slug:'virtualny-home-staging', name:'Virtuálny home staging interiérov',
      title:'Virtuálny home staging pre nehnuteľnosti | SHAPEVIZ',
      description:'Digitálne zariadenie prázdnych interiérov pre realitné inzeráty a prezentácie nehnuteľností. Nábytok, dekorácie a kompozícia podľa fotiek a rozmerov.',
      intro:'Virtuálny home staging ukáže, ako môže pôsobiť prázdny byt po zariadení. Podľa fotografie a rozmerov digitálne doplním nábytok, textílie a dekorácie pre realitný inzerát, prezentáciu developera alebo porovnanie štýlov.',
      imageAlt:'Vizualizácia zariadenej spálne s čalúnenou posteľou, lavicou a textíliami',
      caption:'Zariadená CGI spálňa / ukážka kompozície a materiálov',
      scopeTitle:'Digitálne zariadenie pre realitnú prezentáciu',
      deliverables:[
        ['Prázdna miestnosť','Pre konkrétnu fotografiu navrhnem zariadenie v mierke. Pri kompozícii zachovám výhľad, okná a stavebné prvky priestoru.'],
        ['Štýl podľa cieľového kupujúceho','Nábytok a farby vyberiem podľa typu nehnuteľnosti a referencií. Ak potrebujete porovnať dva štýly, obidva pripravím pre rovnaký pohľad.'],
        ['Séria záberov do inzerátu','Pri viacerých pohľadoch zosúladím umiestnenie nábytku, perspektívu a charakter svetla. Výstupy pripravím tak, aby sa dali zverejniť s označením virtuálneho zariadenia.'],
      ],
      stories:[{id:'zariadenie-a-kompozicia',label:'Ukážka zariadeného priestoru',title:'Mierka nábytku a priechodnosť',text:'Táto kompletne renderovaná scéna ilustruje výber nábytku, zladenie materiálov a kompozíciu kamery. Pri stagingu z fotografie používam rovnaké princípy a rešpektujem perspektívu pôvodného záberu.',layout:'wide',figures:[photo(living,'Kompletne renderovaná obývacia časť so sedačkou, stolíkom a priechodom do kuchyne')]},
        {
          id: "ukazky-stylu-interieru",
          label: "Referencie pre zariadenie",
          title: "Nábytok a svetlo v dvoch interiéroch",
          text: "Renderované referencie ukazujú, ako môže výber nábytku, farieb a materiálov nadviazať na prirodzené svetlo miestnosti.",
          layout: "details",
          figures: [
            photo(sofaRoom, 'Render obývačky s terakotovou sedačkou a vysokými oknami'),
            photo(kitchenDaylight, 'Render kuchyne s tmavými skrinkami a svetlým ostrovom pri okne'),
          ],
        },
      ],
      process:[['Fotografie a rozmery','Posúdim rozlíšenie, uhol a svetlo fotografií a dohodneme vhodné zábery.'],['Návrh zariadenia','Vopred zladíme štýl, funkciu miestnosti a umiestnenie hlavných kusov nábytku.'],['Hotové obrázky','Pripravím dohodnuté formáty na zverejnenie a odovzdám ich s informáciou o virtuálnom zariadení.']],
      brief:'Pošlite originálne fotografie prázdneho priestoru, pôdorys alebo základné rozmery, počet pohľadov a referencie štýlu. Pri viacerých miestnostiach uveďte, ktoré majú mať pri prezentácii prednosť.',
      questions:[
        ['V čom sa staging líši od 3D vizualizácie interiéru?','Staging zariadi konkrétny záber existujúceho priestoru. Interiérový rendering vychádza z pôdorysu alebo modelu a umožňuje vytvoriť aj nové pohľady.'],
        ['Aká fotografia sa hodí na staging?','Najlepšie funguje ostrá fotografia v plnom rozlíšení, z ktorej je zrejmý tvar miestnosti a smer svetla. Rozmery pomôžu zvoliť nábytok v správnej mierke.'],
      ],
    },
    en:{
      slug:'virtual-home-staging', name:'Virtual home staging',
      title:'Virtual Home Staging for Property Listings | SHAPEVIZ',
      description:'Digital furnishing for empty rooms in real estate listings and property presentations. Furniture and styling matched to photographs and room measurements.',
      intro:'Virtual home staging shows how an empty property could look when furnished. I work from room photographs and measurements to place furniture, textiles and accessories for property listings and development presentations.',
      imageAlt:'Furnished bedroom CGI showing an upholstered bed, bench and natural lighting',
      caption:'Furnished CGI bedroom / styling and material example',
      scopeTitle:'Digital furnishing for property marketing',
      deliverables:[
        ['Furnish an empty room','I match furniture to the measured room and the camera perspective while preserving the visible architecture and permanent features.'],
        ['Explore a style','I choose furniture and textiles based on the type of property and the visual references. If useful, we can agree on two options for the same image.'],
        ['Coherent listing images','For multiple views I keep furnishings consistent and match the lighting and perspective. I prepare the output for publication with a virtual staging label.'],
      ],
      stories:[{id:'styling-and-layout',label:'Furnished interior example',title:'Space for furniture and circulation',text:'This fully rendered room illustrates furniture placement, finish choices and camera composition. When staging a photograph, I apply the same principles within the dimensions and viewpoint of the existing room.',layout:'wide',figures:[photo(living,'Rendered living area with sofa, coffee table and open circulation towards the kitchen')]},
        {
          id: "interior-styling-references",
          label: "Furnishing references",
          title: "Furniture and light in two interiors",
          text: "These rendered references show how furnishings and finishes can work with the natural light in a room.",
          layout: "details",
          figures: [
            photo(sofaRoom, 'Rendered living room with a terracotta sofa and tall windows'),
            photo(kitchenDaylight, 'Rendered kitchen with dark cabinetry and a light island beside the window'),
          ],
        },
      ],
      process:[['Photo review','I check source images, dimensions and which viewpoints work for the listing.'],['Furnishing proposal','We agree on the room function, style and placement of the main pieces.'],['Finished images','I deliver the agreed versions and identify the views that have been digitally staged.']],
      brief:'Send full-resolution photographs, a plan or basic room dimensions, the number of images and examples of the style you want. Identify the rooms that matter most to the listing.',
      questions:[
        ['How does staging differ from interior rendering?','Staging adds furnishings to an existing viewpoint. A full interior render starts from plans or a 3D model and can show new camera angles.'],
        ['What makes a good source photograph?','A sharp, original-size photo with readable room geometry and light works best. Basic room dimensions help keep furniture in scale.'],
      ],
    },
  },
];
