export interface WarrantyInfo {
  warrantyYears: number;
  expiryDate: string; // YYYY-MM-DD
  isExpired: boolean;
  status: "Aktív garancia" | "Lejárt garancia";
}

// Known IAN mapping for precise 100% accurate Hungarian product name resolution
export const IAN_PRODUCT_MAP: Record<string, string> = {
  // Recent items
  "496180": "PARKSIDE Rendszerező-készlet (3 részes)",
  "496169": "LIVARNO home Szolár LED-reflektor mozgásérzékelővel",
  "458697": "PARKSIDE Szúrófűrészlap készlet (5 részes)",
  "496147": "PARKSIDE Ácsceruza készlet hegyezővel (5 részes)",
  "469719": "PARKSIDE Fogókészlet (4 részes)",
  "506765": "LIVERGY Férfi papucs (Kék)",
  "508275": "LIVERGY Férfi póló (Zöld)",
  "509385": "GRILLMEISTER Grillrács",
  "500546": "CRIVIT Kerékpáros bukósisak",
  "517550": "TRONIC Mikro ceruzaelem (AAA)",
  "495464": "PARKSIDE Négyszöges esőztető",
  "507965": "ERNESTO Üveg italadagoló csappal",
  "486125": "AURIOL Rádióvezérelt időjárás-állomás",
  "459273": "PARKSIDE Csempézési segédeszköz készlet",
  "435307": "PARKSIDE Reszelő- és ráspolykészlet",
  "497025": "PARKSIDE Féktisztító spray",
  "506748": "CRIVIT Gyorsan száradó sporttörölköző",
  "467585": "ULTIMATE SPEED Autóbiztosíték készlet",
  "486057": "PARKSIDE Kampós kés készlet",
  "525154": "PARKSIDE Takaróponyva",
  "500539": "LIVARNO home Kerti párnatartó láda",
  "506394": "ULTIMATE SPEED Lakk polírozó paszta",
  "509613": "PARKSIDE Menetvágó készlet",
  "506397": "PARKSIDE Polírozó szivacskészlet",
  "509099": "ULTIMATE SPEED Tetőcsomagtartó heveder",
  "496166": "PARKSIDE Karabiner készlet",
  "496155": "PARKSIDE Fúró- és vésőkészlet",
  "496462": "PARKSIDE Talajtakaró gyomgátló fólia",
  "496476": "PARKSIDE Térdelőpárna",
  "495963": "PARKSIDE Védőszemüveg",
  "518509": "LIVERGY Férfi boxer alsó",
  "494799": "PARKSIDE Sarokcsiszoló tartozék készlet",
  "508684": "CRIVIT Padelütő",
  "486904": "PARKSIDE Virágcserép alátét készlet",
  "506423": "PARKSIDE SDS-plus vésőszár készlet",
  "485292": "PARKSIDE Vakszegecs készlet",
  "495458": "PARKSIDE Automata fali tömlődobos locsoló",
  "495955": "PARKSIDE Nehéz teherbírású szemeteszsák",
  "486060": "PARKSIDE Görgős szálhúzó / festőhenger készlet",
  "472429": "ZOOFARI Kisállat fekhely / szőnyeg",
  "496479": "PARKSIDE Kültéri seprű teleszkópos nyéllel",
  "935542": "LIDL Virág - Pillangó orchidea",
  "486000": "PARKSIDE Szerelőfogó készlet",
  "473378": "PARKSIDE Munkáskesztyű (Piros)",
  "490125": "PARKSIDE Gurulós virágtartó alátét",
  "500135": "PARKSIDE Ragasztószalag és szerelőszalag",
  "500137": "PARKSIDE Gipszkarton és sarokcsiszoló szerszám",
  "500078": "PARKSIDE Bútoremelő és szállítókészlet",
  "493391": "PARKSIDE Nemesacél ajtókitámasztó",
  "471877": "PARKSIDE Fűkasza pótorsó készlet (3 db)",
  "485995": "PARKSIDE Fogazott simítókanál (csempézéshez)",
  "485987": "PARKSIDE Ragasztószalag készlet (4 db)",
  "463079": "PARKSIDE Drótkefe készlet fúrógéphez",
  "459238": "PARKSIDE Lemezcsavar készlet (4,8x25 mm)",
  "478544": "PARKSIDE Nehéz teherbírású kerti szemeteszsák",
  "485998": "PARKSIDE Lefolyótisztító csőkígyó",
  "487170": "LIVARNO home LED reflektor",
  "480761": "PARKSIDE Mágneses kulcstartó / szerszámtartó",
  "483172": "LIVARNO home Kültéri gumi lábtörlő",
  "488934": "LIVARNO home Ergonomikus nyaktámasz párna",
  "467003": "CRIVIT Jóga egyensúlyozó párna / matrac",
  "528434": "GRILLMEISTER Öntöttvas grillserpenyő",
  "492476": "ERNESTO Üveg tárolóedény fedéllel",
  "472350": "PARKSIDE Merülő fűrészlap multifunkciós géphez",
  "449991": "PARKSIDE Akkus multifunkciós szerszám",
  "482705": "PARKSIDE Gumikalapács fa nyéllel",
  "465673": "PARKSIDE Vlies porzsák száraz-nedves porszívóhoz",
  "457868": "ZOOFARI Kétoldalas kisállat fésű / kefe",
  "446033": "PARKSIDE Univerzális szerszámkészlet",
  "453165": "PARKSIDE Köszörűkő kettős köszörűhöz",
  "459264": "PARKSIDE Bútorszállító görgőkészlet",
  "449986": "PARKSIDE Akkus szúrófűrész",
  "459059": "LIVARNO home Illatgyertya üvegben",
  "396916": "LIVERGY Kötött pulóver (Férfi)",
  "468148": "PARKSIDE Mini kaparó és tisztítópenge",
  "444163": "LIVARNO home Fürdőszobabútor / polc",
  "445878": "PARKSIDE Multifunkciós csiszológép",
  "450446": "LIVARNO home Párna",
  "409818": "PARKSIDE Öntapadós filcalátét készlet bútorokhoz",
  "442830": "ESMARA Női nadrág / farmer",
  "444195": "ERNESTO Frissentartó doboz készlet",
  "482653": "ERNESTO Lekváros üveg fedéllel",
  "444179": "PARKSIDE Kőműves simítókanál (140 mm)",
  "444643": "PARKSIDE Univerzális tisztító- és szerelőkészlet",
  "444193": "ERNESTO Jégkrémkészítő forma",
  "489572": "AQUAPUR Lapos felmosó szett vödörrel",
  "435012": "SILVERCREST Konyhai karamellizáló pisztoly",
  "461912": "LIVARNO home Szilikon WC-kefe tartóval",
  "445146": "AQUAPUR Szilikon palackmosó kefe",
  "445148": "AQUAPUR Forgófejes felmosó szett",
  "436195": "ZOOFARI Kétoldalas kisállatkefe",
  "437077": "PARKSIDE Nemesacél ajtókitámasztó",
  "436658": "PARKSIDE Füstölő faforgács grillezéshez",
  "367203": "LIVARNO home Fürdőszobaszőnyeg",
  "426459": "PARKSIDE Munkáskesztyű",
  "438482": "PARKSIDE Mélylyuk-jelölő ceruza készlet",
  "437522": "W5 Antisztatikus portörlő készlet",
  "427892": "LIVERGY Férfi zokni (Fekete)",
  "400306": "LIVERGY Férfi póló (Kék, M)",
  "393467": "LIVERGY Férfi szabadidőnadrág",
  "393472": "ESMARA Női szabadidőnadrág",
  "391005": "PARKSIDE Akkus kombikalapács",
  "416131": "SILVERCREST Vákuumozó fóliahegesztő",
  "375672": "PARKSIDE Infravörös hőmérsékletmérő",
  "401809": "NERF Super Soaker vízipisztoly",
  "389068": "GRILLMEISTER Grillforgató lapát",
  "418474": "PARKSIDE Körfűrészlap készlet",
  "415857": "LIVARNO home Kerti védőhuzat",
  "420035": "ERNESTO Konyhai reszelő",
  "365006": "PARKSIDE Gyémánt vágókorong készlet",
  "499226": "PARKSIDE Elektromos javítógyurma",
  "379110": "PARKSIDE Pillanatragasztó gél",
  "427040": "ERNESTO Zöldségaprító",
  "425504": "PARKSIDE Kombinált fogó",
  "425532": "PARKSIDE Kézi sorjázó",
  "424877": "PARKSIDE Univerzális szerszámkés",
  "434201": "PARKSIDE Véső- és csavarhúzókészlet",
  "499299": "PARKSIDE Rendszerező tárolódoboz",
  "431365": "PARKSIDE Vágókés készlet",
  "425892": "PARKSIDE Gyorsösszekötő csatlakozó készlet",
  "426372": "PARKSIDE Fafúró készlet",
  "400904": "AQUAPUR Vízszűrő kancsó betét",
  "438500": "PARKSIDE Szerelő hordozótáska",
  "384096": "ERNESTO Konyhai ollókészlet",
  "364745": "LIVARNO home Hajkefe",
  "376371": "TOPMOVE Automata esernyő",
  "395768": "PARKSIDE Gyomeltávolító kefe",
  "416343": "TRONIC Gombelem készlet (CR2032)",
  "415763": "PARKSIDE Multifunkciós szerszám tartozék",
  "494206": "PARKSIDE Akkus LED-kézilámpa",
  "508261": "PARKSIDE Imbuszkulcs készlet",
  "506392": "PARKSIDE Habkoncentrátum (magasnyomású mosóhoz)",
  "514361": "CRIVIT Férfi szabadidőnadrág",
  "514362": "CRIVIT Férfi szabadidőfelső / dzseki",
  "526028": "ZOOFARI Kutya esőkabát",
  "525553": "3M Textil ragasztószalag",
  "546935": "SILVERCREST Hőtartó pohár készlet",
  "552011": "MAX & MILA Plüssállat kutyajáték",
  "487870": "SILVERCREST Fóliatekercs vákuumfóliázóhoz",
  "479503": "LIVARNO home Ágyneműhuzat",
  "479895": "LIVARNO home Gumis dzsörzélepedő",
  "487365": "PARKSIDE Nagyolókorong",
  "496223": "PARKSIDE Szigetelőszalag készlet",
  "510871": "PARKSIDE Acélfúrókészlet",
  "521044": "DISNEY STITCH Takaró és párna szett",
  "359458": "Kombinált szögmérő",
  "365090": "PARKSIDE Akkus fúrókalapács",
  "375366": "PARKSIDE Munkáskesztyű",
  "373823": "Körömcsipesz",
  "373691": "ZOOFARI Kisállat kefe",
  "374607": "ZOOFARI Kisállat kiegészítő",
  "499590": "Reszelő készlet",
  "499817": "Olló készlet (S)",
  "444603": "PARKSIDE Fúrókorona készlet",
  "456606": "PARKSIDE Kézi csiszoló",
  "510264": "PARKSIDE Kézi csiszoló",
  "472647": "PARKSIDE Kézi véső készlet (2 db)",
};

/**
 * Cleans and formats raw store names to consistent Hungarian title case
 */
export function formatStoreName(rawName: string): string {
  if (!rawName) return "Lidl Üzlet";

  let clean = rawName
    .replace(/^Lidl\s*-\s*/i, "")
    .replace(/^\d{4}\s+/i, "")
    .trim();

  clean = clean
    .split(/[\s,]+/)
    .map((word) => {
      if (word.length === 0) return "";
      const lower = word.toLowerCase();
      if (lower === "u." || lower === "út" || lower === "utca" || lower === "krt." || lower === "tér") {
        return lower;
      }
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(" ");

  return `Lidl - ${clean}`;
}

/**
 * Comprehensive Hungarian POS abbreviation and brand resolver
 */
export function enhanceProductName(rawName: string, ian?: string | null): string {
  if (ian) {
    const cleanIan = ian.replace(/^0+/, "");
    if (IAN_PRODUCT_MAP[cleanIan]) return IAN_PRODUCT_MAP[cleanIan];
    if (IAN_PRODUCT_MAP[ian]) return IAN_PRODUCT_MAP[ian];
  }

  if (!rawName) return "Lidl Non-food termék";

  // 1. Remove trailing IAN or ticket artifacts
  let clean = rawName
    .replace(/\s*\(?IAN[:\s]*0?\d+\)?\s*$/i, "")
    .replace(/['"]+\s*0?\d{5,7}\s*$/i, "")
    .replace(/\s+0\d{5,7}\s*$/i, "")
    .replace(/\s+\d{6}\s*$/i, "")
    .trim();

  // If text ends with truncated word like "Acélfúróké" -> "Acélfúrókészlet"
  clean = clean
    .replace(/(?<![\p{L}\p{N}])Acélfúróké(?![\p{L}\p{N}])/giu, "Acélfúrókészlet")
    .replace(/(?<![\p{L}\p{N}])Fúrószárké(?![\p{L}\p{N}])/giu, "Fúrószárkészlet")
    .replace(/(?<![\p{L}\p{N}])Csavarké(?![\p{L}\p{N}])/giu, "Csavarkészlet")
    .replace(/(?<![\p{L}\p{N}])Készl(?![\p{L}\p{N}])/giu, "Készlet")
    .replace(/(?<![\p{L}\p{N}])Készle(?![\p{L}\p{N}])/giu, "Készlet")
    .replace(/(?<![\p{L}\p{N}])Ké(?![\p{L}\p{N}])/giu, "Készlet");

  const upper = clean.toUpperCase();

  // 2. Specific brand prefixing & expansions for common Lidl non-food patterns
  if (upper.includes("ACÉLFÚRÓ")) return "PARKSIDE Acélfúrókészlet";
  if (upper.includes("MAGASNYOMÁ")) return "PARKSIDE Magasnyomású mosó";
  if (upper.includes("SZÁRAZ-NED")) return "PARKSIDE Száraz-nedves porszívó";
  if (upper.includes("SZŰRŐZSÁK")) return "PARKSIDE Porszívó szűrőzsák készlet";
  if (upper.includes("LOMBFÚVÓ")) return "PARKSIDE Akkus lombfúvó";
  if (upper.includes("FŰKASZA") || upper.includes("FÚKASZA")) return "PARKSIDE Fűkasza";
  if (upper.includes("KOMBIKALAP") || upper.includes("AKKUS KOMB")) return "PARKSIDE Akkus kombikalapács";
  if (upper.includes("AKKUS CSAV") || upper.includes("AKK FÚRÓ") || upper.includes("FÚRÓKALAPÁCS")) return "PARKSIDE Akkus fúró-csavarozó";
  if (upper.includes("EXCENTERCS")) return "PARKSIDE Excentercsiszoló";
  if (upper.includes("SAROKCSISZ")) return "PARKSIDE Sarokcsiszoló tartozék készlet";
  if (upper.includes("KÖRFŰRÉSZL")) return "PARKSIDE Körfűrészlap készlet";
  if (upper.includes("FŰRÉSZLAP")) return "PARKSIDE Szúrófűrészlap készlet";
  if (upper.includes("ÁCSCERUZA")) return "PARKSIDE Ácsceruza készlet hegyezővel";
  if (upper.includes("FOGÓKÉSZL") || upper.includes("FOGÓKÉSZLE")) return "PARKSIDE Fogókészlet";
  if (upper.includes("VÉSŐ CSAVA")) return "PARKSIDE Véső- és csavarhúzókészlet";
  if (upper.includes("VÉSŐ KÉSZL")) return "PARKSIDE Kézi véső készlet";
  if (upper.includes("KÉZI VÉSŐ")) return "PARKSIDE Kézi véső készlet";
  if (upper.includes("MENETVÁGÓ")) return "PARKSIDE Menetvágó készlet";
  if (upper.includes("CSEMPEFÚRÓ")) return "PARKSIDE Gyémánt csempefúró készlet";
  if (upper.includes("FAFÚRÓ")) return "PARKSIDE Fafúró készlet";
  if (upper.includes("KŐFÚRÓ")) return "PARKSIDE Kőfúró készlet";
  if (upper.includes("FORSTNER")) return "PARKSIDE Forstner fúrókészlet";
  if (upper.includes("MAGFÚRÓ")) return "PARKSIDE Magfúró készlet";
  if (upper.includes("FÚRÁSPOR")) return "PARKSIDE Fúráspor elszívó adapter";
  if (upper.includes("FÚRÓHEGY") || upper.includes("FÚRÓSZÁR") || upper.includes("ACÉLFÚRÓ")) return "PARKSIDE Fúrószár készlet";
  if (upper.includes("DUGÓKULCS")) return "PARKSIDE Dugókulcs készlet";
  if (upper.includes("IMBUSZKULC")) return "PARKSIDE Imbuszkulcs készlet";
  if (upper.includes("NAGYOLÓKOR")) return "PARKSIDE Nagyolókorong";
  if (upper.includes("HABKONCENT")) return "PARKSIDE Habkoncentrátum";
  if (upper.includes("CSILLAGKUL")) return "PARKSIDE Csillag-villáskulcs készlet";
  if (upper.includes("SZALAGKULC")) return "PARKSIDE Szalagkulcs készlet";
  if (upper.includes("TELEFONFOG") || upper.includes("SZERELŐFOG")) return "PARKSIDE Szerelőfogó készlet";
  if (upper.includes("KOMBINÁLT")) return "PARKSIDE Kombinált fogó";
  if (upper.includes("HUZALCSUPASZ")) return "PARKSIDE Automata huzalcsupaszító fogó";
  if (upper.includes("CSAPSZEGKI")) return "PARKSIDE Csapszegkiütő készlet";
  if (upper.includes("MÉLYDUGÓKU")) return "PARKSIDE Mélydugókulcs készlet";
  if (upper.includes("LÉZERES VÍZM")) return "PARKSIDE Lézeres vízmérték";
  if (upper.includes("DIGITÁLIS")) return "PARKSIDE Digitális tolómérő";
  if (upper.includes("COLSTOK")) return "PARKSIDE Összecsukható mérőléc (Colstok)";
  if (upper.includes("KÜLSŐ MIKR")) return "PARKSIDE Külső mikrométer";
  if (upper.includes("FUTÓF.-MÉLYS")) return "PARKSIDE Futófelület- és profilmélységmérő";
  if (upper.includes("HŐMÉRS MÉR")) return "PARKSIDE Infravörös hőmérsékletmérő";
  if (upper.includes("MÁGN EMELŐ") || upper.includes("MÁGNESES K")) return "PARKSIDE Mágneses teleszkópos emelő";
  if (upper.includes("SZERELŐ ÉK")) return "PARKSIDE Műanyag szerelő ék készlet";
  if (upper.includes("SZERELŐPÁRNA")) return "PARKSIDE Felfújható szerelőpárna készlet";
  if (upper.includes("SZERELŐ HO") || upper.includes("SZERSZÁMKÉ")) return "PARKSIDE Szerszámos táska / öv";
  if (upper.includes("MUNKAPAD")) return "PARKSIDE Összecsukható univerzális munkapad";
  if (upper.includes("GÖRGŐS KON")) return "PARKSIDE Görgős munkaállvány bak";
  if (upper.includes("GÖRGŐS SZÁ")) return "PARKSIDE Görgős szálhúzó / festőhenger készlet";
  if (upper.includes("GYORS SZOR") || upper.includes("SZORÍTÓ ÉS")) return "PARKSIDE Gyorsszorító készlet";
  if (upper.includes("SATU")) return "PARKSIDE Precíziós asztali satu";
  if (upper.includes("FORRASZTÓLÁM")) return "PARKSIDE Gázüzemű forrasztólámpa";
  if (upper.includes("AKKUS PERM")) return "PARKSIDE Akkus kerti permetező";
  if (upper.includes("FALI TÖMLŐ")) return "PARKSIDE Automata fali tömlődobos locsoló";
  if (upper.includes("LOCSOLÓPIS")) return "PARKSIDE Kerti locsolópisztoly";
  if (upper.includes("TÖMLŐCSAT") || upper.includes("TÖMLŐCSATL")) return "PARKSIDE Kerti tömlőcsatlakozó készlet";
  if (upper.includes("KERTI TÖML")) return "PARKSIDE Kerti locsolótömlő";
  if (upper.includes("CSERJEVÁGÓ") || upper.includes("ÁGVÁGÓ OLL")) return "PARKSIDE Ágvágó és cserjevágó olló";
  if (upper.includes("NÉGYSZÖGES")) return "PARKSIDE Négyszöges esőztető";
  if (upper.includes("TALAJTAKAR")) return "PARKSIDE Talajtakaró gyomgátló fólia";
  if (upper.includes("TÉRDELŐPÁR")) return "PARKSIDE Kerti térdelőpárna";
  if (upper.includes("SEPRŰ")) return "PARKSIDE Kültéri seprű teleszkópos nyéllel";
  if (upper.includes("GYOMELTÁV") || upper.includes("ELTÁVOLÍTÓ")) return "PARKSIDE Gyomeltávolító kefe";
  if (upper.includes("GÉRVÁGÓ")) return "PARKSIDE Gérvágó fűrészlap";
  if (upper.includes("GYÉMÁNT VÁ") || upper.includes("GYÉMÁNT RE")) return "PARKSIDE Gyémánt vágókorong készlet";
  if (upper.includes("CSISZ KORO") || upper.includes("KÉZI CSISZ") || upper.includes("POLÍROZÓ")) return "PARKSIDE Csiszoló és polírozó tartozék";
  if (upper.includes("HORPADÁSJA")) return "ULTIMATE SPEED Horpadásjavító készlet";
  if (upper.includes("DEFEKT JAV")) return "ULTIMATE SPEED Defektjavító spray";
  if (upper.includes("AUTÓBIZTOS")) return "ULTIMATE SPEED Autóbiztosíték készlet";
  if (upper.includes("TETŐCSOMAG")) return "ULTIMATE SPEED Tetőcsomagtartó heveder készlet";
  if (upper.includes("LAKK POLÍR")) return "ULTIMATE SPEED Lakk polírozó paszta";
  if (upper.includes("FÓLIARADÍR")) return "ULTIMATE SPEED Fóliaradír készlet";
  if (upper.includes("WD-40")) return "WD-40 Univerzális kenőspray";
  if (upper.includes("FÉKTISZTÍT")) return "PARKSIDE Féktisztító spray";
  if (upper.includes("PILLANATRA") || upper.includes("PILL.RAGAS")) return "PARKSIDE Pillanatragasztó gél";
  if (upper.includes("SZILIKON") || upper.includes("SZIL. FUGA") || upper.includes("SZANITER")) return "PARKSIDE Szilikon és fugázó készlet";
  if (upper.includes("FUGAJAVÍTÓ") || upper.includes("FUGAELTÁVO")) return "PARKSIDE Fugajavító és fugaeltávolító";
  if (upper.includes("FESTŐ RAGA") || upper.includes("SZIGETELŐS") || upper.includes("CSOMAGOLÓS") || upper.includes("RAGASZTÓ 4") || upper.includes("RAGASZTÓ E") || upper.includes("RAGSZALAG")) return "PARKSIDE Ragasztószalag készlet";
  if (upper.includes("FESTŐKÉSZLET") || upper.includes("ECSETKÉSZL") || upper.includes("LAPOS MÁZO") || upper.includes("SAROKHENGE")) return "PARKSIDE Festő ecset- és hengerkészlet";
  if (upper.includes("FOGAZOTT S") || upper.includes("SIMÍTÓ")) return "PARKSIDE Fogazott simítókanál (csempézéshez)";
  if (upper.includes("PÓTORSÓK")) return "PARKSIDE Fűkasza pótorsó készlet";
  if (upper.includes("AJTÓKITÁMA")) return "PARKSIDE Nemesacél ajtókitámasztó";
  if (upper.includes("LEMEZCSAVAR") || upper.includes("4,8X25")) return "PARKSIDE Lemezcsavar készlet (4,8x25 mm)";
  if (upper.includes("CSŐKÍGYÓ")) return "PARKSIDE Lefolyótisztító csőkígyó";
  if (upper.includes("GIPSKARTO") || upper.includes("GIPSZKARTO")) return "PARKSIDE Gipszkarton és sarokcsiszoló szerszám";
  if (upper.includes("BÚTOREMELŐ") || upper.includes("EMELŐ- ÉS") || upper.includes("BÚTORSZÁLL")) return "PARKSIDE Bútoremelő és szállítókészlet";
  if (upper.includes("MÉLY LYUK") || upper.includes("MÉLYLYUK")) return "PARKSIDE Mélylyuk-jelölő ceruza készlet";
  if (upper.includes("VIRÁGTARTÓ")) return "PARKSIDE Gurulós virágtartó alátét";
  if (upper.includes("FILCALÁTÉT")) return "PARKSIDE Öntapadós filcalátét készlet bútorokhoz";
  if (upper.includes("TARTÓS LAZ") || upper.includes("LAKKVASTAG")) return "BAUFIX Tartós lazúr fafesték";
  if (upper.includes("TŰZŐKAPOCS")) return "PARKSIDE Tűzőkapocs készlet";
  if (upper.includes("VAKSZEGECS")) return "PARKSIDE Vakszegecs készlet";
  if (upper.includes("CSAVAR")) return "PARKSIDE Csavarkészlet";
  if (upper.includes("KARABINER")) return "PARKSIDE Karabiner készlet";
  if (upper.includes("ZSUGORTÖMLŐ")) return "PARKSIDE Hőre zsugorodó tömlőkészlet";
  if (upper.includes("RENDSZEREZ") || upper.includes("INTERL REN") || upper.includes("FALI TÁROLÓ")) return "PARKSIDE Rendszerező tárolódoboz készlet";
  if (upper.includes("TÁROLÓDOBO") || upper.includes("TÁROLÓEDÉN") || upper.includes("FRISS. DOB") || upper.includes("FRISSENTAR") || upper.includes("VÁKUUM TÁR") || upper.includes("TÁROLÓ ÜVE") || upper.includes("LEKVÁRT")) return "ERNESTO Frissentartó és tárolódoboz készlet";
  if (upper.includes("VÁKUUMOZÓ") || upper.includes("KARAMELL") || upper.includes("FÓLIATEKER")) return "SILVERCREST Konyhai elektromos kisgép / fólia";
  if (upper.includes("HŐTART CAP") || upper.includes("HŐTART")) return "SILVERCREST Hőtartó pohár készlet";
  if (upper.includes("ZÖLDSÉG AP") || upper.includes("ZÖLDSÉGVÁGÓ") || upper.includes("ZÖLDSÉGHÁM") || upper.includes("TÉSZTA CSIPE") || upper.includes("FAZÉKKEFE") || upper.includes("FEDŐ") || upper.includes("ECET-ÉS OLAJ") || upper.includes("EVŐESZKÖZ") || upper.includes("JÉGKRÉM")) return "ERNESTO Konyhai kiegészítő készlet";
  if (upper.includes("GRILLRÁCS") || upper.includes("GRILLFOGÓ") || upper.includes("GRILLFORGA") || upper.includes("HAMBURGERH") || upper.includes("ÖNTÖTTVAS") || upper.includes("FAFORGÁCS")) return "GRILLMEISTER Grilltartozék készlet";
  if (upper.includes("LED REFLEK") || upper.includes("LED LÁMPA") || upper.includes("LED FALILÁ") || upper.includes("LED MUNKALÁM") || upper.includes("LED ZSEBLÁ") || upper.includes("LED-REFLEK") || upper.includes("LED KÉZILÁ")) return "LIVARNO home LED világítás";
  if (upper.includes("KERTI LÁDA") || upper.includes("TÁROLÓPAD") || upper.includes("FÜRDŐSZOBA") || upper.includes("BAMBUSZPOLC")) return "LIVARNO home Otthoni és kerti bútor";
  if (upper.includes("ÁRNYÉKOLÓ") || upper.includes("NAPVITORLA")) return "LIVARNO home Kerti napvitorla / árnyékoló";
  if (upper.includes("VÉDŐHUZAT") || upper.includes("VÉDŐPONYVA") || upper.includes("TAKARÓPONY")) return "LIVARNO home Védőponyva";
  if (upper.includes("LÁBTÖRLŐ") || upper.includes("F.SZOBASZŐ")) return "LIVARNO home Szőnyeg és lábtörlő";
  if (upper.includes("KUTYA AUTÓS") || upper.includes("KUTYA MENTŐM") || upper.includes("KUTYAJÁTÉK") || upper.includes("KUTYA KABÁ") || upper.includes("PÓRÁZ") || upper.includes("BUNDAKEFE") || upper.includes("ALJSZŐRKEFE") || upper.includes("ETETŐTÁL") || upper.includes("HÁZIÁLLAT") || upper.includes("PLÜSSHENGER") || upper.includes("PLÜSSÁLLAT") || upper.includes("ÁLLATSZŐR") || upper.includes("SNACKLABDA") || upper.includes("KETTŐS KEF")) return "ZOOFARI Kisállat felszerelés";
  if (upper.includes("IDŐJÁRÁSÁL")) return "AURIOL Rádióvezérelt időjárás-állomás";
  if (upper.includes("PADELÜTŐ")) return "CRIVIT Padelütő";
  if (upper.includes("KPÁR SISAK") || upper.includes("KERÉKPÁR")) return "CRIVIT Kerékpáros bukósisak";
  if (upper.includes("SPORTTÖRÖL") || upper.includes("JÓGA") || upper.includes("HŰTŐTÁSKA")) return "CRIVIT Sport és szabadidős eszköz";
  if (upper.includes("NERF") || upper.includes("VÍZIPISZTOLY")) return "NERF / CRIVIT Vízipisztoly";
  if (upper.includes("ELEM AAA") || upper.includes("AKKU AAA") || upper.includes("AKKUMULÁTO")) return "TRONIC Mikro ceruzaelem / Akkumulátor (AAA)";
  if (upper.includes("ELEM AA") || upper.includes("AKKU AA")) return "TRONIC Ceruzaelem / Akkumulátor (AA)";
  if (upper.includes("GOMBELEM")) return "TRONIC Gombelem készlet";
  if (upper.includes("FF BOXER") || upper.includes("FF BOXERAL")) return "LIVERGY Férfi boxer alsó";
  if (upper.includes("FF PÓLÓ") || upper.includes("F PÓLÓ")) return "LIVERGY Férfi póló";
  if (upper.includes("FF ING")) return "LIVERGY Férfi ing";
  if (upper.includes("FF NADRÁG") || upper.includes("FF BERMUDA") || upper.includes("FF SZ.NADRÁG") || upper.includes("FF DZSEKI") || upper.includes("KPULÓVER")) return "LIVERGY Férfi ruházat";
  if (upper.includes("N NADRÁG") || upper.includes("N SZ.NADRÁG")) return "ESMARA Női ruházat";
  if (upper.includes("PAPUCS")) return "LIVERGY Férfi papucs";
  if (upper.includes("LEPEDŐ") || upper.includes("GUMIS LEPE") || upper.includes("PIK LEPEDŐ") || upper.includes("ÁGYNEMŰ") || upper.includes("MATRACVÉDŐ") || upper.includes("FÜRDŐLEPEDŐ") || upper.includes("TÖRÜLKÖZŐ") || upper.includes("PAPLAN") || upper.includes("PÁRNA") || upper.includes("NYAKTÁMASZ") || upper.includes("TAKARÓ")) return "LIVARNO home Ágynemű és lakástextil";
  if (upper.includes("FELMOSÓ") || upper.includes("PALACKMOSÓ") || upper.includes("VÍZSZŰRŐ")) return "AQUAPUR Takarító és háztartási eszköz";
  if (upper.includes("ANTISTATIK") || upper.includes("UNIV TISZTÍT") || upper.includes("ÜVEGTISZTÍTÓ") || upper.includes("FRISSTART")) return "W5 Tisztítószer és autóápoló";

  // 3. Fallback: expand common Hungarian abbreviations
  clean = clean
    .replace(/(?<![\p{L}\p{N}])FF(?![\p{L}\p{N}])/giu, "LIVERGY Férfi")
    .replace(/(?<![\p{L}\p{N}])NŐI(?![\p{L}\p{N}])/giu, "ESMARA Női")
    .replace(/(?<![\p{L}\p{N}])KPÁR(?![\p{L}\p{N}])/giu, "CRIVIT Kerékpáros")
    .replace(/(?<![\p{L}\p{N}])AKKU(?![\p{L}\p{N}])/giu, "Akkumulátor")
    .replace(/(?<![\p{L}\p{N}])TÖLTŐ(?![\p{L}\p{N}])/giu, "Akkutöltő")
    .replace(/(?<![\p{L}\p{N}])FÚRÓ(?![\p{L}\p{N}])/giu, "Fúrógép")
    .replace(/(?<![\p{L}\p{N}])CSAVAR(?![\p{L}\p{N}])/giu, "Csavarozó");

  // Normalize leftover ALL-CAPS non-brand words to lowercase while preserving brand prefixes
  const words = clean.split(/\s+/);
  clean = words
    .map((w, idx) => {
      if (BRAND_TOKENS[w]) return w;
      if (w.length > 2 && w === w.toUpperCase()) {
        const lower = w.toLowerCase();
        return idx === 0 ? lower.charAt(0).toUpperCase() + lower.slice(1) : lower;
      }
      return w;
    })
    .join(" ");

  return clean;
}

const BRAND_TOKENS: Record<string, true> = {
  LIVERGY: true,
  ESMARA: true,
  CRIVIT: true,
  PARKSIDE: true,
  LIVARNO: true,
  SILVERCREST: true,
  ERNESTO: true,
  GRILLMEISTER: true,
  ZOOFARI: true,
  AQUAPUR: true,
  TRONIC: true,
  AURIOL: true,
  TOPMOVE: true,
  BAUFIX: true,
  W5: true,
  LED: true,
  AAA: true,
  AA: true,
  SDS: true,
};

/**
 * Calculates warranty period and expiration date
 */
export function calculateWarranty(
  purchaseDateStr: string,
  productName: string
): WarrantyInfo {
  const purchaseDate = new Date(purchaseDateStr);
  const nameUpper = productName.toUpperCase();

  const isPerformance =
    nameUpper.includes("PERFORMANCE") ||
    nameUpper.includes("PERF") ||
    nameUpper.includes("5 ÉV") ||
    nameUpper.includes("5 ÉVES") ||
    nameUpper.includes("5-YEAR") ||
    nameUpper.includes("PPK") ||
    nameUpper.includes("PABSP") ||
    nameUpper.includes("PSBAP") ||
    nameUpper.includes("PPMA") ||
    nameUpper.includes("PASSP");

  const warrantyYears = isPerformance ? 5 : 3;

  const expiryDate = new Date(purchaseDate);
  expiryDate.setFullYear(expiryDate.getFullYear() + warrantyYears);

  const expiryDateStr = expiryDate.toISOString().split("T")[0];
  const now = new Date();
  const isExpired = now > expiryDate;

  return {
    warrantyYears,
    expiryDate: expiryDateStr,
    isExpired,
    status: isExpired ? "Lejárt garancia" : "Aktív garancia",
  };
}

/**
 * Generates Google Search URL for an IAN code
 */
export function getProductLinks(ian: string | null) {
  if (!ian) {
    return {
      googleSearchUrl: "https://www.google.com/search?q=lidl+termek",
    };
  }

  const cleanIan = ian.replace(/^0+/, "");
  return {
    googleSearchUrl: `https://www.google.com/search?q=lidl+${encodeURIComponent(cleanIan)}`,
  };
}
/**
 * Resolves the Lidl private brand from a resolved product name.
 * Returns "Egyéb" when no known brand token is present.
 */
export function getProductBrand(productName: string, unknownBrand = "Egyéb"): string {
  const upper = (productName || "").toUpperCase();
  const brands = [
    "DISNEY STITCH",
    "MAX & MILA",
    "ULTIMATE SPEED",
    "GRILLMEISTER",
    "SILVERCREST",
    "LIVARNO",
    "CRIVIT",
    "ERNESTO",
    "ZOOFARI",
    "LIVERGY",
    "ESMARA",
    "TRONIC",
    "AURIOL",
    "AQUAPUR",
    "BAUFIX",
    "TOPMOVE",
    "NERF",
    "WD-40",
    "3M",
    "PARKSIDE",
    "LIDL",
  ];
  for (const brand of brands) {
    if (upper.includes(brand)) return brand;
  }
  return unknownBrand;
}

/**
 * Selects an appropriate emoji icon for a product to enhance visual appearance in Notion
 */
export function getProductEmoji(productName: string, isReturn?: boolean): string {
  if (isReturn) return "🔄";
  const upper = productName.toUpperCase();

  if (upper.includes("PARKSIDE PERFORMANCE")) {
    return "⚡";
  }
  if (upper.includes("PARKSIDE")) {
    return "🛠️";
  }
  if (upper.includes("LIVARNO")) {
    return "💡";
  }
  if (upper.includes("CRIVIT")) {
    return "🚴";
  }
  if (upper.includes("SILVERCREST")) {
    return "☕";
  }
  if (upper.includes("ERNESTO")) {
    return "☕";
  }
  if (upper.includes("ZOOFARI")) {
    return "🐾";
  }
  if (upper.includes("LIVERGY") || upper.includes("ESMARA")) {
    return "👕";
  }
  if (upper.includes("TRONIC") || upper.includes("AURIOL")) {
    return "🔋";
  }
  if (upper.includes("ULTIMATE SPEED") || upper.includes("W5")) {
    return "🚗";
  }
  if (upper.includes("AQUAPUR")) {
    return "🧽";
  }
  if (upper.includes("BAUFIX")) {
    return "🎨";
  }
  if (upper.includes("GRILLMEISTER")) {
    return "🍖";
  }
  if (upper.includes("TOPMOVE") || upper.includes("WD-40")) {
    return "🚗";
  }
  if (upper.includes("NERF")) {
    return "🎯";
  }

  if (upper.includes("PERFORMANCE") || upper.includes("AKKUS") || upper.includes("FÚRÓ") || upper.includes("CSISZOLÓ")) {
    return "⚡";
  }
  if (upper.includes("FŰRÉSZ") || upper.includes("VÉSŐ") || upper.includes("KÉS")) {
    return "🪚";
  }
  if (upper.includes("MOSÓ") || upper.includes("PORSZÍVÓ") || upper.includes("SZERSZÁM")) {
    return "🔧";
  }
  if (upper.includes("LED") || upper.includes("LÁMPA") || upper.includes("REFLEKTOR") || upper.includes("VILÁGÍTÁS")) {
    return "💡";
  }
  if (upper.includes("KERTI") || upper.includes("TÖMLŐ") || upper.includes("LOCSOLÓ") || upper.includes("FŰKASZA")) {
    return "🌱";
  }
  if (upper.includes("KONYHA") || upper.includes("ÜVEG") || upper.includes("EDÉNY") || upper.includes("GRILL") || upper.includes("VÁKUUM")) {
    return "☕";
  }
  if (upper.includes("AUTÓ") || upper.includes("LAKK") || upper.includes("HEVEDER") || upper.includes("WD-40")) {
    return "🚗";
  }
  if (upper.includes("SISAK") || upper.includes("KERÉKPÁR") || upper.includes("SPORT") || upper.includes("PADEL")) {
    return "🚴";
  }
  if (upper.includes("KUTYA") || upper.includes("KISÁLLAT")) {
    return "🐾";
  }
  if (upper.includes("RUHA") || upper.includes("PÓLÓ") || upper.includes("NADRÁG") || upper.includes("ÁGYNEMŰ") || upper.includes("PAPUCS")) {
    return "👕";
  }
  if (upper.includes("ELEM") || upper.includes("AKKU")) {
    return "🔋";
  }
  return "🛠️";
}
