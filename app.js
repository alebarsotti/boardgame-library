const DATA_URL = "./data/games.json";
const INLINE_DATA_KEY = "__BGG_LIBRARY_DATA__";
const STORAGE_KEY = "bgg-library-preferences-v4";
const NAME_OVERRIDES_KEY = "bgg-library-name-overrides-v1";
const RANDOM_HISTORY_LIMIT = 5;
const RANDOM_REVEAL_MIN_MS = 900;
const RANDOM_REVEAL_MAX_MS = 1400;
const PLAYER_COUNT_PRESETS = 8;
const RECENT_HIGHLIGHT_WINDOW_MONTHS = 6;
const RECENT_HIGHLIGHT_MIN_ITEMS = 7;
const RECENT_HIGHLIGHT_FILL_LIMIT_MONTHS = 18;
const THEME_KEYS = ["light", "dark"];
const ROUTE_FILTER_PARAM_MAP = {
  search: "search",
  players: "players",
  duration: "duration",
  weight: "weight",
  physicalLanguage: "lang",
  bestPlayers: "best",
  age: "age",
  sort: "sort",
  sortDirection: "dir",
  view: "view",
  recommendation: "rec",
  category: "category",
  mechanic: "mechanic"
};
const ROUTE_DETAIL_PARAM = "game";
const ROUTE_FILTER_DEFAULT_REPLACE_KEYS = new Set(["search"]);
const ROUTE_HISTORY_PARAM_MAP = {
  scope: "scope",
  mode: "mode",
  year: "year",
  month: "month"
};
const ROUTE_RANDOM_PARAM_MAP = {
  scope: "scope",
  draw: "draw",
  step: "step"
};
const ROUTE_RANDOM_FILTER_KEYS = ["search", "players", "duration", "weight", "physicalLanguage", "bestPlayers", "age", "recommendation", "category", "mechanic"];

const PAGE_KEYS = ["home", "browse", "archive", "random", "history", "settings"];
const mobileLayout = window.matchMedia("(max-width: 760px)");
let masonryLayoutFrame = 0;
let gameCardResizeObserver = null;
let bodyScrollLockY = 0;
let lastSerializedRoute = "";
let detailShareFeedbackTimer = null;
let historyCharts = {
  yearly: null,
  monthly: null
};

const translations = {
  es: {
    brandTitle: "Ludoteca de Ale",
    brandEyebrow: "Biblioteca personal",
    navHome: "Inicio",
    navBrowse: "Explorar",
    navArchive: "Archivo",
    navRandom: "Azar",
    navHistory: "Historial",
    navSettings: "Ajustes",
    themeLabel: "Tema",
    themeLight: "Claro",
    themeDark: "Oscuro",
    heroEyebrow: "Colección personal de juegos",
    heroTitle: "Elegir mejor, más rápido.",
    heroLede:
      "Explorá la biblioteca, revisá el archivo y dejá que el azar resuelva cuando la mesa no se decide.",
    openRandomAction: "Dejarlo al azar",
    randomAction: "Sortear ahora",
    exploreAction: "Explorar la colección",
    openArchiveAction: "Ver archivo",
    openSettingsAction: "Abrir ajustes",
    filterEyebrow: "Búsqueda guiada",
    filterTitle: "Encontrar el juego justo",
    searchLabel: "Buscar",
    searchPlaceholder: "Por nombre, tag o nota",
    playersLabel: "Jugadores",
    otherPlayerCount: "Otra cantidad",
    customPlayerCountLabel: "Cantidad de jugadores",
    customPlayerCountError: "Ingresá un número entero mayor que 8.",
    applyPlayerCount: "Aplicar",
    durationLabel: "Duración",
    weightLabel: "Peso",
    editionLanguageLabel: "Idioma",
    editionLanguageShort: "Copia",
    bestPlayersLabel: "Mejor cantidad",
    ageLabel: "Edad",
    sortLabel: "Ordenar por",
    sortDirectionLabel: "Dirección",
    viewLabel: "Vista",
    filterModeExact: "Exacto",
    filterModeUntil: "Hasta",
    filterModeFrom: "Desde",
    filterModeExplainExact: "Solo juegos dentro de esta banda",
    filterModeExplainUntil: "Incluye esta banda y cualquier opción más corta o más liviana",
    filterModeExplainFrom: "Incluye esta banda y cualquier opción más larga o más pesada",
    activeFiltersTitle: "Filtros activos",
    activeFiltersEmpty: "Sin filtros activos.",
    activeFilterMode: "Modo",
    recommendEyebrow: "Atajos curados",
    recommendTitle: "Recomendaciones",
    openFilters: "Filtros",
    showFilterResults: "Ver {count} juegos",
    showFilterResult: "Ver 1 juego",
    close: "Cerrar",
    anyCompact: "Cualq.",
    resultsEyebrow: "Resultados filtrados",
    resultsSingle: "resultado",
    resultsPlural: "resultados",
    resetFilters: "Limpiar filtros",
    removeFilter: "Quitar filtro",
    emptyTitle: "No hay coincidencias para esta combinación.",
    emptyBody: "Probá relajar algún filtro o dejar que la suerte elija desde otro conjunto.",
    filterRecoveryBody: "Quitar un solo filtro no alcanza. Revisá los filtros para encontrar juegos.",
    filterRecoveryEdit: "Editar filtros",
    filterRecoveryLabels: {
      search: "Quitar búsqueda",
      duration: "Quitar duración",
      weight: "Quitar peso",
      physicalLanguage: "Quitar idioma",
      bestPlayers: "Quitar mejor cantidad",
      age: "Quitar edad",
      recommendation: "Quitar recomendación",
      category: "Quitar categoría",
      mechanic: "Quitar mecánica"
    },
    owned: "En colección",
    prevOwned: "Anteriormente poseído",
    currentCollection: "colección actual",
    archiveCollection: "archivo",
    bestAt: "Ideal para",
    recommendedAt: "Recomendado para",
    ageText: "Edad sugerida",
    ranking: "Ranking BGG",
    averageRating: "Rating promedio",
    languageDependence: "Dependencia del idioma",
    ownership: "Estado",
    content: "Resumen",
    links: "Enlaces",
    openBgg: "Abrir en BGG",
    openRules: "Leer resumen de reglas",
    shareGame: "Compartir",
    shareGameCopied: "Link copiado",
    shareGameShared: "Compartido",
    shareGameError: "No se pudo compartir",
    expansion: "Expansión",
    expansionRequiresBase: "Requiere juego base",
    expansionsTitle: "Expansiones",
    expansionsEmpty: "No hay expansiones vinculadas.",
    basePlayerCapacity: "{range} con el juego base",
    expansionPlayerCapacity: "{range} con expansión ({name})",
    notAvailable: "Sin dato",
    randomTitle: "La mesa acaba de decidir",
    randomBody: "Acá solo entran juegos que cumplen tus filtros activos.",
    reroll: "Volver a sortear",
    openDetails: "Abrir detalle",
    randomSummaryTitle: "Contexto actual",
    randomSummaryCandidates: "Opciones posibles",
    randomSummaryWorkspace: "Tomado desde",
    randomArchiveScopeNote: "El sorteo usa juegos que estuvieron en la colección. Consultá Explorar para ver la colección actual.",
    randomSummaryStale: "Los filtros cambiaron desde el último resultado. Hacé un nuevo sorteo para mantener el contexto alineado.",
    viewGridLabel: "Galería",
    viewListLabel: "Lista",
    anyOption: "Cualquiera",
    timeQuick: "Hasta 30 min",
    timeStandard: "31 a 60 min",
    timeExtended: "61 a 120 min",
    timeEpic: "Más de 120 min",
    weightLight: "Liviano",
    weightMediumLight: "Medio liviano",
    weightMediumHeavy: "Medio pesado",
    weightHeavy: "Pesado",
    languageNone: "Sin texto importante",
    languageLow: "Poco texto",
    languageModerate: "Texto moderado",
    languageHigh: "Mucho texto",
    languageExtreme: "Muy dependiente del idioma",
    languageUnknown: "No informado",
    physicalLanguageUnknown: "No informado",
    ageKids: "8-",
    ageFamily: "9-12",
    ageTeen: "13-15",
    ageAdult: "16+",
    sortName: "Nombre",
    sortRating: "Rating BGG",
    sortRank: "Ranking BGG",
    sortWeight: "Peso",
    sortTime: "Duración",
    sortMaxPlayers: "Máx. jugadores",
    sortAcquisitionDate: "Fecha de adquisición",
    sortAscending: "Ascendente",
    sortDescending: "Descendente",
    recDuo: "Ideal para 2",
    recQuick: "Rápidos",
    recHeavy: "Pesados",
    recTeach: "Fáciles de enseñar",
    recSolo: "Modo solitario",
    recGroup: "Para grupo grande",
    filterSearch: "Texto",
    filterCategory: "Categoría",
    filterMechanic: "Mecánica",
    filterPlayers: "Jugadores",
    filterDuration: "Tiempo",
    filterWeight: "Peso",
    filterLanguage: "Idioma",
    filterPhysicalLanguage: "Idioma de la copia",
    filterBestPlayers: "Mejor cantidad",
    filterAge: "Edad",
    filterSection: "Sección",
    sectionOwned: "Colección",
    sectionArchive: "Archivo",
    languageSpanish: "ES",
    languageEnglish: "EN",
    homeShortcutsTitle: "Elegí por tipo de partida",
    homeDuo: "Para dos",
    homeRulesTitle: "Reglas a mano",
    homeBoxes: "Cajas en estantería",
    homeBaseGames: "Juegos base",
    homeExpansions: "Expansiones",
    homeBrowsable: "Resultados en Explorar",
    homeRecentTitle: "Últimas incorporaciones",
    homeHistoryAction: "Ver historial de la colección",
    homeRecentAddedOn: "Sumado el",
    homeRecentEmpty: "Todavía no hay incorporaciones con fecha registrada.",
    newTag: "Nuevo",
    workspaceBrowseEyebrow: "Exploración guiada",
    workspaceBrowseTitle: "Explorar la colección",
    workspaceBrowseBody: "Buscá dentro de la ludoteca activa con filtros, orden y vistas compactas.",
    workspaceArchiveEyebrow: "Archivo histórico",
    workspaceArchiveTitle: "Revisar el archivo",
    workspaceArchiveBody: "Recorré juegos que ya no están sin mezclarlos con la colección actual.",
    randomPageEyebrow: "Mesa de decisión",
    randomPageTitle: "Cuando la mesa no se decide",
    randomPageBody: "Usa el contexto actual como punto de partida, revela opciones y guarda una memoria breve de la sesión.",
    randomPageEmptyTitle: "Todavía no hay un sorteo",
    randomPageEmptyBody: "Entrá cuando quieras, revisá el contexto actual y dispará un sorteo solo cuando la mesa esté lista para decidir.",
    randomPageRevealEyebrow: "Sorteando",
    randomPageRevealTitle: "Barajando candidatos para esta mesa",
    randomPageRevealBody: "El resultado va a respetar exactamente las restricciones activas del contexto actual.",
    randomPageNoCandidatesTitle: "No hay opciones con este contexto",
    randomPageNoCandidatesBody: "Ajustá filtros en el espacio anterior o volvé a intentar con un conjunto más amplio.",
    randomPageStaleTitle: "El último resultado ya no coincide con este contexto",
    randomPageStaleBody: "Los filtros activos cambiaron desde el sorteo anterior. Lanzá uno nuevo para ver una opción válida para la situación actual.",
    randomPageScope: "Tomando filtros desde",
    randomPageOpenWorkspace: "Volver a {workspace}",
    randomEditFilters: "Editar filtros",
    randomMenu: "Menú",
    randomPageScopeFallback: "Todavía no elegiste un espacio con filtros activos.",
    randomPageHistoryCurrent: "Resultado actual",
    randomPageHistoryOpenDetails: "Ver detalle",
    randomPageResultsEyebrow: "Selección actual",
    randomPageResultsTitleSingle: "Título sorteado",
    randomPageResultsTitleMulti: "Títulos sorteados",
    randomScoreLabel: "Puntaje",
    randomHistoryTitle: "Resultados recientes",
    wizardProgress: "Paso {step} de 4",
    wizardPlayers: "¿Cuántas personas juegan?",
    wizardTime: "¿Cuánto tiempo tienen?",
    wizardWeight: "¿Qué complejidad prefieren?",
    wizardCount: "¿Cuántas opciones quieren ver?",
    wizardAnyPlayers: "Cualquier cantidad",
    wizardAnyTime: "Cualquier duración",
    wizardAnyWeight: "Cualquier complejidad",
    wizardUpTo60: "Hasta 60 min",
    wizardUpTo120: "Hasta 120 min",
    wizardOver120: "Más de 120 min",
    wizardMedium: "Media",
    wizardHeavy: "Alta",
    wizardCandidateCount: "{count} juegos posibles",
    wizardSingleCandidate: "1 juego posible",
    wizardBack: "Anterior",
    wizardNext: "Continuar",
    wizardReviewAction: "Revisar selección",
    wizardReviewTitle: "Revisemos la mesa",
    wizardEdit: "Editar respuestas",
    wizardReset: "Empezar de nuevo",
    wizardDrawCount: "{count} opciones",
    wizardDrawCountSingle: "1 opción",
    wizardVetoReplace: "Descartar y reemplazar",
    wizardVetoed: "Vetados en esta decisión",
    wizardUndoVeto: "Quitar veto",
    wizardEmptySlot: "No quedan alternativas para este lugar.",
    wizardTryReplacement: "Buscar reemplazo",
    historyEyebrow: "Adquisiciones en el tiempo",
    historyTitle: "Historial de adquisiciones",
    historyBody: "Una vista histórica de cuándo fueron entrando juegos a la biblioteca, con foco en años, cobertura y títulos concretos.",
    historyScopeLabel: "Alcance",
    historyScopeOwned: "Colección",
    historyScopeArchive: "Archivo",
    historyScopeAll: "Total",
    historyChartModeLabel: "Visualización",
    historyChartModeBar: "Barras",
    historyChartModeLine: "Línea",
    historyMetricRecorded: "Con fecha registrada",
    historyMetricRange: "Rango cubierto",
    historyMetricPeak: "Año más activo",
    historyMetricStillOwned: "Siguen en colección",
    historyMetricAverageRating: "Rating promedio",
    historyMetricExpansionMix: "Mix expansión/base",
    historyChartEyebrow: "Histograma anual",
    historyChartTitle: "Adquisiciones por año",
    historyChartBody: "Tocá o enfocá una barra para comparar años y bajar al detalle.",
    historyMonthChartEyebrow: "Detalle mensual",
    historyMonthChartTitle: "Cómo se repartió el año",
    historyMonthChartBody: "Desglosa el año seleccionado en meses para ver concentraciones y meses en blanco.",
    historyMonthChartPeak: "Mes más activo del año",
    historyMonthChartEmpty: "No hay meses con adquisiciones para este año.",
    historyMonthBarHint: "Cada barra representa adquisiciones registradas en ese mes del año elegido.",
    historyCoverageTitle: "Cobertura de datos",
    historyCoverageBody: "Las métricas de esta sección contemplan solo juegos con fecha de adquisición cargada.",
    historyCoverageSummary: "{dated} de {total} títulos en este alcance tienen fecha registrada.",
    historyInsightsEyebrow: "Resumen y curiosidades",
    historyInsightsTitle: "Lo más llamativo del total registrado",
    historyInsightTopMonth: "Mes más activo",
    historyInsightLongestGap: "Mayor pausa",
    historyInsightBestStreak: "Racha más larga",
    historyInsightTopMechanic: "Top mecánica",
    historyInsightTopCategory: "Top categoría",
    historyInsightGapSuffix: "{days} días sin compras",
    historyInsightStreakSuffixSingle: "1 día seguido con compras",
    historyInsightStreakSuffixPlural: "{count} días seguidos con compras",
    historyInsightNoStreak: "Sin rachas consecutivas",
    historyInsightCountSuffix: "{count} juegos",
    historyMetricStillOwnedSuffix: "{count} de {total}",
    historyMetricAverageRatingSuffix: "{count} juegos con rating",
    historyMetricExpansionMixSuffix: "{expansions} exp. / {base} base",
    historyEmptyTitle: "No hay adquisiciones fechadas en este alcance",
    historyEmptyBody: "Cambiá el alcance o cargá más fechas en la fuente de datos para habilitar esta vista.",
    historySelectedYearFallback: "Elegí un año",
    historySelectedYearLabel: "Año",
    historySelectedMonthLabel: "Mes",
    historySelectedMonthFallback: "Todo el año",
    historyListTitle: "Títulos del año",
    historyListEmpty: "No hay títulos para el año seleccionado.",
    historyListEmptyMonth: "No hay títulos para el mes seleccionado.",
    historyAcquisitionsLabel: "adquisiciones",
    historyBarHint: "Cada barra representa juegos con fecha registrada para ese año.",
    historyLineHint: "La línea conecta la cantidad registrada de cada año y mantiene la selección por punto.",
    historyMonthLineHint: "La línea conecta las adquisiciones registradas mes a mes dentro del año elegido.",
    historyMonthSelectionHint: "Tocá un mes para filtrar la lista; tocá de nuevo para volver al año completo.",
    detailQuickFacts: "Datos clave",
    settingsEyebrow: "Preferencias",
    settingsTitle: "Ajustes de uso",
    settingsBody: "Acá definís tema e idioma para que el resto de la biblioteca quede libre para elegir juegos.",
    settingsThemeEyebrow: "Tema",
    settingsThemeTitle: "Tema de la biblioteca",
    settingsThemeBody: "Elegí entre modo claro y oscuro para toda la biblioteca.",
    settingsLanguageEyebrow: "Idioma",
    settingsLanguageTitle: "Idioma de interfaz",
    settingsLanguageBody: "Cambia navegación, encabezados y contenido visible.",
    settingsRoadmapEyebrow: "Próxima expansión",
    settingsRoadmapTitle: "Lo que puede venir",
    settingsRoadmapBody:
      "Queda espacio para preferencias futuras sin volver a cargar el inicio.",
    drawnFromBrowse: "Explorar",
    drawnFromArchive: "Archivo"
  },
  en: {
    brandTitle: "Ale's Board Game Library",
    brandEyebrow: "Personal library",
    navHome: "Home",
    navBrowse: "Browse",
    navArchive: "Archive",
    navRandom: "Random",
    navHistory: "History",
    navSettings: "Settings",
    themeLabel: "Theme",
    themeLight: "Light",
    themeDark: "Dark",
    heroEyebrow: "Personal board game collection",
    heroTitle: "Choose better, faster.",
    heroLede:
      "Browse the library, revisit the archive, and let Random break the tie when the table stalls.",
    openRandomAction: "Leave it to Random",
    randomAction: "Draw now",
    exploreAction: "Browse collection",
    openArchiveAction: "Open archive",
    openSettingsAction: "Open settings",
    filterEyebrow: "Guided search",
    filterTitle: "Find the right game",
    searchLabel: "Search",
    searchPlaceholder: "By name, tag, or note",
    playersLabel: "Players",
    otherPlayerCount: "Other player count",
    customPlayerCountLabel: "Number of players",
    customPlayerCountError: "Enter a whole number greater than 8.",
    applyPlayerCount: "Apply",
    durationLabel: "Duration",
    weightLabel: "Weight",
    editionLanguageLabel: "Language",
    editionLanguageShort: "Edition",
    bestPlayersLabel: "Best count",
    ageLabel: "Age",
    sortLabel: "Sort by",
    sortDirectionLabel: "Direction",
    viewLabel: "View",
    filterModeExact: "Exact",
    filterModeUntil: "Up to",
    filterModeFrom: "From",
    filterModeExplainExact: "Only games inside this band",
    filterModeExplainUntil: "Includes this band and anything shorter or lighter",
    filterModeExplainFrom: "Includes this band and anything longer or heavier",
    activeFiltersTitle: "Active filters",
    activeFiltersEmpty: "No active filters.",
    activeFilterMode: "Mode",
    recommendEyebrow: "Curated shortcuts",
    recommendTitle: "Recommendations",
    openFilters: "Filters",
    showFilterResults: "See {count} games",
    showFilterResult: "See 1 game",
    close: "Close",
    anyCompact: "Any",
    resultsEyebrow: "Filtered results",
    resultsSingle: "result",
    resultsPlural: "results",
    resetFilters: "Reset filters",
    removeFilter: "Remove filter",
    emptyTitle: "No games match this combination.",
    emptyBody: "Try relaxing a filter or let chance choose from a broader set.",
    filterRecoveryBody: "Removing one filter isn't enough. Edit the filters to find games.",
    filterRecoveryEdit: "Edit filters",
    filterRecoveryLabels: {
      search: "Remove search",
      duration: "Remove duration",
      weight: "Remove weight",
      physicalLanguage: "Remove language",
      bestPlayers: "Remove best player count",
      age: "Remove age",
      recommendation: "Remove recommendation",
      category: "Remove category",
      mechanic: "Remove mechanic"
    },
    owned: "Currently owned",
    prevOwned: "Previously owned",
    currentCollection: "current collection",
    archiveCollection: "archive",
    bestAt: "Ideal for",
    recommendedAt: "Recommended with",
    ageText: "Recommended age",
    ranking: "BGG rank",
    averageRating: "Average rating",
    languageDependence: "Language dependence",
    ownership: "Ownership",
    content: "Summary",
    links: "Links",
    openBgg: "Open on BGG",
    openRules: "Read rules summary",
    shareGame: "Share",
    shareGameCopied: "Link copied",
    shareGameShared: "Shared",
    shareGameError: "Could not share",
    expansion: "Expansion",
    expansionRequiresBase: "Requires base game",
    expansionsTitle: "Expansions",
    expansionsEmpty: "No linked expansions.",
    basePlayerCapacity: "{range} with the base game",
    expansionPlayerCapacity: "{range} with expansion ({name})",
    notAvailable: "Not available",
    randomTitle: "The table has made a choice",
    randomBody: "Randomized only from games matching your active filters.",
    reroll: "Reroll",
    openDetails: "Open details",
    randomSummaryTitle: "Current scope",
    randomSummaryCandidates: "Eligible candidates",
    randomSummaryWorkspace: "Source workspace",
    randomArchiveScopeNote: "This draw uses previously owned games. Open Browse to see the current collection.",
    randomSummaryStale: "Filters changed since the last result. Draw again to keep the decision aligned with the current scope.",
    viewGridLabel: "Gallery",
    viewListLabel: "List",
    anyOption: "Any",
    timeQuick: "Up to 30 min",
    timeStandard: "31 to 60 min",
    timeExtended: "61 to 120 min",
    timeEpic: "More than 120 min",
    weightLight: "Light",
    weightMediumLight: "Medium-light",
    weightMediumHeavy: "Medium-heavy",
    weightHeavy: "Heavy",
    languageNone: "No important text",
    languageLow: "Low text",
    languageModerate: "Moderate text",
    languageHigh: "Heavy text",
    languageExtreme: "Language dependent",
    languageUnknown: "Unknown",
    physicalLanguageUnknown: "Unknown",
    ageKids: "8-",
    ageFamily: "9-12",
    ageTeen: "13-15",
    ageAdult: "16+ or more",
    sortName: "Name",
    sortRating: "BGG rating",
    sortRank: "BGG rank",
    sortWeight: "Weight",
    sortTime: "Duration",
    sortMaxPlayers: "Max players",
    sortAcquisitionDate: "Acquisition date",
    sortAscending: "Ascending",
    sortDescending: "Descending",
    recDuo: "Great at 2",
    recQuick: "Quick games",
    recHeavy: "Heavy games",
    recTeach: "Easy to teach",
    recSolo: "Solo-ready",
    recGroup: "Big group",
    filterSearch: "Text",
    filterCategory: "Category",
    filterMechanic: "Mechanic",
    filterPlayers: "Players",
    filterDuration: "Duration",
    filterWeight: "Weight",
    filterLanguage: "Language",
    filterPhysicalLanguage: "Copy language",
    filterBestPlayers: "Best count",
    filterAge: "Age",
    filterSection: "Section",
    sectionOwned: "Collection",
    sectionArchive: "Archive",
    languageSpanish: "ES",
    languageEnglish: "EN",
    homeShortcutsTitle: "Find a game for the table",
    homeDuo: "For two",
    homeRulesTitle: "Rules at hand",
    homeBoxes: "Boxes on the shelf",
    homeBaseGames: "Base games",
    homeExpansions: "Expansions",
    homeBrowsable: "Browse results",
    homeRecentTitle: "Latest additions",
    homeHistoryAction: "View collection history",
    homeRecentAddedOn: "Added on",
    homeRecentEmpty: "No additions have a recorded acquisition date yet.",
    newTag: "New",
    workspaceBrowseEyebrow: "Guided exploration",
    workspaceBrowseTitle: "Browse the collection",
    workspaceBrowseBody: "Search the active shelf with focused filters, sorting, and compact views.",
    workspaceArchiveEyebrow: "Historical archive",
    workspaceArchiveTitle: "Review the archive",
    workspaceArchiveBody: "Browse past titles without mixing them into the active collection flow.",
    randomPageEyebrow: "Decision table",
    randomPageTitle: "Random helps the table decide",
    randomPageBody: "It uses the active workspace, reveals options, and keeps a lightweight session memory.",
    randomPageEmptyTitle: "No draw yet",
    randomPageEmptyBody: "Drop in whenever you want, review the current scope, and trigger a draw only when the table is ready to decide.",
    randomPageRevealEyebrow: "Drawing",
    randomPageRevealTitle: "Shuffling candidates for this table",
    randomPageRevealBody: "The result will respect the active filters from the current workspace exactly as they are now.",
    randomPageNoCandidatesTitle: "No candidates match this scope",
    randomPageNoCandidatesBody: "Adjust filters in the previous workspace or broaden the pool before drawing again.",
    randomPageStaleTitle: "The previous result no longer matches this scope",
    randomPageStaleBody: "Active filters changed after the last draw. Start a new one to get a valid option for the current situation.",
    randomPageScope: "Using filters from",
    randomPageOpenWorkspace: "Back to {workspace}",
    randomEditFilters: "Edit filters",
    randomMenu: "Menu",
    randomPageScopeFallback: "You have not used a filter workspace yet.",
    randomPageHistoryCurrent: "Current result",
    randomPageHistoryOpenDetails: "Open details",
    randomHistoryTitle: "Recent draws",
    wizardProgress: "Step {step} of 4",
    wizardPlayers: "How many people are playing?",
    wizardTime: "How much time do you have?",
    wizardWeight: "How complex should the game be?",
    wizardCount: "How many options would you like?",
    wizardAnyPlayers: "Any player count",
    wizardAnyTime: "Any duration",
    wizardAnyWeight: "Any complexity",
    wizardUpTo60: "Up to 60 min",
    wizardUpTo120: "Up to 120 min",
    wizardOver120: "Over 120 min",
    wizardMedium: "Medium",
    wizardHeavy: "Heavy",
    wizardCandidateCount: "{count} possible games",
    wizardSingleCandidate: "1 possible game",
    wizardBack: "Back",
    wizardNext: "Continue",
    wizardReviewAction: "Review choices",
    wizardReviewTitle: "Review your table",
    wizardEdit: "Edit answers",
    wizardReset: "Start over",
    wizardDrawCount: "{count} options",
    wizardDrawCountSingle: "1 option",
    wizardVetoReplace: "Discard and replace",
    wizardVetoed: "Vetoed in this decision",
    wizardUndoVeto: "Remove veto",
    wizardEmptySlot: "No alternatives remain for this spot.",
    wizardTryReplacement: "Find replacement",
    historyEyebrow: "Acquisitions over time",
    historyTitle: "Acquisition history",
    historyBody: "A historical view of when games entered the library, centered on years, data coverage, and concrete titles.",
    historyScopeLabel: "Scope",
    historyScopeOwned: "Collection",
    historyScopeArchive: "Archive",
    historyScopeAll: "All",
    historyChartModeLabel: "View",
    historyChartModeBar: "Bars",
    historyChartModeLine: "Line",
    historyMetricRecorded: "With recorded date",
    historyMetricRange: "Covered range",
    historyMetricPeak: "Most active year",
    historyMetricStillOwned: "Still owned",
    historyMetricAverageRating: "Average rating",
    historyMetricExpansionMix: "Expansion/base mix",
    historyChartEyebrow: "Yearly histogram",
    historyChartTitle: "Acquisitions by year",
    historyChartBody: "Tap or focus a bar to compare years and drill into the titles below.",
    historyMonthChartEyebrow: "Monthly detail",
    historyMonthChartTitle: "How the year was distributed",
    historyMonthChartBody: "Breaks the selected year into months to reveal clustering and quiet periods.",
    historyMonthChartPeak: "Busiest month in year",
    historyMonthChartEmpty: "No monthly acquisitions for this year.",
    historyMonthBarHint: "Each bar represents recorded acquisitions in that month of the selected year.",
    historyCoverageTitle: "Data coverage",
    historyCoverageBody: "Metrics in this view only include games with a recorded acquisition date.",
    historyCoverageSummary: "{dated} of {total} titles in this scope have a recorded date.",
    historyInsightsEyebrow: "Summary and curiosities",
    historyInsightsTitle: "What stands out across the full record",
    historyInsightTopMonth: "Busiest month",
    historyInsightLongestGap: "Longest gap",
    historyInsightBestStreak: "Longest streak",
    historyInsightTopMechanic: "Top mechanic",
    historyInsightTopCategory: "Top category",
    historyInsightGapSuffix: "{days} days without purchases",
    historyInsightStreakSuffixSingle: "1 straight day with purchases",
    historyInsightStreakSuffixPlural: "{count} straight days with purchases",
    historyInsightNoStreak: "No consecutive streaks",
    historyInsightCountSuffix: "{count} games",
    historyMetricStillOwnedSuffix: "{count} of {total}",
    historyMetricAverageRatingSuffix: "{count} rated games",
    historyMetricExpansionMixSuffix: "{expansions} exp. / {base} base",
    historyEmptyTitle: "No dated acquisitions in this scope",
    historyEmptyBody: "Switch scope or add more acquisition dates in the source data to unlock this view.",
    historySelectedYearFallback: "Pick a year",
    historySelectedYearLabel: "Year",
    historySelectedMonthLabel: "Month",
    historySelectedMonthFallback: "Full year",
    historyListTitle: "Titles in year",
    historyListEmpty: "No titles for the selected year.",
    historyListEmptyMonth: "No titles for the selected month.",
    historyAcquisitionsLabel: "acquisitions",
    historyBarHint: "Each bar represents games with a recorded acquisition date for that year.",
    historyLineHint: "The line connects the recorded count for each year and keeps point-based selection.",
    historyMonthLineHint: "The line connects recorded acquisitions month by month within the selected year.",
    historyMonthSelectionHint: "Tap a month to filter the list; tap it again to return to the full year.",
    detailQuickFacts: "Quick facts",
    settingsEyebrow: "Preferences",
    settingsTitle: "Usage settings",
    settingsBody: "Theme and language live here so the rest of the library can stay focused on choosing games.",
    settingsThemeEyebrow: "Theme",
    settingsThemeTitle: "Library theme",
    settingsThemeBody: "Choose between light and dark mode for the whole library.",
    settingsLanguageEyebrow: "Language",
    settingsLanguageTitle: "Interface language",
    settingsLanguageBody: "Updates navigation, headings, and visible content.",
    settingsRoadmapEyebrow: "Next layer",
    settingsRoadmapTitle: "What can come next",
    settingsRoadmapBody:
      "There is room for future preferences without overloading Home.",
    drawnFromBrowse: "Browse",
    drawnFromArchive: "Archive"
  }
};

const icons = {
  home:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m3 11 9-7 9 7"/><path d="M5 10.5V20h14v-9.5"/><path d="M9 20v-6h6v6"/></svg>',
  browse:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>',
  archive:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="4" rx="1.4"/><path d="M5 9.5h14V19a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2Z"/><path d="M10 13h4"/></svg>',
  random:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1.2" fill="currentColor" stroke="none"/><circle cx="15" cy="15" r="1.2" fill="currentColor" stroke="none"/><circle cx="9" cy="15" r="1.2" fill="currentColor" stroke="none"/><circle cx="15" cy="9" r="1.2" fill="currentColor" stroke="none"/></svg>',
  history:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 19h16"/><path d="M7 17V9"/><path d="M12 17V5"/><path d="M17 17v-6"/></svg>',
  settings:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 8.2a3.8 3.8 0 1 0 0 7.6 3.8 3.8 0 0 0 0-7.6Z"/><path d="M4.8 13.2a1 1 0 0 1-.2-1.1l.8-1.9a1 1 0 0 0-.2-1.1l-1.2-1.3 1.8-3.1 1.7.5a1 1 0 0 0 1-.3l1.4-1.2h3.6l1.4 1.2a1 1 0 0 0 1 .3l1.7-.5 1.8 3.1-1.2 1.3a1 1 0 0 0-.2 1.1l.8 1.9a1 1 0 0 1-.2 1.1l-1.4 1.4a1 1 0 0 0-.3 1l.3 1.9-3.1 1.8-1.3-1.2a1 1 0 0 0-1.1-.2l-1.9.8a1 1 0 0 1-1.1 0l-1.9-.8a1 1 0 0 0-1.1.2l-1.3 1.2-3.1-1.8.3-1.9a1 1 0 0 0-.3-1Z"/></svg>',
  search:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>',
  players:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2"/><circle cx="9.5" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  time: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg>',
  weight:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 20h12l-1.5-8h-9z"/><path d="M9 8a3 3 0 1 1 6 0"/></svg>',
  age: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3l8 4v5c0 5-3.5 8.74-8 9-4.5-.26-8-4-8-9V7z"/><path d="M9.5 12.5l1.8 1.8 3.7-4"/></svg>',
  language:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 5h9"/><path d="M8.5 5c0 6-2.5 10-5.5 12"/><path d="M6 11c1.2 1.8 3 3.4 5.5 4.8"/><path d="M14 19l4-10 4 10"/><path d="M15.4 15.5h5.2"/></svg>',
  calendar:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>',
  rating:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m12 3 2.9 5.9 6.5 1-4.7 4.6 1.1 6.5L12 18l-5.8 3 1.1-6.5L2.6 9.9l6.5-1z"/></svg>',
  close:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M6 6 18 18M18 6 6 18"/></svg>',
  filter:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 7h16"/><path d="M7 12h10"/><path d="M10 17h4"/></svg>',
  menu:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',
  back:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m14.5 6.5-5 5 5 5"/><path d="M19.5 11.5h-10"/></svg>',
  external:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 5h5v5"/><path d="M10 14 19 5"/><path d="M19 13v5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/></svg>',
  share:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4"/><path d="m15.4 6.5-6.8 4"/></svg>',
  check:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.2 4.2L19 7"/></svg>',
  rules:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4.5A2.5 2.5 0 0 1 7.5 2H19v17H7.5A2.5 2.5 0 0 0 5 21.5z"/><path d="M5 4.5v17M9 7h6M9 11h6"/></svg>',
  duo:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="8.5" cy="9" r="2.6"/><circle cx="15.5" cy="9" r="2.6"/><path d="M4.5 18a4 4 0 0 1 4-4h0"/><path d="M19.5 18a4 4 0 0 0-4-4h0"/></svg>',
  quick:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M13 2 6 13h5l-1 9 8-12h-5z"/></svg>',
  heavy:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 10v4"/><path d="M7 8v8"/><path d="M10 7.5v9"/><path d="M14 7.5v9"/><path d="M17 8v8"/><path d="M20 10v4"/><path d="M10 12h4"/></svg>',
  teach:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="m3 8.5 9-4 9 4-9 4z"/><path d="M7 10.3v4.2c0 1.5 2.2 3 5 3s5-1.5 5-3v-4.2"/><path d="M21 9v5"/></svg>',
  solo:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="3.5"/><path d="M5.5 20a6.5 6.5 0 0 1 13 0"/></svg>',
  group:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="3.2"/><circle cx="5.8" cy="10" r="2.4"/><circle cx="18.2" cy="10" r="2.4"/><path d="M7 19a5 5 0 0 1 10 0"/><path d="M1.8 19a4 4 0 0 1 4-4"/><path d="M22.2 19a4 4 0 0 0-4-4"/></svg>',
  chartBar:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 20h16"/><path d="M7 20V12"/><path d="M12 20V6"/><path d="M17 20v-9"/></svg>',
  chartLine:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 17.5 9 12l4 3 7-8"/><circle cx="4" cy="17.5" r="1.2" fill="currentColor" stroke="none"/><circle cx="9" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="13" cy="15" r="1.2" fill="currentColor" stroke="none"/><circle cx="20" cy="7" r="1.2" fill="currentColor" stroke="none"/></svg>',
  broom:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>'
};

const state = {
  language: "es",
  activePage: "home",
  lastWorkspacePage: "browse",
  filters: {
    search: "",
    players: "",
    duration: [],
    weight: [],
    languageKey: "",
    physicalLanguage: "",
    bestPlayers: "",
    age: "",
    sort: "name",
    sortDirection: "asc",
    view: "grid",
    recommendation: "",
    category: "",
    mechanic: "",
    section: "owned"
  },
  preferences: {
    language: "es",
    view: "grid",
    activePage: "home",
    theme: "auto"
  },
  nameOverrides: {},
  data: null,
  libraryRatingRange: null,
  filteredGames: [],
  randomSelection: [],
  randomHistory: [],
  randomRevealState: "idle",
  randomSelectionContext: null,
  randomLastAttemptContext: null,
  currentRandomEntryIds: [],
  randomDrawCount: 1,
  randomWizardStep: 0,
  randomVetoedIds: [],
  randomRevealTimer: null,
  activeDetailGameId: null,
  historyScope: "all",
  historySelectedYear: null,
  historySelectedMonth: null,
  historyChartMode: "bar"
};

const elements = {};
const CONTROL_CONTAINER_MAP = {
  players: "playersFilter",
  duration: "timeFilter",
  weight: "weightFilter",
  physicalLanguage: "physicalLanguageFilter",
  bestPlayers: "bestPlayersFilter",
  age: "ageFilter",
  sort: "sortFilter",
  sortDirection: "sortDirectionFilter",
  view: "viewFilter",
  recommendation: "recommendationChips"
};

document.addEventListener("DOMContentLoaded", init);

async function init() {
  cacheElements();
  loadPreferences();
  applyThemePreference();
  bindEvents();
  applyTranslations();
  await loadData();
  ensureValidActivePage();
  const routeApplied = syncStateFromCurrentRoute();
  syncSectionWithPage();
  render();
  if (!routeApplied || getCurrentSerializedRoute() !== serializeRoute(buildRouteFromState())) {
    writeRouteFromState({ replace: true });
  }
}

function cacheElements() {
  elements.topbarShell = document.querySelector(".topbar-shell");
  elements.randomMenuToggle = document.querySelector("#random-menu-toggle");
  elements.pageNav = document.querySelector("#page-nav");
  elements.homeShortcutsList = document.querySelector("#home-shortcuts-list");
  elements.homeRules = document.querySelector("#home-rules");
  elements.homeRulesList = document.querySelector("#home-rules-list");
  elements.homeStats = document.querySelector("#home-stats");
  elements.homeHistoryLink = document.querySelector("#home-history-link");
  elements.homeRecentList = document.querySelector("#home-recent-list");
  elements.homeRecentEmpty = document.querySelector("#home-recent-empty");
  elements.searchInput = document.querySelector("#search-input");
  elements.playersFilter = document.querySelector("#players-filter");
  elements.timeFilter = document.querySelector("#time-filter");
  elements.weightFilter = document.querySelector("#weight-filter");
  elements.languageFilter = document.querySelector("#language-filter");
  elements.physicalLanguageFilter = document.querySelector("#physical-language-filter");
  elements.bestPlayersFilter = document.querySelector("#best-players-filter");
  elements.ageFilter = document.querySelector("#age-filter");
  elements.sortFilter = document.querySelector("#sort-filter");
  elements.sortDirectionFilter = document.querySelector("#sort-direction-filter");
  elements.viewFilter = document.querySelector("#view-filter");
  elements.resultsCount = document.querySelector("#results-count");
  elements.gamesGrid = document.querySelector("#games-grid");
  elements.emptyState = document.querySelector("#empty-state");
  elements.emptyStateActions = document.querySelector("#empty-state-actions");
  elements.activeFilters = document.querySelector("#active-filters");
  elements.recommendationChips = document.querySelector("#recommendation-chips");
  elements.detailsDialog = document.querySelector("#details-dialog");
  elements.detailsContent = document.querySelector("#details-content");
  elements.randomPageSummary = document.querySelector("#random-page-summary");
  elements.randomPageContent = document.querySelector("#random-page-content");
  elements.randomPageHistory = document.querySelector("#random-page-history");
  elements.randomHistoryCard = document.querySelector("#random-history-card");
  elements.randomHistoryCount = document.querySelector("#random-history-count");
  elements.randomScopeCard = document.querySelector("#random-scope-card");
  elements.randomMobileSource = document.querySelector("#random-mobile-source");
  elements.randomBrowseAction = document.querySelector("#random-browse-action");
  elements.randomEditFilters = document.querySelector("#random-edit-filters");
  elements.historyPageContent = document.querySelector("#history-page-content");
  elements.filtersPanel = document.querySelector("#filters-panel");
  elements.filtersDialog = document.querySelector("#filters-dialog");
  elements.openFilters = document.querySelector("#open-filters");
  elements.closeFilters = document.querySelector("#close-filters");
  elements.showFilterResults = document.querySelector("#show-filter-results");
  elements.filterResultsStatus = document.querySelector("#filter-results-status");
  elements.cardTemplate = document.querySelector("#game-card-template");
  elements.themeSegmentHeader = document.querySelector("#theme-segment-header");
  elements.themeSegmentSettings = document.querySelector("#theme-segment-settings");
  elements.languageSegment = document.querySelector("#language-segment");
  elements.homePanel = document.querySelector("#home-panel");
  elements.workspacePanel = document.querySelector("#workspace-panel");
  elements.randomPanel = document.querySelector("#random-panel");
  elements.historyPanel = document.querySelector("#history-panel");
  elements.settingsPanel = document.querySelector("#settings-panel");
}

function loadPreferences() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    state.preferences = { ...state.preferences, ...saved };
  } catch (error) {
    console.warn("Preferences could not be parsed.", error);
  }

  state.language = state.preferences.language || "es";
  state.filters.view = state.preferences.view || "grid";
  state.activePage = state.preferences.activePage || "home";
  state.preferences.theme = THEME_KEYS.includes(state.preferences.theme) ? state.preferences.theme : "dark";
  state.lastWorkspacePage = state.activePage === "archive" ? "archive" : "browse";

  try {
    state.nameOverrides = JSON.parse(localStorage.getItem(NAME_OVERRIDES_KEY) || "{}");
  } catch (error) {
    state.nameOverrides = {};
  }
}

function savePreferences() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.preferences));
}

function lockBodyScroll() {
  if (document.body.classList.contains("modal-open")) return;
  bodyScrollLockY = window.scrollY || window.pageYOffset || 0;
  document.body.style.top = `-${bodyScrollLockY}px`;
  document.body.classList.add("modal-open");
}

function unlockBodyScroll() {
  if (!document.body.classList.contains("modal-open")) return;
  document.body.classList.remove("modal-open");
  document.body.style.top = "";
  window.scrollTo({ top: bodyScrollLockY, behavior: "instant" });
}

function animateDetailsDialogIn() {
  if (!elements.detailsDialog) return;
  elements.detailsDialog.classList.remove("is-visible");
  elements.detailsDialog.classList.add("is-entering");
  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(() => {
      elements.detailsDialog.classList.add("is-visible");
      elements.detailsDialog.classList.remove("is-entering");
    });
  });
}

function ensureDetailsDialogOpen() {
  if (!elements.detailsDialog) return false;
  if (elements.detailsDialog.open) return true;

  let opened = false;
  try {
    elements.detailsDialog.showModal();
    opened = true;
  } catch (error) {
    try {
      elements.detailsDialog.show();
      opened = true;
    } catch (fallbackError) {
      elements.detailsDialog.setAttribute("open", "open");
      opened = true;
    }
  }

  if (!elements.detailsDialog.open && opened) {
    elements.detailsDialog.setAttribute("open", "open");
  }

  return elements.detailsDialog.open;
}

function bindEvents() {
  elements.searchInput.addEventListener("input", (event) => setFilter("search", event.target.value));
  elements.filtersPanel.addEventListener("click", handleFilterControlClick);
  elements.filtersPanel.addEventListener("change", handleFilterControlChange);
  bindCustomPlayerCount(elements.playersFilter);
  bindCustomPlayerCount(elements.randomPageContent);
  elements.viewFilter.addEventListener("click", handleFilterControlClick);
  elements.sortFilter?.addEventListener("change", handleFilterControlChange);
  elements.sortDirectionFilter?.addEventListener("click", handleFilterControlClick);
  elements.activeFilters.addEventListener("click", (event) => {
    const resetButton = event.target.closest("[data-reset-filters]");
    if (resetButton && !resetButton.disabled) resetFilters();
    const removeButton = event.target.closest("[data-remove-filter]");
    if (removeButton) removeActiveFilter(removeButton.dataset.removeFilter, removeButton.dataset.removeFilterValue || "");
  });
  elements.emptyState.addEventListener("click", handleFilterRecoveryClick);
  elements.randomPageContent.addEventListener("click", handleFilterRecoveryClick);
  document.querySelector("#details-close").addEventListener("click", () => closeDetails());
  elements.detailsDialog?.addEventListener("close", () => {
    elements.detailsDialog.classList.remove("is-visible", "is-entering");
    elements.detailsContent.dataset.gameId = "";
    unlockBodyScroll();
    if (state.activeDetailGameId) {
      state.activeDetailGameId = null;
      writeRouteFromState();
    }
  });
  elements.openFilters.addEventListener("click", openFiltersDialog);
  elements.closeFilters.addEventListener("click", closeFiltersDialog);
  elements.showFilterResults.addEventListener("click", closeFiltersDialog);
  elements.filtersDialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    closeFiltersDialog();
  });
  elements.filtersDialog.addEventListener("keydown", keepFilterFocusInside);
  elements.randomMenuToggle.addEventListener("click", () => {
    setRandomMenuOpen(elements.randomMenuToggle.getAttribute("aria-expanded") === "false");
  });
  elements.topbarShell.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && mobileLayout.matches && elements.randomMenuToggle.getAttribute("aria-expanded") === "true") {
      setRandomMenuOpen(false);
      elements.randomMenuToggle.focus();
    }
  });
  elements.randomScopeCard.open = !mobileLayout.matches;
  mobileLayout.addEventListener("change", () => {
    closeFiltersDialog();
    setRandomMenuOpen(false);
    elements.randomScopeCard.open = !mobileLayout.matches;
  });
  document.querySelector("#home-browse-action").addEventListener("click", () => setActivePage("browse"));
  document.querySelector("#home-random-action").addEventListener("click", () => setActivePage("random"));
  elements.homePanel.addEventListener("click", handleHomeRouteLink);
  document.querySelector("#toolbar-random").addEventListener("click", () => setActivePage("random"));
  elements.randomBrowseAction.addEventListener("click", () => setActivePage(state.lastWorkspacePage));
  elements.randomEditFilters.addEventListener("click", () => editRandomWizardStep(0));
  window.addEventListener("hashchange", handleHashChange);
  window.addEventListener("resize", () => {
    syncStickyOffsets();
    renderFilterControls();
    scheduleMasonryLayout();
  });
}

function handleHomeRouteLink(event) {
  const link = event.target.closest('a[href^="#/"]');
  if (!link || event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

  event.preventDefault();
  const route = applyRouteToState(parseHashRoute(link.hash), { updatePreferences: true });
  writeRouteFromState();
  render();

  const heading = route.page === "browse" ? elements.resultsCount : document.querySelector("#history-title");
  heading.focus({ preventScroll: true });
  if (mobileLayout.matches) {
    heading.scrollIntoView({ block: "center", behavior: "instant" });
  } else {
    window.scrollTo({ top: 0, behavior: "instant" });
  }
}

function openFiltersDialog() {
  if (!mobileLayout.matches || elements.filtersDialog.open) return;
  elements.filtersDialog.append(elements.filtersPanel);
  lockBodyScroll();
  elements.openFilters.setAttribute("aria-expanded", "true");
  elements.filtersDialog.showModal();
  elements.filtersPanel.querySelector(".filters__options").scrollTop = 0;
  elements.closeFilters.focus({ preventScroll: true });
}

function closeFiltersDialog() {
  if (!elements.filtersDialog.open) return;
  elements.filtersDialog.close();
  elements.workspacePanel.querySelector(".layout").prepend(elements.filtersPanel);
  elements.openFilters.setAttribute("aria-expanded", "false");
  elements.filterResultsStatus.textContent = "";
  unlockBodyScroll();
  elements.openFilters.focus({ preventScroll: true });
}

function keepFilterFocusInside(event) {
  if (event.key === "Escape" && event.target === elements.searchInput) {
    // Search inputs can consume Escape to clear their value.
    event.preventDefault();
    closeFiltersDialog();
    return;
  }
  if (event.key !== "Tab") return;
  const focusable = [...elements.filtersDialog.querySelectorAll("button:not(:disabled), input:not(:disabled), select:not(:disabled), summary")]
    .filter((control) => control.getClientRects().length && !control.matches("details:not([open]) form *"));
  const first = focusable[0];
  const last = focusable.at(-1);
  if (event.shiftKey ? document.activeElement === first : document.activeElement === last) {
    event.preventDefault();
    (event.shiftKey ? last : first).focus();
  }
}

function setRandomMenuOpen(open) {
  elements.randomMenuToggle.setAttribute("aria-expanded", String(open));
  syncStickyOffsets();
}

function ensureValidActivePage() {
  if (!PAGE_KEYS.includes(state.activePage)) {
    state.activePage = "home";
  }
}

function getDefaultFilters(section = "owned") {
  return {
    search: "",
    players: "",
    duration: [],
    weight: [],
    languageKey: "",
    physicalLanguage: "",
    bestPlayers: "",
    age: "",
    sort: "name",
    sortDirection: "asc",
    view: state.preferences.view || "grid",
    recommendation: "",
    category: "",
    mechanic: "",
    section
  };
}

function getDefaultRoute() {
  const fallbackPage = PAGE_KEYS.includes(state.activePage) ? state.activePage : "home";
  return {
    page: fallbackPage,
    params: new URLSearchParams()
  };
}

function parseHashRoute(hash = window.location.hash) {
  const text = String(hash || "").trim();
  if (!text) return null;
  const raw = text.startsWith("#") ? text.slice(1) : text;
  const [pathname = "", query = ""] = raw.split("?");
  const page = pathname.replace(/^\/+/, "").trim() || "home";
  return {
    page,
    params: new URLSearchParams(query)
  };
}

function getCurrentSerializedRoute() {
  const hash = String(window.location.hash || "").trim();
  if (!hash) return "";
  return hash.startsWith("#") ? hash : `#${hash}`;
}

function getRouteAllowedValues(key) {
  if (key === "category" || key === "mechanic") {
    const field = key === "category" ? "categories" : "mechanics";
    return [...new Set((state.data?.games || []).flatMap((game) => game[field] || []))];
  }
  const definition = getFilterControlDefinitions()[key];
  return definition?.options?.map(([value]) => value).filter(Boolean) || [];
}

function sanitizeRouteFilterValue(key, value) {
  const text = String(value || "").trim();
  if (!text) return "";
  if (key === "search") return text.toLowerCase();
  if (key === "players") return normalizePlayerCount(text);
  const allowedValues = getRouteAllowedValues(key);
  return allowedValues.includes(text) ? text : "";
}

function normalizePlayerCount(value) {
  const text = value.trim();
  return /^\d+$/.test(text) ? text.replace(/^0+/, "") : "";
}

function sanitizeRouteFilterList(key, value) {
  const allowedValues = getRouteAllowedValues(key);
  if (!allowedValues.length) return [];
  const requested = new Set(
    String(value || "")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean)
  );
  return allowedValues.filter((item) => requested.has(item));
}

function getValidRouteGameId(value) {
  const normalizedId = Number(value);
  if (!Number.isFinite(normalizedId)) return null;
  const game = getGameById(normalizedId);
  return game ? game.id : null;
}

function readHistoryRouteParams(params) {
  const scope = ["owned", "archive", "all"].includes(params.get(ROUTE_HISTORY_PARAM_MAP.scope))
    ? params.get(ROUTE_HISTORY_PARAM_MAP.scope)
    : "all";
  const mode = ["bar", "line"].includes(params.get(ROUTE_HISTORY_PARAM_MAP.mode))
    ? params.get(ROUTE_HISTORY_PARAM_MAP.mode)
    : "bar";
  const availableYears = new Set(getAcquisitionHistory(scope).years.map((entry) => entry.year));
  const parsedYear = Number(params.get(ROUTE_HISTORY_PARAM_MAP.year));
  const year = Number.isFinite(parsedYear) && availableYears.has(parsedYear) ? parsedYear : null;
  const parsedMonth = Number(params.get(ROUTE_HISTORY_PARAM_MAP.month));
  const month = year && Number.isFinite(parsedMonth) && parsedMonth >= 1 && parsedMonth <= 12 ? parsedMonth : null;

  return {
    scope,
    mode,
    year,
    month
  };
}

function readBrowseRouteParams(params, page) {
  const nextFilters = getDefaultFilters(page === "archive" ? "archive" : "owned");
  nextFilters.search = sanitizeRouteFilterValue("search", params.get(ROUTE_FILTER_PARAM_MAP.search));
  nextFilters.players = sanitizeRouteFilterValue("players", params.get(ROUTE_FILTER_PARAM_MAP.players));
  nextFilters.duration = sanitizeRouteFilterList("duration", params.get(ROUTE_FILTER_PARAM_MAP.duration));
  nextFilters.weight = sanitizeRouteFilterList("weight", params.get(ROUTE_FILTER_PARAM_MAP.weight));
  nextFilters.physicalLanguage = sanitizeRouteFilterValue("physicalLanguage", params.get(ROUTE_FILTER_PARAM_MAP.physicalLanguage));
  nextFilters.bestPlayers = sanitizeRouteFilterValue("bestPlayers", params.get(ROUTE_FILTER_PARAM_MAP.bestPlayers));
  nextFilters.age = sanitizeRouteFilterValue("age", params.get(ROUTE_FILTER_PARAM_MAP.age));
  nextFilters.sort = sanitizeRouteFilterValue("sort", params.get(ROUTE_FILTER_PARAM_MAP.sort)) || "name";
  nextFilters.sortDirection = sanitizeRouteFilterValue("sortDirection", params.get(ROUTE_FILTER_PARAM_MAP.sortDirection)) || "asc";
  nextFilters.view = sanitizeRouteFilterValue("view", params.get(ROUTE_FILTER_PARAM_MAP.view)) || (state.preferences.view || "grid");
  nextFilters.recommendation = sanitizeRouteFilterValue("recommendation", params.get(ROUTE_FILTER_PARAM_MAP.recommendation));
  nextFilters.category = sanitizeRouteFilterValue("category", params.get(ROUTE_FILTER_PARAM_MAP.category));
  nextFilters.mechanic = sanitizeRouteFilterValue("mechanic", params.get(ROUTE_FILTER_PARAM_MAP.mechanic));
  return nextFilters;
}

function getValidRandomScope(value) {
  return value === "archive" ? "archive" : "browse";
}

function getRandomRouteDrawCount(value) {
  const normalized = Number(value);
  if (!Number.isFinite(normalized)) return 1;
  return Math.min(Math.max(1, normalized), RANDOM_HISTORY_LIMIT);
}

function getRandomRouteStep(value) {
  const step = Number(value);
  return Number.isInteger(step) && step >= 0 && step <= 4 ? step : 0;
}

function readRandomRouteParams(params) {
  const scope = getValidRandomScope(params.get(ROUTE_RANDOM_PARAM_MAP.scope));
  const scopedFilters = readBrowseRouteParams(params, scope);
  const filtersSnapshot = ROUTE_RANDOM_FILTER_KEYS.reduce((snapshot, key) => {
    const value = scopedFilters[key];
    snapshot[key] = Array.isArray(value) ? [...value] : value;
    return snapshot;
  }, {});

  return {
    scope,
    drawCount: getRandomRouteDrawCount(params.get(ROUTE_RANDOM_PARAM_MAP.draw)),
    step: getRandomRouteStep(params.get(ROUTE_RANDOM_PARAM_MAP.step)),
    filtersSnapshot
  };
}

function normalizeRoute(route) {
  const baseRoute = route || getDefaultRoute();
  const page = PAGE_KEYS.includes(baseRoute.page) ? baseRoute.page : "home";
  const params = new URLSearchParams();

  if (page === "browse" || page === "archive") {
    const normalizedFilters = readBrowseRouteParams(baseRoute.params || new URLSearchParams(), page);
    Object.entries(ROUTE_FILTER_PARAM_MAP).forEach(([key, paramKey]) => {
      const value = normalizedFilters[key];
      if (Array.isArray(value)) {
        if (value.length) params.set(paramKey, value.join(","));
        return;
      }
      if (typeof value === "string" && value) {
        params.set(paramKey, value);
      }
    });
  }

  if (page === "history") {
    const historyRoute = readHistoryRouteParams(baseRoute.params || new URLSearchParams());
    if (historyRoute.scope !== "all") {
      params.set(ROUTE_HISTORY_PARAM_MAP.scope, historyRoute.scope);
    }
    if (historyRoute.mode !== "bar") {
      params.set(ROUTE_HISTORY_PARAM_MAP.mode, historyRoute.mode);
    }
    if (historyRoute.year) {
      params.set(ROUTE_HISTORY_PARAM_MAP.year, String(historyRoute.year));
    }
    if (historyRoute.month) {
      params.set(ROUTE_HISTORY_PARAM_MAP.month, String(historyRoute.month));
    }
  }

  if (page === "random") {
    const randomRoute = readRandomRouteParams(baseRoute.params || new URLSearchParams());
    if (randomRoute.scope !== "browse") {
      params.set(ROUTE_RANDOM_PARAM_MAP.scope, randomRoute.scope);
    }
    ROUTE_RANDOM_FILTER_KEYS.forEach((key) => {
      const value = randomRoute.filtersSnapshot[key];
      const paramKey = ROUTE_FILTER_PARAM_MAP[key];
      if (!paramKey) return;
      if (Array.isArray(value)) {
        if (value.length) params.set(paramKey, value.join(","));
        return;
      }
      if (typeof value === "string" && value) {
        params.set(paramKey, value);
      }
    });
    if (randomRoute.drawCount > 1) {
      params.set(ROUTE_RANDOM_PARAM_MAP.draw, String(randomRoute.drawCount));
    }
    if (randomRoute.step > 0) {
      params.set(ROUTE_RANDOM_PARAM_MAP.step, String(randomRoute.step));
    }
  }

  const detailGameId = getValidRouteGameId(baseRoute.params?.get(ROUTE_DETAIL_PARAM));
  if (detailGameId) {
    params.set(ROUTE_DETAIL_PARAM, String(detailGameId));
  }

  return { page, params };
}

function serializeRoute(route) {
  const normalizedRoute = normalizeRoute(route);
  const query = normalizedRoute.params.toString();
  return `#/${normalizedRoute.page}${query ? `?${query}` : ""}`;
}

function buildRouteFromState() {
  const params = new URLSearchParams();

  if (state.activePage === "browse" || state.activePage === "archive") {
    Object.entries(ROUTE_FILTER_PARAM_MAP).forEach(([key, paramKey]) => {
      const value = state.filters[key];
      if (Array.isArray(value)) {
        if (value.length) params.set(paramKey, value.join(","));
        return;
      }
      if (typeof value === "string" && value) {
        params.set(paramKey, value);
      }
    });
  }

  if (state.activePage === "history") {
    if (state.historyScope !== "all") {
      params.set(ROUTE_HISTORY_PARAM_MAP.scope, state.historyScope);
    }
    if (state.historyChartMode !== "bar") {
      params.set(ROUTE_HISTORY_PARAM_MAP.mode, state.historyChartMode);
    }
    if (Number.isFinite(state.historySelectedYear)) {
      params.set(ROUTE_HISTORY_PARAM_MAP.year, String(state.historySelectedYear));
    }
    if (Number.isFinite(state.historySelectedMonth) && Number.isFinite(state.historySelectedYear)) {
      params.set(ROUTE_HISTORY_PARAM_MAP.month, String(state.historySelectedMonth));
    }
  }

  if (state.activePage === "random") {
    const currentContext = buildRandomContext();
    if (currentContext.scope !== "browse") {
      params.set(ROUTE_RANDOM_PARAM_MAP.scope, currentContext.scope);
    }
    ROUTE_RANDOM_FILTER_KEYS.forEach((key) => {
      const value = currentContext.filtersSnapshot[key];
      const paramKey = ROUTE_FILTER_PARAM_MAP[key];
      if (!paramKey) return;
      if (Array.isArray(value)) {
        if (value.length) params.set(paramKey, value.join(","));
        return;
      }
      if (typeof value === "string" && value) {
        params.set(paramKey, value);
      }
    });
    if (state.randomDrawCount > 1) {
      params.set(ROUTE_RANDOM_PARAM_MAP.draw, String(state.randomDrawCount));
    }
    if (state.randomWizardStep > 0) {
      params.set(ROUTE_RANDOM_PARAM_MAP.step, String(state.randomWizardStep));
    }
  }

  const detailGameId = getValidRouteGameId(state.activeDetailGameId);
  if (detailGameId) {
    params.set(ROUTE_DETAIL_PARAM, String(detailGameId));
  }

  return {
    page: PAGE_KEYS.includes(state.activePage) ? state.activePage : "home",
    params
  };
}

function applyRouteToState(route, options = {}) {
  const { updatePreferences = false } = options;
  const normalizedRoute = normalizeRoute(route);
  const nextPage = normalizedRoute.page;
  if (nextPage !== state.activePage || normalizedRoute.params.has(ROUTE_DETAIL_PARAM)) closeFiltersDialog();
  if (nextPage !== state.activePage) setRandomMenuOpen(false);

  state.activePage = nextPage;
  if (nextPage === "browse" || nextPage === "archive") {
    state.lastWorkspacePage = nextPage;
    state.filters = readBrowseRouteParams(normalizedRoute.params, nextPage);
  } else {
    state.filters.section = state.lastWorkspacePage === "archive" ? "archive" : "owned";
  }
  if (nextPage === "history") {
    const historyRoute = readHistoryRouteParams(normalizedRoute.params);
    state.historyScope = historyRoute.scope;
    state.historyChartMode = historyRoute.mode;
    state.historySelectedYear = historyRoute.year;
    state.historySelectedMonth = historyRoute.month;
  }
  if (nextPage === "random") {
    const randomRoute = readRandomRouteParams(normalizedRoute.params);
    state.lastWorkspacePage = randomRoute.scope;
    const scopedDefaults = getDefaultFilters(randomRoute.scope === "archive" ? "archive" : "owned");
    state.filters = {
      ...scopedDefaults,
      ...randomRoute.filtersSnapshot,
      section: randomRoute.scope === "archive" ? "archive" : "owned"
    };
    state.randomDrawCount = randomRoute.drawCount;
    state.randomWizardStep = randomRoute.step;
    if (randomRoute.step < 4 && state.randomSelection.length) clearCurrentRandomSelection();
  }
  state.activeDetailGameId = getValidRouteGameId(normalizedRoute.params.get(ROUTE_DETAIL_PARAM));

  if (updatePreferences) {
    state.preferences.activePage = nextPage;
    savePreferences();
  }

  syncSectionWithPage();
  syncControls();
  return normalizedRoute;
}

function syncStateFromCurrentRoute() {
  const route = parseHashRoute();
  if (!route) return false;
  const normalizedRoute = applyRouteToState(route);
  const serializedRoute = serializeRoute(normalizedRoute);
  if (serializedRoute !== getCurrentSerializedRoute()) {
    const url = new URL(window.location.href);
    url.hash = serializedRoute;
    history.replaceState(null, "", url);
  }
  return true;
}

function writeRouteFromState(options = {}) {
  const { replace = false } = options;
  const serializedRoute = serializeRoute(buildRouteFromState());
  if (serializedRoute === getCurrentSerializedRoute()) return;
  if (replace) {
    const url = new URL(window.location.href);
    url.hash = serializedRoute;
    history.replaceState(null, "", url);
    lastSerializedRoute = "";
    return;
  }
  lastSerializedRoute = serializedRoute;
  window.location.hash = serializedRoute.slice(1);
}

function handleHashChange() {
  const serializedRoute = getCurrentSerializedRoute();
  if (serializedRoute === lastSerializedRoute) {
    lastSerializedRoute = "";
    return;
  }
  const previousPage = state.activePage;
  const previousStep = state.randomWizardStep;
  if (!syncStateFromCurrentRoute()) return;
  render();
  if (state.activePage === "random" && !state.activeDetailGameId
    && (previousPage !== "random" || previousStep !== state.randomWizardStep)) {
    focusRandomStage();
  }
}

function getShareableDetailUrl(gameId = state.activeDetailGameId) {
  const normalizedGameId = getValidRouteGameId(gameId);
  const route = buildRouteFromState();
  if (normalizedGameId) {
    route.params.set(ROUTE_DETAIL_PARAM, String(normalizedGameId));
  }
  const url = new URL(window.location.href);
  url.hash = serializeRoute(route);
  return url.toString();
}

function canUseNativeShare(url) {
  if (typeof navigator.share !== "function") return false;
  const protocol = String(window.location.protocol || "").toLowerCase();
  if (protocol !== "https:" && protocol !== "http:") return false;

  const payload = { url };
  if (typeof navigator.canShare === "function") {
    try {
      return navigator.canShare(payload);
    } catch (error) {
      return false;
    }
  }
  return true;
}

function resetDetailShareButtonLabel(button, label) {
  if (!button) return;
  button.dataset.feedbackState = "idle";
  button.innerHTML = iconMarkup("share", "inline-icon-label__icon");
  button.setAttribute("aria-label", label);
  button.setAttribute("title", label);
}

function setDetailShareButtonFeedback(button, label, state = "success") {
  if (!button) return;
  window.clearTimeout(detailShareFeedbackTimer);
  button.dataset.feedbackState = state;
  button.innerHTML = iconMarkup(state === "success" ? "check" : "share", "inline-icon-label__icon");
  button.setAttribute("aria-label", label);
  button.setAttribute("title", label);
  detailShareFeedbackTimer = window.setTimeout(() => {
    detailShareFeedbackTimer = null;
    const defaultLabel = button.dataset.defaultLabel || translations[state.language].shareGame;
    resetDetailShareButtonLabel(button, defaultLabel);
  }, 1800);
}

async function shareDetailGame(game, button) {
  const copy = translations[state.language];
  const url = getShareableDetailUrl(game?.id);
  const defaultButton = button || elements.detailsContent?.querySelector("[data-detail-share]");
  try {
    if (canUseNativeShare(url)) {
      await navigator.share({
        title: getDisplayName(game),
        text: getDisplayName(game),
        url
      });
      setDetailShareButtonFeedback(defaultButton, copy.shareGameShared, "success");
      return;
    }
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(url);
      setDetailShareButtonFeedback(defaultButton, copy.shareGameCopied, "success");
      return;
    }
    throw new Error("Share unavailable");
  } catch (error) {
    if (error?.name === "AbortError") return;
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(url);
        setDetailShareButtonFeedback(defaultButton, copy.shareGameCopied, "success");
        return;
      } catch (clipboardError) {
        // Ignore and surface generic feedback below.
      }
    }
    setDetailShareButtonFeedback(defaultButton, copy.shareGameError, "error");
  }
}

function setFilter(key, value, options = {}) {
  const {
    syncRoute = true,
    replace = ROUTE_FILTER_DEFAULT_REPLACE_KEYS.has(key),
    renderNow = true
  } = options;
  state.filters[key] = value;
  if (key === "view") {
    state.preferences.view = value;
    savePreferences();
  }
  if (state.randomRevealState !== "revealing" && isRandomResultOutOfSync()) {
    clearCurrentRandomSelection();
  }
  if (renderNow) render();
  if (syncRoute) writeRouteFromState({ replace });
}

function setLanguage(language) {
  state.language = language;
  state.preferences.language = language;
  savePreferences();
  applyTranslations();
  render();
}

function setTheme(theme) {
  if (!THEME_KEYS.includes(theme)) return;
  state.preferences.theme = theme;
  savePreferences();
  applyThemePreference();
  syncScoreBadges();
  renderThemeSegments();
}

function getEffectiveTheme() {
  return state.preferences.theme === "light" ? "light" : "dark";
}

function applyThemePreference() {
  const effectiveTheme = getEffectiveTheme();
  document.body.dataset.theme = effectiveTheme;
  document.body.dataset.themePreference = effectiveTheme;
  document.documentElement.style.colorScheme = effectiveTheme;
}

function setActivePage(page, options = {}) {
  const {
    syncRoute = true,
    replace = false,
    renderNow = true,
    updatePreferences = true
  } = options;
  if (!PAGE_KEYS.includes(page)) return;
  const enteringRandom = page === "random" && state.activePage !== "random";
  closeFiltersDialog();
  setRandomMenuOpen(false);
  state.activePage = page;
  if (page === "browse" || page === "archive") {
    state.lastWorkspacePage = page;
    state.filters.section = page === "archive" ? "archive" : "owned";
  }
  if (updatePreferences) {
    state.preferences.activePage = page;
    savePreferences();
  }
  if (renderNow) render();
  if (renderNow && enteringRandom) focusRandomStage();
  if (renderNow && !enteringRandom && page === "random" && mobileLayout.matches) elements.randomMenuToggle.focus();
  if (syncRoute) writeRouteFromState({ replace });
}

function syncSectionWithPage() {
  if (state.activePage === "archive") {
    state.filters.section = "archive";
    state.lastWorkspacePage = "archive";
    return;
  }
  if (state.activePage === "browse") {
    state.filters.section = "owned";
    state.lastWorkspacePage = "browse";
    return;
  }
  state.filters.section = state.lastWorkspacePage === "archive" ? "archive" : "owned";
}

function resetFilters(options = {}) {
  const {
    syncRoute = true,
    replace = false,
    renderNow = true
  } = options;
  state.filters = getDefaultFilters(getEffectiveSection());
  syncControls();
  if (renderNow) render();
  if (syncRoute) writeRouteFromState({ replace });
}

function removeActiveFilter(key, value) {
  if (["duration", "weight"].includes(key)) {
    const currentValues = Array.isArray(state.filters[key]) ? state.filters[key] : [];
    setFilter(key, currentValues.filter((item) => item !== value));
    return;
  }
  setFilter(key, "");
}

function getFilterRecoverySuggestions(countGames) {
  const labels = translations[state.language].filterRecoveryLabels;
  const suggestions = [];
  for (const [key, label] of Object.entries(labels)) {
    const value = state.filters[key];
    if (!value?.length) continue;
    const clearedValue = Array.isArray(value) ? [] : "";
    const count = countGames(getMatchingGames({ ...state.filters, [key]: clearedValue }));
    if (count > 0) suggestions.push({ key, label, count });
  }
  return suggestions.sort((left, right) =>
    Number(left.key === "duration") - Number(right.key === "duration") || right.count - left.count
  ).slice(0, 2);
}

function renderFilterRecovery(countGames) {
  const copy = translations[state.language];
  const suggestions = getFilterRecoverySuggestions(countGames);
  if (!suggestions.length) {
    return `
      <p>${escapeHtml(copy.filterRecoveryBody)}</p>
      <div class="filter-recovery__actions">
        <button class="button button--ghost" type="button" data-edit-empty-filters>${escapeHtml(copy.filterRecoveryEdit)}</button>
      </div>
    `;
  }
  return `<div class="filter-recovery__actions">${suggestions.map(({ key, label, count }) => {
    const options = formatTemplate(count === 1 ? copy.wizardDrawCountSingle : copy.wizardDrawCount, { count });
    return `<button class="button button--ghost" type="button" data-relax-filter="${key}">${escapeHtml(`${label} · ${options}`)}</button>`;
  }).join("")}</div>`;
}

function handleFilterRecoveryClick(event) {
  const inRandom = state.activePage === "random";
  const suggestion = event.target.closest("[data-relax-filter]");
  if (suggestion) {
    const key = suggestion.dataset.relaxFilter;
    setFilter(key, Array.isArray(state.filters[key]) ? [] : "", { replace: false });
    if (inRandom) focusRandomStage();
    else elements.resultsCount.focus();
    return;
  }
  if (event.target.closest("[data-edit-empty-filters]")) {
    if (inRandom) setActivePage(state.lastWorkspacePage);
    if (mobileLayout.matches) openFiltersDialog();
    else elements.searchInput.focus();
  }
}

function applyTranslations() {
  const copy = translations[state.language];
  document.documentElement.lang = state.language;
  document.title = copy.brandTitle;
  document.querySelectorAll("[data-i18n]").forEach((node) => {
    const key = node.dataset.i18n;
    node.textContent = copy[key] || key;
  });
  elements.searchInput.placeholder = copy.searchPlaceholder || copy.searchLabel;
  elements.themeSegmentHeader?.setAttribute("aria-label", copy.themeLabel);
  elements.themeSegmentSettings?.setAttribute("aria-label", copy.themeLabel);
  elements.languageSegment?.setAttribute("aria-label", copy.languageLabel);
  elements.viewFilter?.setAttribute("aria-label", copy.viewLabel);
  renderPageNav();
  renderThemeSegments();
  renderLanguageSegment();
  renderFilterControls();
  renderStaticIconLabels();
}

function renderPageNav() {
  const copy = translations[state.language];
  const items = [
    ["home", copy.navHome, "home"],
    ["browse", copy.navBrowse, "browse"],
    ["archive", copy.navArchive, "archive"],
    ["random", copy.navRandom, "random"],
    ["history", copy.navHistory, "history"],
    ["settings", copy.navSettings, "settings"]
  ];
  elements.pageNav.innerHTML = items
    .map(
      ([value, label, icon]) =>
        `<button class="segment-button ${state.activePage === value ? "is-active" : ""}" data-page="${value}" type="button">${renderIconLabel(label, icon)}</button>`
    )
    .join("");
  elements.pageNav.querySelectorAll("[data-page]").forEach((button) => {
    button.addEventListener("click", () => setActivePage(button.dataset.page));
  });
}

function renderLanguageSegment() {
  const copy = translations[state.language];
  const options = [
    ["es", copy.languageSpanish],
    ["en", copy.languageEnglish]
  ];
  const activeIndex = Math.max(0, options.findIndex(([value]) => value === state.language));
  if (!elements.languageSegment.querySelector(".language-toggle__track")) {
    elements.languageSegment.innerHTML = `
      <div class="language-toggle__track" data-language-active="${escapeAttribute(String(activeIndex))}">
        <span class="language-toggle__thumb" aria-hidden="true"></span>
        ${options
          .map(([value, label]) => {
            const isActive = state.language === value;
            return `
              <button
                class="language-toggle__button ${isActive ? "is-active" : ""}"
                data-language="${escapeAttribute(value)}"
                type="button"
                aria-pressed="${isActive ? "true" : "false"}"
                aria-label="${escapeAttribute(label)}"
                title="${escapeAttribute(label)}"
              >
                ${escapeHtml(label)}
              </button>
            `;
          })
          .join("")}
      </div>
    `;
    elements.languageSegment.querySelectorAll("[data-language]").forEach((button) => {
      button.addEventListener("click", () => setLanguage(button.dataset.language));
    });
  }
  const track = elements.languageSegment.querySelector(".language-toggle__track");
  if (track) {
    track.dataset.languageActive = String(activeIndex);
  }
  elements.languageSegment.querySelectorAll("[data-language]").forEach((button) => {
    const value = button.dataset.language;
    const label = options.find(([option]) => option === value)?.[1] || value;
    const isActive = state.language === value;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", isActive ? "true" : "false");
    button.setAttribute("aria-label", label);
    button.setAttribute("title", label);
  });
}

function renderThemeSegments() {
  const copy = translations[state.language];
  const options = [
    ["light", copy.themeLight],
    ["dark", copy.themeDark]
  ];
  [elements.themeSegmentHeader, elements.themeSegmentSettings].forEach((container) => {
    if (!container) return;
    const activeIndex = Math.max(0, options.findIndex(([value]) => value === state.preferences.theme));
    if (!container.querySelector(".theme-toggle__track")) {
      container.innerHTML = `
        <div class="theme-toggle__track" data-theme-active="${escapeAttribute(String(activeIndex))}">
          <span class="theme-toggle__thumb" aria-hidden="true"></span>
          ${options
            .map(([value, label]) => {
              const icon = value === "light" ? themeIconSun() : themeIconMoon();
              const isActive = state.preferences.theme === value;
              return `
                <button
                  class="theme-toggle__button ${isActive ? "is-active" : ""}"
                  data-theme="${escapeAttribute(value)}"
                  type="button"
                  aria-pressed="${isActive ? "true" : "false"}"
                  aria-label="${escapeAttribute(label)}"
                  title="${escapeAttribute(label)}"
                >
                  ${icon}
                </button>
              `;
            })
            .join("")}
        </div>
      `;
      container.querySelectorAll("[data-theme]").forEach((button) => {
        button.addEventListener("click", () => setTheme(button.dataset.theme));
      });
    }
    const track = container.querySelector(".theme-toggle__track");
    if (track) {
      track.dataset.themeActive = String(activeIndex);
    }
    container.querySelectorAll("[data-theme]").forEach((button) => {
      const value = button.dataset.theme;
      const label = options.find(([option]) => option === value)?.[1] || value;
      const isActive = state.preferences.theme === value;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-pressed", isActive ? "true" : "false");
      button.setAttribute("aria-label", label);
      button.setAttribute("title", label);
    });
  });
}

function themeIconSun() {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.4M12 19.1v2.4M4.9 4.9l1.7 1.7M17.4 17.4l1.7 1.7M2.5 12h2.4M19.1 12h2.4M4.9 19.1l1.7-1.7M17.4 6.6l1.7-1.7"/></svg>';
}

function themeIconMoon() {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><path d="M20 14.2A8 8 0 1 1 9.8 4a6.6 6.6 0 0 0 10.2 10.2Z"/></svg>';
}

function viewIconGrid() {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><rect x="4" y="4" width="6.5" height="6.5" rx="1.4"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.4"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.4"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.4"/></svg>';
}

function viewIconList() {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><path d="M8 6h12"/><path d="M8 12h12"/><path d="M8 18h12"/><circle cx="4.5" cy="6" r="1.1" fill="currentColor" stroke="none"/><circle cx="4.5" cy="12" r="1.1" fill="currentColor" stroke="none"/><circle cx="4.5" cy="18" r="1.1" fill="currentColor" stroke="none"/></svg>';
}

function sortDirectionIcon(direction) {
  return direction === "asc"
    ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 18V6"/><path d="m7.5 10.5 4.5-4.5 4.5 4.5"/></svg>'
    : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 6v12"/><path d="m7.5 13.5 4.5 4.5 4.5-4.5"/></svg>';
}

function iconMarkup(iconKey, className = "inline-icon-label__icon") {
  const icon = icons[iconKey];
  if (!icon) return "";
  return icon.replace("<svg ", `<svg class="${escapeAttribute(className)}" aria-hidden="true" `);
}

function renderIconLabel(label, iconKey, className = "inline-icon-label") {
  return iconKey
    ? `<span class="${escapeAttribute(className)}">${iconMarkup(iconKey, `${className}__icon`)}<span>${escapeHtml(label)}</span></span>`
    : escapeHtml(label);
}

function renderStaticIconLabels() {
  const copy = translations[state.language];
  const actionButtons = [
    ["#home-browse-action", copy.exploreAction, "browse"],
    ["#home-random-action", copy.openRandomAction, "random"],
    ["#open-filters", copy.openFilters, "filter"],
    ["#close-filters", copy.close, "close"],
    ["#toolbar-random", copy.openRandomAction, "random"],
    ["#random-menu-toggle", copy.randomMenu, "menu"]
  ];
  actionButtons.forEach(([selector, label, icon]) => {
    const element = document.querySelector(selector);
    if (element) element.innerHTML = renderIconLabel(label, icon);
  });

  const filterLabels = [
    [elements.searchInput?.closest(".field")?.querySelector("[data-i18n='searchLabel']"), copy.searchLabel, "search"],
    [elements.playersFilter?.closest(".field")?.querySelector("[data-i18n='playersLabel']"), copy.playersLabel, "players"],
    [elements.timeFilter?.closest(".field")?.querySelector("[data-i18n='durationLabel']"), copy.durationLabel, "time"],
    [elements.weightFilter?.closest(".field")?.querySelector("[data-i18n='weightLabel']"), copy.weightLabel, "weight"],
    [elements.physicalLanguageFilter?.closest(".field")?.querySelector("[data-i18n='editionLanguageLabel']"), copy.editionLanguageLabel, "language"],
    [elements.bestPlayersFilter?.closest(".field")?.querySelector("[data-i18n='bestPlayersLabel']"), copy.bestPlayersLabel, "players"],
    [elements.ageFilter?.closest(".field")?.querySelector("[data-i18n='ageLabel']"), copy.ageLabel, "age"]
  ];
  filterLabels.forEach(([node, label, icon]) => {
    if (node) node.innerHTML = renderIconLabel(label, icon, "field__label");
  });
}

function getPlayerCountOptions(anyLabel) {
  return [["", anyLabel], ...Array.from({ length: PLAYER_COUNT_PRESETS }, (_, index) => {
    const value = String(index + 1);
    return [value, value];
  })];
}

function renderCustomPlayerCount(id) {
  const copy = translations[state.language];
  const value = Number(state.filters.players) > PLAYER_COUNT_PRESETS ? state.filters.players : "";
  const summary = value ? `${copy.otherPlayerCount} · ${value}` : copy.otherPlayerCount;
  return `
    <details class="custom-players" data-custom-players data-custom-player-value="${escapeAttribute(value)}">
      <summary>${escapeHtml(summary)}${value && id === "wizard-player-count" ? iconMarkup("check", "random-wizard__mark") : ""}</summary>
      <form class="custom-players__form" data-custom-players-form>
        <label for="${id}">${escapeHtml(copy.customPlayerCountLabel)}</label>
        <div class="custom-players__controls">
          <input id="${id}" type="text" inputmode="numeric" value="${escapeAttribute(value)}" aria-describedby="${id}-error">
          <button class="button button--ghost button--small" type="submit">${escapeHtml(copy.applyPlayerCount)}</button>
        </div>
        <p id="${id}-error" class="custom-players__error" aria-live="polite"></p>
      </form>
    </details>
  `;
}

function bindCustomPlayerCount(container) {
  container.addEventListener("submit", (event) => {
    const form = event.target.closest("[data-custom-players-form]");
    if (!form) return;
    event.preventDefault();
    const input = form.querySelector("input");
    const value = normalizePlayerCount(input.value);
    if (Number(value) <= PLAYER_COUNT_PRESETS) {
      input.setAttribute("aria-invalid", "true");
      form.querySelector(".custom-players__error").textContent = translations[state.language].customPlayerCountError;
      input.focus();
      return;
    }
    form.closest("details").open = false;
    setFilter("players", value);
    container.querySelector("[data-custom-players] summary")?.focus();
  });
  container.addEventListener("input", (event) => {
    const form = event.target.closest("[data-custom-players-form]");
    if (!form) return;
    event.target.removeAttribute("aria-invalid");
    form.querySelector(".custom-players__error").textContent = "";
  });
}

function renderPlayerFilter(container, options) {
  if (!container.firstElementChild) {
    container.innerHTML = '<div class="players-presets"></div><div class="players-custom-control"></div>';
  }
  renderChoiceToggle(container.firstElementChild, "players", options, "players-presets");
  const customControl = container.lastElementChild;
  const signature = `${state.language}:${state.filters.players}`;
  if (customControl.dataset.signature !== signature) {
    customControl.innerHTML = renderCustomPlayerCount("workspace-player-count");
    customControl.dataset.signature = signature;
  }
}

function getFilterControlDefinitions() {
  const copy = translations[state.language];
  return {
    players: {
      style: "choice",
      toggleable: true,
      options: getPlayerCountOptions(copy.anyCompact)
    },
    duration: {
      style: "multi",
      options: [["quick", "30-"], ["standard", "31-60"], ["extended", "61-120"], ["epic", "120+"]]
    },
    weight: {
      style: "multi",
      options: [["light", copy.weightLight], ["medium-light", copy.weightMediumLight], ["medium-heavy", copy.weightMediumHeavy], ["heavy", copy.weightHeavy]]
    },
    physicalLanguage: {
      style: "choice",
      options: getPhysicalLanguageFilterOptions()
    },
    bestPlayers: {
      style: "choice",
      toggleable: true,
      options: [["", copy.anyCompact], ["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"], ["5", "5+"]]
    },
    age: {
      style: "choice",
      options: [["", copy.anyCompact], ["kids", copy.ageKids], ["family", copy.ageFamily], ["teen", copy.ageTeen], ["adult", copy.ageAdult]]
    },
    sort: {
      style: "select",
      options: [["name", copy.sortName], ["rating", copy.sortRating], ["rank", copy.sortRank], ["weight", copy.sortWeight], ["time", copy.sortTime], ["maxPlayers", copy.sortMaxPlayers], ["acquisitionDate", copy.sortAcquisitionDate]]
    },
    sortDirection: {
      style: "choice",
      options: [["asc", copy.sortAscending], ["desc", copy.sortDescending]]
    },
    view: {
      style: "segment",
      toggleable: false,
      options: [["grid", copy.viewGridLabel], ["list", copy.viewListLabel]]
    },
    recommendation: {
      style: "chips",
      toggleable: true,
      options: [["duo", copy.recDuo, "duo"], ["quick", copy.recQuick, "quick"], ["heavy", copy.recHeavy, "heavy"], ["teach", copy.recTeach, "teach"], ["solo", copy.recSolo, "solo"], ["group", copy.recGroup, "group"]]
    }
  };
}

function renderFilterControls() {
  const focusedControl = document.activeElement;
  const focusedFilter = elements.filtersDialog.open && elements.filtersPanel.contains(focusedControl)
    ? focusedControl.dataset : null;
  const definitions = getFilterControlDefinitions();
  Object.entries(CONTROL_CONTAINER_MAP).forEach(([key, elementKey]) => {
    const container = elements[elementKey];
    const definition = definitions[key];
    if (!container || !definition) return;
    const baseClass = key === "view"
      ? "toolbar__view filter-control"
      : key === "sort"
        ? "toolbar__sort filter-control"
        : key === "sortDirection"
          ? "toolbar__sort-direction filter-control"
        : "filter-control";
    if (definition.style === "multi") {
      container.className = `${baseClass} chip-list filter-control--multi`;
      const selectedValues = Array.isArray(state.filters[key]) ? state.filters[key] : [];
      container.innerHTML = definition.options
        .map(([value, label]) => {
          const isActive = selectedValues.includes(value);
          return `<button class="chip chip--interactive ${isActive ? "chip--active" : ""}" data-filter-key="${escapeAttribute(key)}" data-filter-value="${escapeAttribute(value)}" type="button" aria-pressed="${isActive ? "true" : "false"}">${escapeHtml(label)}</button>`;
        })
        .join("");
      return;
    }
    if (definition.style === "select") {
      container.className = `${baseClass} filter-control--select`;
      container.innerHTML = `<select data-filter-select="${escapeAttribute(key)}">${definition.options
        .map(([value, label]) => `<option value="${escapeAttribute(value)}">${escapeHtml(label)}</option>`)
        .join("")}</select>`;
      container.querySelector("select").value = state.filters[key];
      return;
    }
    if (key === "view") {
      renderViewToggle(container, definition.options);
      return;
    }
    if (key === "sortDirection") {
      renderSortDirectionToggle(container, definition.options);
      return;
    }
    if (key === "players") {
      renderPlayerFilter(container, definition.options);
      return;
    }
    if (definition.style === "choice") {
      renderChoiceToggle(container, key, definition.options, baseClass);
      return;
    }
    container.className = definition.style === "segment" ? `${baseClass} segmented-control` : `${baseClass} chip-list`;
    container.innerHTML = definition.options
      .map(([value, label, icon]) => {
        const isActive = state.filters[key] === value;
        const buttonClass = definition.style === "segment" ? "segment-button" : "chip chip--interactive";
        return `<button class="${buttonClass} ${isActive ? "is-active chip--active" : ""}" data-filter-key="${escapeAttribute(key)}" data-filter-value="${escapeAttribute(value)}" type="button" aria-pressed="${isActive ? "true" : "false"}">${renderIconLabel(label, icon, "chip__label")}</button>`;
      })
      .join("");
  });
  if (focusedFilter?.filterKey && !focusedControl.isConnected) {
    elements.filtersPanel.querySelector(
      `[data-filter-key="${CSS.escape(focusedFilter.filterKey)}"][data-filter-value="${CSS.escape(focusedFilter.filterValue)}"]`
    )?.focus({ preventScroll: true });
  }
}

function renderChoiceToggle(container, key, options, baseClass = "filter-control") {
  const activeIndex = options.findIndex(([value]) => value === state.filters[key]);
  container.className = `${baseClass} choice-toggle`;
  const optionsSignature = options.map(([value, label]) => `${value}:${label}`).join("|");
  const currentTrack = container.querySelector(".choice-toggle__track");
  if (!currentTrack || currentTrack.dataset.choiceOptions !== optionsSignature) {
    container.innerHTML = `
      <div
        class="choice-toggle__track"
        data-choice-active="${escapeAttribute(String(activeIndex))}"
        data-choice-options="${escapeAttribute(optionsSignature)}"
      >
        <span class="choice-toggle__thumb" aria-hidden="true"></span>
        ${options
          .map(([value, label]) => {
            const isActive = state.filters[key] === value;
            return `
              <button
                class="choice-toggle__button ${isActive ? "is-active" : ""}"
                data-filter-key="${escapeAttribute(key)}"
                data-filter-value="${escapeAttribute(value)}"
                type="button"
                aria-pressed="${isActive ? "true" : "false"}"
              >
                ${escapeHtml(label)}
              </button>
            `;
          })
          .join("")}
      </div>
    `;
  }
  const track = container.querySelector(".choice-toggle__track");
  const buttons = [...container.querySelectorAll("[data-filter-key]")];
  const activeButton = buttons[activeIndex];
  buttons.forEach((button) => {
    const value = button.dataset.filterValue || "";
    const label = options.find(([optionValue]) => optionValue === value)?.[1] || value;
    const isActive = button === activeButton;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", isActive ? "true" : "false");
    button.setAttribute("aria-label", label);
    button.setAttribute("title", label);
  });
  if (track) {
    track.dataset.choiceActive = String(activeIndex);
    track.style.setProperty("--choice-toggle-x", `${activeButton ? activeButton.offsetLeft - 3 : 0}px`);
    track.style.setProperty("--choice-toggle-width", `${activeButton?.offsetWidth || 0}px`);
  }
}

function renderViewToggle(container, options) {
  const activeIndex = Math.max(0, options.findIndex(([value]) => value === state.filters.view));
  container.className = "toolbar__view filter-control";
  if (!container.querySelector(".view-toggle__track")) {
    container.innerHTML = `
      <div class="view-toggle__track" data-view-active="${escapeAttribute(String(activeIndex))}">
        <span class="view-toggle__thumb" aria-hidden="true"></span>
        ${options
          .map(([value, label]) => {
            const icon = value === "grid" ? viewIconGrid() : viewIconList();
            const isActive = state.filters.view === value;
            return `
              <button
                class="view-toggle__button ${isActive ? "is-active" : ""}"
                data-filter-key="view"
                data-filter-value="${escapeAttribute(value)}"
                type="button"
                aria-pressed="${isActive ? "true" : "false"}"
                aria-label="${escapeAttribute(label)}"
                title="${escapeAttribute(label)}"
              >
                ${icon}
              </button>
            `;
          })
          .join("")}
      </div>
    `;
  }
  const track = container.querySelector(".view-toggle__track");
  if (track) {
    track.dataset.viewActive = String(activeIndex);
  }
  container.querySelectorAll("[data-filter-key='view']").forEach((button) => {
    const value = button.dataset.filterValue || "grid";
    const label = options.find(([option]) => option === value)?.[1] || value;
    const isActive = state.filters.view === value;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", isActive ? "true" : "false");
    button.setAttribute("aria-label", label);
    button.setAttribute("title", label);
  });
}

function renderSortDirectionToggle(container, options) {
  const activeIndex = Math.max(0, options.findIndex(([value]) => value === state.filters.sortDirection));
  container.className = "toolbar__sort-direction filter-control";
  if (!container.querySelector(".sort-direction-toggle__track")) {
    container.innerHTML = `
      <div class="sort-direction-toggle__track" data-sort-direction-active="${escapeAttribute(String(activeIndex))}">
        <span class="sort-direction-toggle__thumb" aria-hidden="true"></span>
        ${options
          .map(([value, label]) => {
            const isActive = state.filters.sortDirection === value;
            return `
              <button
                class="sort-direction-toggle__button ${isActive ? "is-active" : ""}"
                data-filter-key="sortDirection"
                data-filter-value="${escapeAttribute(value)}"
                type="button"
                aria-pressed="${isActive ? "true" : "false"}"
                aria-label="${escapeAttribute(label)}"
                title="${escapeAttribute(label)}"
              >
                ${sortDirectionIcon(value)}
              </button>
            `;
          })
          .join("")}
      </div>
    `;
  }
  const track = container.querySelector(".sort-direction-toggle__track");
  if (track) {
    track.dataset.sortDirectionActive = String(activeIndex);
  }
  container.querySelectorAll("[data-filter-key='sortDirection']").forEach((button) => {
    const value = button.dataset.filterValue || "asc";
    const label = options.find(([option]) => option === value)?.[1] || value;
    const isActive = state.filters.sortDirection === value;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", isActive ? "true" : "false");
    button.setAttribute("aria-label", label);
    button.setAttribute("title", label);
  });
}

function handleFilterControlClick(event) {
  const modeControl = event.target.closest("[data-filter-mode-key]");
  if (modeControl) {
    const key = modeControl.dataset.filterModeKey;
    setFilter(`${key}Mode`, modeControl.dataset.filterModeValue || "exact");
    return;
  }
  const control = event.target.closest("[data-filter-key]");
  if (!control) return;
  const key = control.dataset.filterKey;
  const value = control.dataset.filterValue || "";
  const definition = getFilterControlDefinitions()[key];
  if (!definition) return;
  if (definition.style === "multi") {
    const currentValues = Array.isArray(state.filters[key]) ? state.filters[key] : [];
    const nextValue = currentValues.includes(value)
      ? currentValues.filter((item) => item !== value)
      : definition.options
        .map(([optionValue]) => optionValue)
        .filter((optionValue) => optionValue === value || currentValues.includes(optionValue));
    setFilter(key, nextValue);
    return;
  }
  const nextValue = definition.toggleable && state.filters[key] === value ? "" : value;
  setFilter(key, nextValue);
}

function handleFilterControlChange(event) {
  const select = event.target.closest("[data-filter-select]");
  if (!select) return;
  setFilter(select.dataset.filterSelect, select.value);
}

async function loadData() {
  if (window[INLINE_DATA_KEY]) {
    state.data = normalizeDataset(window[INLINE_DATA_KEY]);
    state.libraryRatingRange = getLibraryRatingRange(state.data?.games || []);
    return;
  }

  const response = await fetch(DATA_URL);
  state.data = normalizeDataset(await response.json());
  state.libraryRatingRange = getLibraryRatingRange(state.data?.games || []);
}

function normalizeDataset(data) {
  if (!data || !Array.isArray(data.games)) return data;
  const tagTranslations = normalizeTagTranslations(data.tagTranslations);
  const games = data.games.map((game) => normalizeGame(game, tagTranslations));
  const recentIds = new Set(selectRecentHighlightGames(games).map((game) => game.id));
  return {
    ...data,
    tagTranslations,
    games: games.map((game) => ({
      ...game,
      isNew: recentIds.has(game.id)
    }))
  };
}

function normalizeTagTranslations(value) {
  if (!value || typeof value !== "object") return {};
  return Object.fromEntries(
    Object.entries(value)
      .filter(([key, label]) => typeof key === "string" && typeof label === "string" && label.trim())
      .map(([key, label]) => [key, label.trim()])
  );
}

function getTagLabel(value) {
  const source = String(value || "");
  if (state.language !== "es") return source;
  return state.data?.tagTranslations?.[source] || source;
}

function normalizeGame(game, tagTranslations) {
  const acquisitionDate = typeof game.acquisitionDate === "string" ? game.acquisitionDate.trim() : "";
  const physicalLanguages = parseLanguageList(game.versionLanguages);
  const categories = Array.isArray(game.categories) ? game.categories : [];
  const mechanics = Array.isArray(game.mechanics) ? game.mechanics : [];
  return {
    ...game,
    recommendedPlayers: toPlayerArray(game.recommendedPlayers),
    bestPlayers: toPlayerArray(game.bestPlayers),
    categories,
    mechanics,
    tags: Array.isArray(game.tags) ? game.tags : [],
    summary: normalizeLocalizedContent(game.summary),
    description: normalizeLocalizedContent(game.description),
    searchText: buildGameSearchText(game, [...categories, ...mechanics], tagTranslations),
    bggItemType: typeof game.bggItemType === "string" ? game.bggItemType : "",
    dependencyType: typeof game.dependencyType === "string" ? game.dependencyType : "",
    requiresGameId: Number.isFinite(Number(game.requiresGameId)) ? Number(game.requiresGameId) : null,
    requiresGameName: typeof game.requiresGameName === "string" ? game.requiresGameName : "",
    acquisitionDate,
    acquisitionTimestamp: parseAcquisitionTimestamp(acquisitionDate),
    versionLanguages: typeof game.versionLanguages === "string" ? game.versionLanguages : "",
    physicalLanguages,
    isNew: false,
    expansionIds: Array.isArray(game.expansionIds)
      ? game.expansionIds.map((item) => Number(item)).filter((item) => Number.isFinite(item))
      : []
  };
}

function normalizeForSearch(value) {
  return value.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "")
    .replace(/[\p{White_Space}\u001c-\u001f\ufeff]+/gu, " ").trim();
}

function buildGameSearchText(game, tags, tagTranslations) {
  const localNames = state.nameOverrides?.[game.id];
  // Older datasets omit curated names and translated tags from searchText.
  return normalizeForSearch([
    game.searchText,
    game.name,
    game.originalName,
    game.nameOverrides?.es,
    game.nameOverrides?.en,
    localNames?.es,
    localNames?.en,
    ...tags.map((tag) => tagTranslations[tag])
  ].join(" "));
}

function toPlayerArray(value) {
  if (Array.isArray(value)) {
    return value
      .map((item) => Number(item))
      .filter((item) => Number.isFinite(item));
  }
  const normalized = Number(value);
  if (Number.isFinite(normalized)) return [normalized];
  return [];
}

function parseLanguageList(value) {
  const allowedLanguages = new Set();
  String(value || "")
    .split(";")
    .map((item) => item.trim())
    .filter(Boolean)
    .forEach((item) => {
      const normalized = normalizeNameForComparison(item);
      if (normalized === "english" || normalized === "ingles") {
        allowedLanguages.add("english");
      } else if (normalized === "spanish" || normalized === "espanol" || normalized === "espanol latino") {
        allowedLanguages.add("spanish");
      }
    });
  return ["english", "spanish"].filter((language) => allowedLanguages.has(language));
}

function parseAcquisitionTimestamp(value) {
  const text = String(value || "").trim();
  if (!text) return null;
  const parsed = new Date(`${text}T00:00:00`);
  return Number.isFinite(parsed.getTime()) ? parsed.getTime() : null;
}

function normalizeLocalizedContent(value) {
  if (typeof value === "string") return { en: value, es: "" };
  if (value && typeof value === "object") {
    return {
      en: typeof value.en === "string" ? value.en : "",
      es: typeof value.es === "string" ? value.es : ""
    };
  }
  return { en: "", es: "" };
}

function render() {
  if (!state.data) return;
  syncSectionWithPage();
  applyThemePreference();
  syncVisualContext();
  syncStickyOffsets();
  syncControls();
  state.filteredGames = getFilteredGames();
  reconcileRandomSelection();
  renderPageNav();
  renderLanguageSegment();
  renderPanelVisibility();
  if (state.activePage === "home") renderHomePanel();
  renderResultsSummary();
  renderActiveFilters();
  renderFilterControls();
  renderGames();
  renderRandomPage();
  renderAcquisitionHistoryPage();
  syncDetailsDialogState();
}

function syncVisualContext() {
  document.body.dataset.page = state.activePage;
}

function syncStickyOffsets() {
  const shellHeight = elements.topbarShell?.offsetHeight || 0;
  document.documentElement.style.setProperty("--topbar-sticky-offset", `${shellHeight}px`);
}

function syncControls() {
  if (elements.searchInput.value !== state.filters.search) {
    elements.searchInput.value = state.filters.search;
  }
  elements.gamesGrid.classList.toggle("list-view", state.filters.view === "list");
}

function renderPanelVisibility() {
  elements.homePanel.classList.toggle("hidden", state.activePage !== "home");
  elements.workspacePanel.classList.toggle("hidden", !(state.activePage === "browse" || state.activePage === "archive"));
  elements.randomPanel.classList.toggle("hidden", state.activePage !== "random");
  elements.historyPanel.classList.toggle("hidden", state.activePage !== "history");
  elements.settingsPanel.classList.toggle("hidden", state.activePage !== "settings");
}

function getEffectiveSection(filters = state.filters) {
  return filters.section === "archive" ? "archive" : "owned";
}

function getFilteredGames() {
  return getMatchingGames(state.filters).sort(sortGames);
}

function getMatchingGames(filters) {
  const section = getEffectiveSection(filters);
  const searchKey = normalizeForSearch(filters.search);
  const playerCount = Number(filters.players);
  return state.data.games
    .filter((game) => {
      if (shouldHideFromBrowse(game)) return false;
      if (section === "owned" && !game.own) return false;
      if (section === "archive" && !game.prevOwned) return false;
      if (searchKey && !game.searchText.includes(searchKey)) return false;
      if (playerCount && !supportsPlayerCount(game, playerCount)) return false;
      if (Array.isArray(filters.duration) && filters.duration.length && !filters.duration.includes(game.timeBand)) return false;
      if (Array.isArray(filters.weight) && filters.weight.length && !filters.weight.includes(game.weightBand)) return false;
      if (filters.physicalLanguage) {
        if (filters.physicalLanguage === "unknown") {
          if (Array.isArray(game.physicalLanguages) && game.physicalLanguages.length) return false;
        } else if (!Array.isArray(game.physicalLanguages) || !game.physicalLanguages.includes(filters.physicalLanguage)) {
          return false;
        }
      }
      if (filters.bestPlayers) {
        const requested = Number(filters.bestPlayers);
        const bestValues = Array.isArray(game.bestPlayers) ? game.bestPlayers : [];
        if (!bestValues.some((value) => (requested === 5 ? value >= 5 : value === requested))) return false;
      }
      if (filters.age) {
        const age = game.age ?? 0;
        const accepted = {
          kids: age > 0 && age <= 8,
          family: age >= 9 && age <= 12,
          teen: age >= 13 && age <= 15,
          adult: age >= 16
        };
        if (!accepted[filters.age]) return false;
      }
      if (filters.recommendation && !matchesRecommendation(game, filters.recommendation)) return false;
      if (filters.category && !(game.categories || []).includes(filters.category)) return false;
      if (filters.mechanic && !(game.mechanics || []).includes(filters.mechanic)) return false;
      return true;
    });
}

function sortGames(left, right) {
  const { sort, sortDirection } = state.filters;
  const comparison = compareGameSortValues(getGameSortValue(left, sort), getGameSortValue(right, sort), sortDirection);
  if (comparison) return comparison;

  const byName = sort === "name" ? 0 : compareGameSortValues(getGameSortValue(left, "name"), getGameSortValue(right, "name"));
  return byName || left.id - right.id || (left.collId ?? 0) - (right.collId ?? 0);
}

function getGameSortValue(game, sort) {
  let value;
  switch (sort) {
    case "rating":
      value = game.averageRating;
      break;
    case "rank":
      value = game.rank;
      break;
    case "weight":
      value = game.avgWeight;
      break;
    case "time":
      value = game.playingTime;
      break;
    case "maxPlayers":
      value = getEffectiveMaxPlayers(game);
      break;
    case "acquisitionDate":
      return game.acquisitionTimestamp;
    default:
      return getDisplayName(game).trim() || null;
  }
  // The catalog also uses zero for unranked games and unavailable metrics.
  return Number.isFinite(value) && value > 0 ? value : null;
}

function compareGameSortValues(left, right, direction = "asc") {
  if (left === null) return right === null ? 0 : 1;
  if (right === null) return -1;
  const comparison = typeof left === "string" ? left.localeCompare(right, state.language) : left - right;
  return direction === "desc" ? -comparison : comparison;
}

function matchesRecommendation(game, recommendation) {
  const bestPlayers = toPlayerArray(game.bestPlayers);
  const map = {
    duo: bestPlayers.includes(2),
    quick: game.timeBand === "quick",
    heavy: game.weightBand === "heavy",
    teach: (game.tags || []).includes("teaching-friendly"),
    solo: (game.tags || []).includes("solo"),
    group: getEffectiveMaxPlayers(game) >= 6
  };
  return Boolean(map[recommendation]);
}

function renderHomePanel() {
  const copy = translations[state.language];
  const collectionFilters = getDefaultFilters();
  const shortcuts = [
    ["duo", copy.homeDuo],
    ["quick", copy.recQuick],
    ["teach", copy.recTeach]
  ];
  elements.homeShortcutsList.innerHTML = shortcuts.map(([recommendation, label]) => {
    const count = getMatchingGames({ ...collectionFilters, recommendation }).length;
    const href = serializeRoute({
      page: "browse",
      params: new URLSearchParams({ [ROUTE_FILTER_PARAM_MAP.recommendation]: recommendation })
    });
    return `
      <li>
        <a class="home-link" href="${escapeAttribute(href)}"
           aria-label="${escapeAttribute(`${label}, ${count} ${count === 1 ? copy.resultsSingle : copy.resultsPlural}`)}">
          ${renderIconLabel(label, getRecommendationIconKey(recommendation))}
          <strong class="home-link__count">${count}</strong>
        </a>
      </li>
    `;
  }).join("");

  renderHomeRules();
  renderHomeStats(getMatchingGames(collectionFilters).length, copy);
  renderHomeRecent(copy);
}

function renderHomeRules() {
  const languageNames = new Intl.DisplayNames([state.language], { type: "language" });
  const entries = Object.values(window.BOARDGAME_RULES || {})
    .map((guide) => ({ guide, game: getGameById(guide.gameId) }))
    .filter(({ game }) => game && !isExpansionGame(game))
    .map(({ game, guide }) => ({ guide, name: getDisplayName(game) }))
    .sort((left, right) => left.name.localeCompare(right.name, state.language));

  elements.homeRules.classList.toggle("hidden", !entries.length);
  elements.homeRulesList.innerHTML = entries.map(({ guide, name }) => `
    <li>
      <a class="home-link" href="${escapeAttribute(guide.url)}" hreflang="${escapeAttribute(guide.language)}">
        ${renderIconLabel(name, "rules")}
        <span class="home-link__language">${escapeHtml(languageNames.of(guide.language))}</span>
      </a>
    </li>
  `).join("");
}

function renderHomeStats(browsableCount, copy) {
  const ownedGames = state.data.games.filter((game) => game.own);
  const expansions = ownedGames.filter(isExpansionGame).length;
  const stats = [
    [ownedGames.length, copy.homeBoxes],
    [ownedGames.length - expansions, copy.homeBaseGames],
    [expansions, copy.homeExpansions],
    [browsableCount, copy.homeBrowsable]
  ];
  elements.homeStats.innerHTML = stats
    .map(([value, label]) => `<li class="home-stat"><strong>${value}</strong><span>${escapeHtml(label)}</span></li>`)
    .join("");
}

function renderHomeRecent(copy) {
  elements.homeHistoryLink.href = serializeRoute({
    page: "history",
    params: new URLSearchParams({ [ROUTE_HISTORY_PARAM_MAP.scope]: "owned" })
  });
  elements.homeHistoryLink.innerHTML = renderIconLabel(copy.homeHistoryAction, "history");

  const recentGames = getRecentAcquisitions();
  elements.homeRecentList.classList.toggle("hidden", !recentGames.length);
  elements.homeRecentEmpty.classList.toggle("hidden", Boolean(recentGames.length));
  elements.homeRecentList.innerHTML = recentGames
      .map(
        (game) => `
          <button class="home-recent-item" type="button">
            <div class="game-card__art home-recent-item__cover"></div>
            <div class="home-recent-item__body">
              <div class="home-recent-item__header">
                <div class="home-recent-item__copy">
                  <span class="home-recent-item__title">${escapeHtml(getDisplayName(game))}</span>
                  <span class="home-recent-item__year">${escapeHtml(game.yearPublished ? String(game.yearPublished) : copy.notAvailable)}</span>
                </div>
                <span class="game-card__badge home-recent-item__badge" data-rating="${typeof game.averageRating === "number" && Number.isFinite(game.averageRating) ? escapeAttribute(String(game.averageRating)) : ""}">
                  ${escapeHtml(formatGameScore(game))}
                </span>
              </div>
              <span class="home-recent-item__facts">
                ${buildHomeRecentFacts(game).map(({ icon, label }) => metaPill(icon, label).replace('class="meta-pill"', 'class="meta-pill home-recent-item__fact"')).join("")}
              </span>
              ${buildHomeRecentAcquisitionLine(game, copy)}
            </div>
          </button>
        `
      )
      .join("");

  elements.homeRecentList.querySelectorAll(".home-recent-item").forEach((button, index) => {
    const game = recentGames[index];
    button.addEventListener("click", () => openDetails(game));
    injectCover(button.querySelector(".home-recent-item__cover"), game, 180);
    applyScoreBadgeStyle(button.querySelector(".home-recent-item__badge"), game.averageRating);
  });
}

function setHistoryScope(scope, options = {}) {
  const {
    syncRoute = true,
    replace = false,
    renderNow = true
  } = options;
  if (!["owned", "archive", "all"].includes(scope)) return;
  state.historyScope = scope;
  state.historySelectedYear = null;
  state.historySelectedMonth = null;
  if (renderNow) render();
  if (syncRoute) writeRouteFromState({ replace });
}

function setHistorySelectedYear(year, options = {}) {
  const {
    syncRoute = true,
    replace = false,
    renderNow = true
  } = options;
  const normalized = Number(year);
  if (!Number.isFinite(normalized)) return;
  state.historySelectedYear = normalized;
  state.historySelectedMonth = null;
  if (renderNow) render();
  if (syncRoute) writeRouteFromState({ replace });
}

function setHistorySelectedMonth(month, options = {}) {
  const {
    syncRoute = true,
    replace = false,
    renderNow = true
  } = options;
  const normalized = Number(month);
  if (!Number.isFinite(normalized) || normalized < 1 || normalized > 12) return;
  state.historySelectedMonth = state.historySelectedMonth === normalized ? null : normalized;
  if (renderNow) render();
  if (syncRoute) writeRouteFromState({ replace });
}

function setHistoryChartMode(mode, options = {}) {
  const {
    syncRoute = true,
    replace = false,
    renderNow = true
  } = options;
  if (!["bar", "line"].includes(mode)) return;
  state.historyChartMode = mode;
  if (renderNow) render();
  if (syncRoute) writeRouteFromState({ replace });
}

function setRandomWizardStep(step) {
  state.randomWizardStep = getRandomRouteStep(step);
  render();
  writeRouteFromState();
  focusRandomStage();
}

function resetRandomWizard() {
  state.randomWizardStep = 0;
  state.randomVetoedIds = [];
  clearCurrentRandomSelection();
  resetFilters();
  focusRandomStage();
}

function editRandomWizardStep(step = 0) {
  if (state.randomSelection.length) {
    clearCurrentRandomSelection();
    state.randomVetoedIds = [];
  }
  setRandomWizardStep(step);
}

function getAcquisitionHistoryScopeGames(scope = state.historyScope) {
  const games = state.data?.games || [];
  if (scope === "archive") return games.filter((game) => game.prevOwned);
  if (scope === "all") return games.filter((game) => game.own || game.prevOwned);
  return games.filter((game) => game.own);
}

function getAcquisitionHistory(scope = state.historyScope) {
  const scopedGames = getAcquisitionHistoryScopeGames(scope);
  const datedGames = scopedGames
    .filter((game) => Number.isFinite(game.acquisitionTimestamp))
    .map((game) => ({
      ...game,
      acquisitionYear: new Date(game.acquisitionTimestamp).getFullYear()
    }));

  const yearsMap = new Map();
  datedGames.forEach((game) => {
    if (!yearsMap.has(game.acquisitionYear)) {
      yearsMap.set(game.acquisitionYear, []);
    }
    yearsMap.get(game.acquisitionYear).push(game);
  });

  const years = [...yearsMap.entries()]
    .map(([year, games]) => ({
      year,
      count: games.length,
      games: [...games].sort(
        (left, right) =>
          (right.acquisitionTimestamp || 0) - (left.acquisitionTimestamp || 0) ||
          getDisplayName(left).localeCompare(getDisplayName(right))
      )
    }))
    .sort((left, right) => left.year - right.year);

  return {
    scope,
    totalScopeCount: scopedGames.length,
    datedCount: datedGames.length,
    missingCount: Math.max(0, scopedGames.length - datedGames.length),
    years
  };
}

function getAcquisitionHistorySummary(history) {
  const years = Array.isArray(history?.years) ? history.years : [];
  const firstYear = years.length ? years[0].year : null;
  const lastYear = years.length ? years[years.length - 1].year : null;
  const peakEntry = years.reduce((best, entry) => {
    if (!best) return entry;
    if (entry.count > best.count) return entry;
    if (entry.count === best.count && entry.year > best.year) return entry;
    return best;
  }, null);

  return {
    firstYear,
    lastYear,
    peakYear: peakEntry?.year ?? null,
    peakCount: peakEntry?.count ?? 0
  };
}

function getAcquisitionHistoryInsights(history) {
  const datedGames = (history?.years || []).flatMap((entry) => entry.games || [])
    .filter((game) => Number.isFinite(game?.acquisitionTimestamp))
    .sort((left, right) => (left.acquisitionTimestamp || 0) - (right.acquisitionTimestamp || 0));

  if (!datedGames.length) {
    return {
      topMonthKey: "",
      topMonthCount: 0,
      longestGapDays: 0,
      longestGapFrom: "",
      longestGapTo: "",
      bestStreakCount: 0,
      bestStreakStart: "",
      bestStreakEnd: "",
      stillOwnedCount: 0,
      averageRating: 0,
      averageRatingSamples: 0,
      expansionCount: 0,
      baseCount: 0,
      topMechanic: "",
      topMechanicCount: 0,
      topCategory: "",
      topCategoryCount: 0
    };
  }

  const monthCounts = new Map();
  const mechanicCounts = new Map();
  const categoryCounts = new Map();
  let totalRating = 0;
  let totalRatingSamples = 0;
  let stillOwnedCount = 0;
  let expansionCount = 0;
  datedGames.forEach((game) => {
    const date = new Date(game.acquisitionTimestamp);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    monthCounts.set(key, (monthCounts.get(key) || 0) + 1);
    if (game.own) stillOwnedCount += 1;
    if (isExpansionGame(game)) expansionCount += 1;
    if (Number.isFinite(game.averageRating)) {
      totalRating += Number(game.averageRating);
      totalRatingSamples += 1;
    }
    (Array.isArray(game.mechanics) ? game.mechanics : []).forEach((item) => {
      const value = String(item || "").trim();
      if (!value) return;
      mechanicCounts.set(value, (mechanicCounts.get(value) || 0) + 1);
    });
    (Array.isArray(game.categories) ? game.categories : []).forEach((item) => {
      const value = String(item || "").trim();
      if (!value) return;
      categoryCounts.set(value, (categoryCounts.get(value) || 0) + 1);
    });
  });

  const topMonthEntry = [...monthCounts.entries()].reduce((best, current) => {
    if (!best) return current;
    if (current[1] > best[1]) return current;
    if (current[1] === best[1] && current[0] > best[0]) return current;
    return best;
  }, null);

  const topMechanicEntry = [...mechanicCounts.entries()].reduce((best, current) => {
    if (!best) return current;
    if (current[1] > best[1]) return current;
    if (current[1] === best[1] && current[0].localeCompare(best[0], state.language) < 0) return current;
    return best;
  }, null);

  const topCategoryEntry = [...categoryCounts.entries()].reduce((best, current) => {
    if (!best) return current;
    if (current[1] > best[1]) return current;
    if (current[1] === best[1] && current[0].localeCompare(best[0], state.language) < 0) return current;
    return best;
  }, null);

  let longestGapDays = 0;
  let longestGapFrom = "";
  let longestGapTo = "";
  let bestStreakCount = 1;
  let bestStreakStart = datedGames[0].acquisitionDate || "";
  let bestStreakEnd = datedGames[0].acquisitionDate || "";
  let currentStreakCount = 1;
  let currentStreakStart = datedGames[0].acquisitionDate || "";

  for (let index = 1; index < datedGames.length; index += 1) {
    const previous = datedGames[index - 1];
    const current = datedGames[index];
    const gapDays = Math.round(((current.acquisitionTimestamp || 0) - (previous.acquisitionTimestamp || 0)) / 86400000);

    if (gapDays > longestGapDays) {
      longestGapDays = gapDays;
      longestGapFrom = previous.acquisitionDate || "";
      longestGapTo = current.acquisitionDate || "";
    }

    if (gapDays === 1) {
      currentStreakCount += 1;
      if (currentStreakCount > bestStreakCount) {
        bestStreakCount = currentStreakCount;
        bestStreakStart = currentStreakStart;
        bestStreakEnd = current.acquisitionDate || "";
      }
    } else {
      currentStreakCount = 1;
      currentStreakStart = current.acquisitionDate || "";
    }
  }

  return {
    topMonthKey: topMonthEntry?.[0] || "",
    topMonthCount: topMonthEntry?.[1] || 0,
    longestGapDays,
    longestGapFrom,
    longestGapTo,
    bestStreakCount,
    bestStreakStart,
    bestStreakEnd,
    stillOwnedCount,
    averageRating: totalRatingSamples ? totalRating / totalRatingSamples : 0,
    averageRatingSamples: totalRatingSamples,
    expansionCount,
    baseCount: Math.max(0, datedGames.length - expansionCount),
    topMechanic: topMechanicEntry?.[0] || "",
    topMechanicCount: topMechanicEntry?.[1] || 0,
    topCategory: topCategoryEntry?.[0] || "",
    topCategoryCount: topCategoryEntry?.[1] || 0
  };
}

function getHistoryScopeLabel(scope) {
  const copy = translations[state.language];
  return {
    owned: copy.historyScopeOwned,
    archive: copy.historyScopeArchive,
    all: copy.historyScopeAll
  }[scope] || copy.historyScopeOwned;
}

function getMonthlyAcquisitionBreakdown(yearEntry) {
  const months = Array.from({ length: 12 }, (_, index) => ({
    month: index + 1,
    count: 0,
    games: []
  }));

  if (!yearEntry?.games?.length) {
    return { year: null, months, peakMonth: null, peakCount: 0 };
  }

  yearEntry.games.forEach((game) => {
    const timestamp = game.acquisitionTimestamp || parseAcquisitionTimestamp(game.acquisitionDate);
    if (!Number.isFinite(timestamp)) return;
    const monthIndex = new Date(timestamp).getMonth();
    const target = months[monthIndex];
    if (!target) return;
    target.count += 1;
    target.games.push(game);
  });

  const peakMonthEntry = months.reduce((best, entry) => {
    if (!best) return entry;
    if (entry.count > best.count) return entry;
    if (entry.count === best.count && entry.month > best.month) return entry;
    return best;
  }, null);

  return {
    year: yearEntry.year,
    months,
    peakMonth: peakMonthEntry?.count ? peakMonthEntry.month : null,
    peakCount: peakMonthEntry?.count || 0
  };
}

function destroyHistoryCharts() {
  Object.values(historyCharts).forEach((chart) => {
    if (chart && typeof chart.destroy === "function") {
      chart.destroy();
    }
  });
  historyCharts = {
    yearly: null,
    monthly: null
  };
}

function getHistoryChartTokens() {
  const styles = getComputedStyle(document.body);
  return {
    accent: styles.getPropertyValue("--accent").trim() || "#975338",
    accentStrong: styles.getPropertyValue("--accent-strong").trim() || "#6e2d17",
    accentSoft: styles.getPropertyValue("--accent-soft").trim() || "#d3a784",
    muted: styles.getPropertyValue("--muted").trim() || "#6f594b",
    text: styles.getPropertyValue("--text").trim() || "#24160f",
    line: styles.getPropertyValue("--line").trim() || "rgba(83, 52, 34, 0.13)",
    surfaceStrong: styles.getPropertyValue("--surface-strong").trim() || "rgba(255, 252, 248, 0.93)",
    fontSans: styles.getPropertyValue("--font-sans").trim() || "Manrope, sans-serif",
    isDark: document.body.dataset.theme === "dark"
  };
}

function buildHistoryChartOptions({
  entries,
  labels,
  longLabels,
  selectedIndex = -1,
  highlightIndex = -1,
  height,
  mode,
  interactive = false,
  onSelect,
  copy
}) {
  const tokens = getHistoryChartTokens();
  const isLine = mode === "line";
  const data = entries.map((entry, index) => ({
    x: labels[index],
    y: entry.count,
    fillColor:
      !isLine && index === selectedIndex
        ? tokens.accentSoft
        : !isLine && index === highlightIndex
          ? tokens.accentStrong
          : tokens.accent
  }));
  const discreteMarkers = [];
  if (isLine && highlightIndex >= 0) {
    discreteMarkers.push({
      seriesIndex: 0,
      dataPointIndex: highlightIndex,
      fillColor: tokens.accentStrong,
      strokeColor: tokens.surfaceStrong,
      size: selectedIndex === highlightIndex ? 9 : 7
    });
  }
  if (isLine && selectedIndex >= 0 && selectedIndex !== highlightIndex) {
    discreteMarkers.push({
      seriesIndex: 0,
      dataPointIndex: selectedIndex,
      fillColor: tokens.accentSoft,
      strokeColor: tokens.surfaceStrong,
      size: 8
    });
  }

  return {
    chart: {
      type: isLine ? "line" : "bar",
      height,
      fontFamily: tokens.fontSans,
      background: "transparent",
      foreColor: tokens.muted,
      toolbar: {
        show: false
      },
      zoom: {
        enabled: false
      },
      animations: {
        enabled: true,
        easing: "easeinout",
        speed: 320
      },
      events: interactive
        ? {
            dataPointSelection(_event, _chartContext, config) {
              if (typeof onSelect !== "function") return;
              if (!Number.isInteger(config?.dataPointIndex) || config.dataPointIndex < 0) return;
              onSelect(config.dataPointIndex);
            }
          }
        : {}
    },
    series: [
      {
        name: copy.historyAcquisitionsLabel,
        data
      }
    ],
    theme: {
      mode: tokens.isDark ? "dark" : "light"
    },
    colors: [tokens.accent],
    dataLabels: {
      enabled: false
    },
    stroke: {
      show: true,
      width: isLine ? 5 : 0,
      curve: "straight",
      lineCap: "round",
      colors: [tokens.accentSoft]
    },
    fill: {
      type: "gradient",
      gradient: {
        shade: tokens.isDark ? "dark" : "light",
        shadeIntensity: 0.45,
        inverseColors: false,
        opacityFrom: isLine ? 0.34 : 0.96,
        opacityTo: isLine ? 0.08 : 0.72,
        stops: [0, 100]
      }
    },
    markers: {
      size: isLine ? 4.5 : 0,
      strokeWidth: 3,
      strokeColors: tokens.surfaceStrong,
      colors: [tokens.accent],
      hover: {
        sizeOffset: 4
      },
      discrete: discreteMarkers
    },
    grid: {
      borderColor: tokens.line,
      strokeDashArray: 4,
      xaxis: {
        lines: {
          show: false
        }
      },
      padding: {
        top: 8,
        right: 8,
        bottom: 0,
        left: 0
      }
    },
    plotOptions: {
      bar: {
        horizontal: false,
        distributed: true,
        columnWidth: entries.length >= 10 ? "46%" : "58%",
        borderRadius: 12,
        borderRadiusApplication: "end"
      }
    },
    xaxis: {
      type: "category",
      categories: labels,
      axisBorder: {
        show: false
      },
      axisTicks: {
        show: false
      },
      tooltip: {
        enabled: false
      },
      labels: {
        trim: false,
        hideOverlappingLabels: false,
        style: {
          colors: labels.map(() => tokens.muted),
          fontSize: "12px",
          fontWeight: 700
        }
      }
    },
    yaxis: {
      min: 0,
      forceNiceScale: true,
      labels: {
        show: false
      }
    },
    tooltip: {
      theme: tokens.isDark ? "dark" : "light",
      shared: false,
      intersect: isLine,
      x: {
        formatter(_value, { dataPointIndex }) {
          return longLabels[dataPointIndex] || labels[dataPointIndex] || "";
        }
      },
      y: {
        formatter(value) {
          return `${value} ${copy.historyAcquisitionsLabel}`;
        }
      },
      marker: {
        show: false
      }
    },
    states: {
      hover: {
        filter: {
          type: "none"
        }
      },
      active: {
        allowMultipleDataPointsSelection: false,
        filter: {
          type: "none"
        }
      }
    },
    legend: {
      show: false
    }
  };
}

function renderHistoryCharts({ history, selectedYear, selectedEntry, selectedMonth, monthlyBreakdown, copy }) {
  destroyHistoryCharts();

  const ApexChartsCtor = window.ApexCharts;
  if (typeof ApexChartsCtor !== "function") return;

  const yearTarget = elements.historyPageContent?.querySelector("#history-year-chart");
  const monthTarget = elements.historyPageContent?.querySelector("#history-month-chart");

  if (yearTarget && history.years.length) {
    const yearEntries = history.years.map((entry) => ({ count: entry.count }));
    const yearLabels = history.years.map((entry) => String(entry.year));
    const selectedIndex = history.years.findIndex((entry) => entry.year === selectedYear);
    historyCharts.yearly = new ApexChartsCtor(
      yearTarget,
      buildHistoryChartOptions({
        entries: yearEntries,
        labels: yearLabels,
        longLabels: yearLabels,
        selectedIndex,
        height: 320,
        mode: state.historyChartMode,
        interactive: true,
        onSelect(dataPointIndex) {
          const nextYear = history.years[dataPointIndex]?.year;
          if (Number.isFinite(nextYear)) {
            setHistorySelectedYear(nextYear);
          }
        },
        copy
      })
    );
    historyCharts.yearly.render();
  }

  if (monthTarget && selectedEntry) {
    const monthLabels = monthlyBreakdown.months.map((entry) => formatMonthNumber(entry.month, "short"));
    const monthLongLabels = monthlyBreakdown.months.map((entry) => formatMonthNumber(entry.month, "long"));
    const selectedIndex = monthlyBreakdown.months.findIndex((entry) => entry.month === selectedMonth);
    const highlightIndex = monthlyBreakdown.months.findIndex((entry) => entry.month === monthlyBreakdown.peakMonth);
    historyCharts.monthly = new ApexChartsCtor(
      monthTarget,
      buildHistoryChartOptions({
        entries: monthlyBreakdown.months.map((entry) => ({ count: entry.count })),
        labels: monthLabels,
        longLabels: monthLongLabels,
        selectedIndex,
        highlightIndex,
        height: 280,
        mode: state.historyChartMode,
        interactive: true,
        onSelect(dataPointIndex) {
          const nextMonth = monthlyBreakdown.months[dataPointIndex]?.month;
          if (Number.isFinite(nextMonth)) {
            setHistorySelectedMonth(nextMonth);
          }
        },
        copy
      })
    );
    historyCharts.monthly.render();
  }
}

function ensureValidHistorySelection(history) {
  const availableYears = new Set((history?.years || []).map((entry) => entry.year));
  if (!availableYears.size) {
    state.historySelectedYear = null;
    state.historySelectedMonth = null;
    return null;
  }
  if (availableYears.has(state.historySelectedYear)) {
    return state.historySelectedYear;
  }
  const fallbackYear = history.years[history.years.length - 1].year;
  state.historySelectedYear = fallbackYear;
  return fallbackYear;
}

function renderAcquisitionHistoryPage() {
  if (!elements.historyPageContent) return;

  const copy = translations[state.language];
  const history = getAcquisitionHistory(state.historyScope);
  const globalHistory = getAcquisitionHistory("all");
  const summary = getAcquisitionHistorySummary(globalHistory);
  const insights = getAcquisitionHistoryInsights(globalHistory);
  const selectedYear = ensureValidHistorySelection(history);
  const selectedEntry = history.years.find((entry) => entry.year === selectedYear) || null;
  const monthlyBreakdown = getMonthlyAcquisitionBreakdown(selectedEntry);
  const selectedMonthEntry = monthlyBreakdown.months.find((entry) => entry.month === state.historySelectedMonth) || null;
  const listGames = selectedMonthEntry ? selectedMonthEntry.games : selectedEntry?.games || [];
  const listHeading = selectedEntry
    ? state.historySelectedMonth
      ? `${selectedEntry.year} · ${formatMonthNumber(state.historySelectedMonth, "long")}`
      : String(selectedEntry.year)
    : copy.historySelectedYearFallback;
  const listEmptyLabel = state.historySelectedMonth ? copy.historyListEmptyMonth : copy.historyListEmpty;
  const rangeLabel = summary.firstYear && summary.lastYear
    ? summary.firstYear === summary.lastYear
      ? String(summary.firstYear)
      : `${summary.firstYear}-${summary.lastYear}`
    : copy.notAvailable;
  const peakLabel = summary.peakYear ? `${summary.peakYear} (${summary.peakCount})` : copy.notAvailable;
  const stillOwnedLabel = globalHistory.datedCount
    ? `${Math.round((insights.stillOwnedCount / globalHistory.datedCount) * 100)}%`
    : copy.notAvailable;
  const averageRatingRounded = insights.averageRating ? Math.round(insights.averageRating * 10) / 10 : 0;
  const averageRatingLabel = averageRatingRounded
    ? `${averageRatingRounded}`.replace(".", state.language === "es" ? "," : ".")
    : copy.notAvailable;
  const expansionMixLabel = globalHistory.datedCount
    ? `${Math.round((insights.expansionCount / globalHistory.datedCount) * 100)}%`
    : copy.notAvailable;
  const coverageSummary = formatTemplate(copy.historyCoverageSummary, {
    dated: String(history.datedCount),
    total: String(history.totalScopeCount)
  });

  elements.historyPageContent.innerHTML = `
    <div class="history-page">
      <div class="section-heading">
        <div>
          <p class="eyebrow">${escapeHtml(copy.historyEyebrow)}</p>
          <h2 id="history-title" tabindex="-1">${escapeHtml(copy.historyTitle)}</h2>
          <p>${escapeHtml(copy.historyBody)}</p>
        </div>
        <div class="section-heading__actions">
          <div class="history-scope-picker">
            <span class="history-scope-picker__label">${escapeHtml(copy.historyScopeLabel)}</span>
            <div class="segmented-control segmented-control--compact" role="group" aria-label="${escapeAttribute(copy.historyScopeLabel)}">
              ${[
                ["owned", copy.historyScopeOwned],
                ["archive", copy.historyScopeArchive],
                ["all", copy.historyScopeAll]
              ]
                .map(
                  ([value, label]) => `
                    <button
                      class="segment-button ${state.historyScope === value ? "is-active" : ""}"
                      data-history-scope="${escapeAttribute(value)}"
                      type="button"
                      aria-pressed="${state.historyScope === value ? "true" : "false"}"
                    >
                      ${escapeHtml(label)}
                    </button>
                  `
                )
                .join("")}
            </div>
          </div>
        </div>
      </div>

      <div class="history-kpis">
        ${historyKpiCard(copy.historyMetricRecorded, `${globalHistory.datedCount}/${globalHistory.totalScopeCount}`)}
        ${historyKpiCard(copy.historyMetricRange, rangeLabel)}
        ${historyKpiCard(copy.historyMetricPeak, peakLabel)}
        ${historyKpiCard(copy.historyMetricStillOwned, stillOwnedLabel, formatTemplate(copy.historyMetricStillOwnedSuffix, { count: String(insights.stillOwnedCount), total: String(globalHistory.datedCount) }))}
        ${historyKpiCard(copy.historyMetricAverageRating, averageRatingLabel, formatTemplate(copy.historyMetricAverageRatingSuffix, { count: String(insights.averageRatingSamples) }))}
        ${historyKpiCard(copy.historyMetricExpansionMix, expansionMixLabel, formatTemplate(copy.historyMetricExpansionMixSuffix, { expansions: String(insights.expansionCount), base: String(insights.baseCount) }))}
      </div>

      <article class="info-card history-card history-insights-card">
        <div class="history-insights-card__header">
          <div>
            <p class="eyebrow">${escapeHtml(copy.historyInsightsEyebrow)}</p>
            <h3>${escapeHtml(copy.historyInsightsTitle)}</h3>
          </div>
        </div>
        <div class="history-insights-grid">
          ${historyInsightCard(
            copy.historyInsightTopMonth,
            insights.topMonthKey ? formatMonthKey(insights.topMonthKey) : copy.notAvailable,
            insights.topMonthCount ? `${insights.topMonthCount} ${copy.historyAcquisitionsLabel}` : copy.notAvailable
          )}
          ${historyInsightCard(
            copy.historyInsightLongestGap,
            insights.longestGapFrom && insights.longestGapTo ? `${formatAcquisitionDate(insights.longestGapFrom)} - ${formatAcquisitionDate(insights.longestGapTo)}` : copy.notAvailable,
            insights.longestGapDays
              ? formatTemplate(copy.historyInsightGapSuffix, { days: String(insights.longestGapDays) })
              : copy.notAvailable
          )}
          ${historyInsightCard(
            copy.historyInsightBestStreak,
            insights.bestStreakStart && insights.bestStreakEnd ? `${formatAcquisitionDate(insights.bestStreakStart)} - ${formatAcquisitionDate(insights.bestStreakEnd)}` : copy.notAvailable,
            insights.bestStreakCount <= 1
              ? copy.historyInsightNoStreak
              : formatTemplate(copy.historyInsightStreakSuffixPlural, { count: String(insights.bestStreakCount) })
          )}
          ${historyInsightCard(
            copy.historyInsightTopMechanic,
            insights.topMechanic || copy.notAvailable,
            insights.topMechanicCount ? formatTemplate(copy.historyInsightCountSuffix, { count: String(insights.topMechanicCount) }) : copy.notAvailable
          )}
          ${historyInsightCard(
            copy.historyInsightTopCategory,
            insights.topCategory || copy.notAvailable,
            insights.topCategoryCount ? formatTemplate(copy.historyInsightCountSuffix, { count: String(insights.topCategoryCount) }) : copy.notAvailable
          )}
        </div>
      </article>

      <div class="history-layout">
        <div class="history-main-column">
          <article class="info-card history-card history-chart-card">
            <p class="eyebrow">${escapeHtml(copy.historyChartEyebrow)}</p>
            <div class="history-chart-card__header">
              <div>
                <h3>${escapeHtml(copy.historyChartTitle)}</h3>
                <p>${escapeHtml(copy.historyChartBody)}</p>
              </div>
              <div class="history-chart-card__side">
                <div class="history-chart-mode-control">
                  <span class="sr-only">${escapeHtml(copy.historyChartModeLabel)}</span>
                  <div class="segmented-control segmented-control--compact history-chart-mode-control__group" role="group" aria-label="${escapeAttribute(copy.historyChartModeLabel)}">
                    ${[
                      ["bar", copy.historyChartModeBar, "chartBar"],
                      ["line", copy.historyChartModeLine, "chartLine"]
                    ]
                      .map(
                        ([value, label, icon]) => `
                          <button
                            class="segment-button history-chart-mode-button ${state.historyChartMode === value ? "is-active" : ""}"
                            data-history-chart-mode="${escapeAttribute(value)}"
                            type="button"
                            aria-pressed="${state.historyChartMode === value ? "true" : "false"}"
                            aria-label="${escapeAttribute(label)}"
                            title="${escapeAttribute(label)}"
                          >
                            ${iconMarkup(icon, "history-chart-mode-button__icon")}
                          </button>
                        `
                      )
                      .join("")}
                  </div>
                </div>
                <div class="history-chart-card__legend">
                  <span>${escapeHtml(copy.historySelectedYearLabel)}</span>
                  <strong>${escapeHtml(selectedEntry ? String(selectedEntry.year) : copy.historySelectedYearFallback)}</strong>
                  <small>${escapeHtml(
                    selectedEntry
                      ? `${selectedEntry.count} ${copy.historyAcquisitionsLabel}`
                      : copy.historyBarHint
                  )}</small>
                </div>
              </div>
            </div>
            ${
              history.years.length
                ? `
                  <div class="history-chart" data-chart-mode="${escapeAttribute(state.historyChartMode)}" aria-label="${escapeAttribute(copy.historyChartTitle)}">
                    <div class="history-chart__canvas" id="history-year-chart"></div>
                    <div class="sr-only" id="history-year-selector" aria-hidden="true">
                      ${history.years
                        .map(
                          (entry) => `
                            <button
                              data-history-year="${escapeAttribute(entry.year)}"
                              type="button"
                              aria-label="${escapeAttribute(`${entry.year}: ${entry.count} ${copy.historyAcquisitionsLabel}`)}"
                            >
                              ${escapeHtml(String(entry.year))}
                            </button>
                          `
                        )
                        .join("")}
                    </div>
                  </div>
                  <p class="history-chart__hint">${escapeHtml(state.historyChartMode === "line" ? copy.historyLineHint : copy.historyBarHint)}</p>
                `
                : `
                  <div class="history-empty-state">
                    <h3>${escapeHtml(copy.historyEmptyTitle)}</h3>
                    <p>${escapeHtml(copy.historyEmptyBody)}</p>
                  </div>
                `
            }
          </article>

          <article class="info-card history-card history-month-chart-card">
            <p class="eyebrow">${escapeHtml(copy.historyMonthChartEyebrow)}</p>
            <div class="history-chart-card__header">
              <div>
                <h3>${escapeHtml(copy.historyMonthChartTitle)}</h3>
                <p>${escapeHtml(copy.historyMonthChartBody)}</p>
              </div>
              <div class="history-chart-card__legend">
                <span>${escapeHtml(state.historySelectedMonth ? copy.historySelectedMonthLabel : copy.historyMonthChartPeak)}</span>
                <strong>${escapeHtml(
                  state.historySelectedMonth
                    ? formatMonthNumber(state.historySelectedMonth, "long")
                    : monthlyBreakdown.peakMonth
                      ? formatMonthNumber(monthlyBreakdown.peakMonth, "long")
                      : copy.notAvailable
                )}</strong>
                <small>${escapeHtml(
                  state.historySelectedMonth
                    ? selectedMonthEntry
                      ? `${selectedMonthEntry.count} ${copy.historyAcquisitionsLabel}`
                      : copy.historyMonthChartEmpty
                    : monthlyBreakdown.peakCount
                      ? `${monthlyBreakdown.peakCount} ${copy.historyAcquisitionsLabel}`
                      : copy.historyMonthChartEmpty
                )}</small>
              </div>
            </div>
            ${
              selectedEntry
                ? `
                  <div class="history-month-chart" data-chart-mode="${escapeAttribute(state.historyChartMode)}" aria-label="${escapeAttribute(`${copy.historyMonthChartTitle} ${selectedEntry.year}`)}">
                    <div class="history-month-chart__canvas" id="history-month-chart"></div>
                    <div class="sr-only" id="history-month-selector" aria-hidden="true">
                      ${monthlyBreakdown.months
                        .map(
                          (entry) => `
                            <button
                              data-history-month="${escapeAttribute(entry.month)}"
                              type="button"
                              aria-label="${escapeAttribute(`${formatMonthNumber(entry.month, "long")}: ${entry.count} ${copy.historyAcquisitionsLabel}`)}"
                            >
                              ${escapeHtml(formatMonthNumber(entry.month, "long"))}
                            </button>
                          `
                        )
                        .join("")}
                    </div>
                  </div>
                  <p class="history-chart__hint">${escapeHtml(`${state.historyChartMode === "line" ? copy.historyMonthLineHint : copy.historyMonthBarHint} ${copy.historyMonthSelectionHint}`)}</p>
                `
                : `
                  <div class="history-empty-state">
                    <h3>${escapeHtml(copy.historyMonthChartTitle)}</h3>
                    <p>${escapeHtml(copy.historyMonthChartEmpty)}</p>
                  </div>
                `
            }
          </article>
        </div>

        <aside class="history-sidebar">
          <article class="info-card history-card">
            <p class="eyebrow">${escapeHtml(copy.historyCoverageTitle)}</p>
            <h3>${escapeHtml(getHistoryScopeLabel(state.historyScope))}</h3>
            <p>${escapeHtml(copy.historyCoverageBody)}</p>
            <p class="history-coverage-note">${escapeHtml(coverageSummary)}</p>
          </article>

          <article class="info-card history-card history-list-card">
            <p class="eyebrow">${escapeHtml(copy.historyListTitle)}</p>
            <h3>${escapeHtml(listHeading)}</h3>
            <div class="history-detail-list">
              ${
                listGames.length
                  ? listGames
                    .map(
                      (game) => `
                        <button class="history-detail-item" data-history-game-id="${escapeAttribute(game.id)}" type="button">
                          <div class="game-card__art history-detail-item__cover" id="history-detail-cover-${escapeAttribute(game.id)}"></div>
                          <div class="history-detail-item__body">
                            <div class="history-detail-item__header">
                              <strong>${escapeHtml(getDisplayName(game))}</strong>
                              <span class="history-detail-item__date">${escapeHtml(formatAcquisitionDate(game.acquisitionDate))}</span>
                            </div>
                            <div class="detail-meta">
                              ${metaPill("players", formatPlayers(game))}
                              ${metaPill("time", formatPlayTime(game))}
                            </div>
                          </div>
                        </button>
                      `
                    )
                    .join("")
                  : `<p class="history-list-empty">${escapeHtml(listEmptyLabel)}</p>`
              }
            </div>
          </article>
        </aside>
      </div>
    </div>
  `;

  elements.historyPageContent.querySelectorAll("[data-history-scope]").forEach((button) => {
    button.addEventListener("click", () => setHistoryScope(button.dataset.historyScope));
  });
  elements.historyPageContent.querySelectorAll("[data-history-chart-mode]").forEach((button) => {
    button.addEventListener("click", () => setHistoryChartMode(button.dataset.historyChartMode));
  });
  elements.historyPageContent.querySelectorAll("[data-history-year]").forEach((button) => {
    button.addEventListener("click", () => setHistorySelectedYear(button.dataset.historyYear));
  });
  elements.historyPageContent.querySelectorAll("[data-history-month]").forEach((button) => {
    button.addEventListener("click", () => setHistorySelectedMonth(button.dataset.historyMonth));
  });
  elements.historyPageContent.querySelectorAll("[data-history-game-id]").forEach((button) => {
    button.addEventListener("click", () => {
      const game = getGameById(Number(button.dataset.historyGameId));
      if (game) openDetails(game);
    });
  });

  (selectedEntry?.games || []).forEach((game) => {
    const cover = elements.historyPageContent.querySelector(`#history-detail-cover-${CSS.escape(String(game.id))}`);
    if (cover) injectCover(cover, game, 128);
  });

  renderHistoryCharts({
    history,
    selectedYear,
    selectedEntry,
    selectedMonth: state.historySelectedMonth,
    monthlyBreakdown,
    copy
  });
}

function historyKpiCard(label, value, note = "") {
  return `
    <article class="history-kpi-card">
      <span>${escapeHtml(label)}</span>
      <strong>${escapeHtml(value)}</strong>
      ${note ? `<small>${escapeHtml(note)}</small>` : ""}
    </article>
  `;
}

function historyInsightCard(label, value, note) {
  return `
    <article class="history-insight-card">
      <span>${escapeHtml(label)}</span>
      <strong>${escapeHtml(value)}</strong>
      <small>${escapeHtml(note)}</small>
    </article>
  `;
}

function renderResultsSummary() {
  const copy = translations[state.language];
  const count = state.filteredGames.length;
  const label = count === 1 ? copy.resultsSingle : copy.resultsPlural;
  elements.resultsCount.textContent = `${count} ${label}`;
  const action = formatTemplate(count === 1 ? copy.showFilterResult : copy.showFilterResults, { count });
  if (elements.showFilterResults.textContent !== action) {
    elements.showFilterResults.textContent = action;
    if (elements.filtersDialog.open) elements.filterResultsStatus.textContent = action;
  }
}

function renderActiveFilters() {
  const copy = translations[state.language];
  const tags = [];
  const search = state.filters.search.trim();
  if (search) tags.push({ key: "search", icon: "search", label: copy.filterSearch, value: search });
  if (state.filters.players) tags.push({ key: "players", icon: "players", label: copy.filterPlayers, value: state.filters.players });
  if (Array.isArray(state.filters.duration)) state.filters.duration.forEach((value) => tags.push({ key: "duration", icon: "time", label: copy.filterDuration, value: getFilterValueLabel("duration", value), filterValue: value }));
  if (Array.isArray(state.filters.weight)) state.filters.weight.forEach((value) => tags.push({ key: "weight", icon: "weight", label: copy.filterWeight, value: getFilterValueLabel("weight", value), filterValue: value }));
  if (state.filters.physicalLanguage) tags.push({ key: "physicalLanguage", icon: "language", label: copy.filterPhysicalLanguage, value: labelForPhysicalLanguage(state.filters.physicalLanguage) });
  if (state.filters.bestPlayers) tags.push({ key: "bestPlayers", icon: "players", label: copy.filterBestPlayers, value: state.filters.bestPlayers === "5" ? "5+" : getFilterValueLabel("bestPlayers", state.filters.bestPlayers) });
  if (state.filters.age) tags.push({ key: "age", icon: "age", label: copy.filterAge, value: getFilterValueLabel("age", state.filters.age) });
  if (state.filters.recommendation) tags.push({ key: "recommendation", icon: getRecommendationIconKey(state.filters.recommendation), label: copy.recommendTitle, value: getFilterValueLabel("recommendation", state.filters.recommendation) });
  if (state.filters.category) tags.push({ key: "category", icon: "search", label: copy.filterCategory, value: getTagLabel(state.filters.category) });
  if (state.filters.mechanic) tags.push({ key: "mechanic", icon: "search", label: copy.filterMechanic, value: getTagLabel(state.filters.mechanic) });
  const hasFilters = tags.length > 0;
  elements.activeFilters.innerHTML = `
    <div class="active-filters__content">
      <p class="active-filters__title">${escapeHtml(copy.activeFiltersTitle)}</p>
      <div class="active-filters__list">
        ${hasFilters
          ? tags.map(({ key, icon, label, value, filterValue = "" }) => {
            const removeLabel = `${copy.removeFilter}: ${label}: ${value}`;
            return `<button class="chip chip--with-icon chip--removable" type="button" data-remove-filter="${escapeAttribute(key)}" data-remove-filter-value="${escapeAttribute(filterValue)}" title="${escapeAttribute(removeLabel)}" aria-label="${escapeAttribute(removeLabel)}">${iconMarkup(icon, "chip__icon")}<span>${escapeHtml(label)}: ${escapeHtml(String(value))}</span>${iconMarkup("close", "chip__remove-icon")}</button>`;
          }).join("")
          : `<span class="active-filters__empty">${escapeHtml(copy.activeFiltersEmpty)}</span>`}
      </div>
    </div>
    <button
      class="button button--ghost button--small active-filters__reset"
      type="button"
      data-reset-filters
      title="${escapeAttribute(copy.resetFilters)}"
      aria-label="${escapeAttribute(copy.resetFilters)}"
      ${hasFilters ? "" : "disabled"}
    >
      ${icons.broom}
    </button>
  `;
}

function renderGames() {
  elements.gamesGrid.innerHTML = "";
  const isEmpty = !state.filteredGames.length;
  elements.emptyState.classList.toggle("hidden", !isEmpty);
  if (isEmpty) {
    elements.emptyStateActions.innerHTML = state.activePage === "browse"
      ? renderFilterRecovery((games) => games.length)
      : `<p>${escapeHtml(translations[state.language].emptyBody)}</p>`;
    return;
  }
  elements.emptyStateActions.replaceChildren();

  const fragment = document.createDocumentFragment();
  const isListView = state.filters.view === "list";
  state.filteredGames.forEach((game) => {
    const node = elements.cardTemplate.content.firstElementChild.cloneNode(true);
    const button = node.querySelector(".game-card__button");
    const art = node.querySelector(".game-card__art");
    const badge = node.querySelector(".game-card__badge");
    const flag = node.querySelector(".game-card__flag");
    const displayName = getDisplayName(game);
    node.classList.toggle("game-card--list", isListView);
    node.classList.toggle("game-card--new", game.isNew);
    node.querySelector(".game-card__title").textContent = displayName;
    node.querySelector(".game-card__subtitle").textContent = buildCardSubtitle(game);
    flag.textContent = translations[state.language].newTag;
    flag.classList.toggle("hidden", !game.isNew);
    badge.textContent = game.averageRating ? game.averageRating.toFixed(1) : "n/a";
    badge.dataset.rating = typeof game.averageRating === "number" && Number.isFinite(game.averageRating)
      ? String(game.averageRating)
      : "";
    applyScoreBadgeStyle(badge, game.averageRating);
    art.dataset.initials = getInitials(displayName);
    injectCover(art, game, 220);
    node.querySelector(".game-card__meta").innerHTML = [
      metaPill("players", formatPlayers(game, { explainExpansions: true })),
      metaPill("time", formatPlayTime(game)),
      metaPill("weight", labelForWeightBand(game.weightBand)),
      metaPill("age", game.ageText || translations[state.language].notAvailable)
    ].join("");
    button.addEventListener("click", () => openDetails(game));
    fragment.append(node);
  });
  elements.gamesGrid.append(fragment);
  observeGameCards();
  scheduleMasonryLayout();
}

function scheduleMasonryLayout() {
  if (masonryLayoutFrame) {
    window.cancelAnimationFrame(masonryLayoutFrame);
  }
  masonryLayoutFrame = window.requestAnimationFrame(() => {
    masonryLayoutFrame = 0;
    applyMasonryLayout();
  });
}

function observeGameCards() {
  if (typeof ResizeObserver !== "function") return;
  if (!gameCardResizeObserver) {
    gameCardResizeObserver = new ResizeObserver(() => {
      scheduleMasonryLayout();
    });
  }
  gameCardResizeObserver.disconnect();
  if (state.filters.view === "list") return;
  elements.gamesGrid.querySelectorAll(".game-card__button").forEach((card) => {
    gameCardResizeObserver.observe(card);
  });
}

function applyMasonryLayout() {
  if (!elements.gamesGrid) return;
  const cards = elements.gamesGrid.querySelectorAll(".game-card");
  if (state.filters.view === "list") {
    cards.forEach((card) => {
      card.style.gridRowEnd = "";
    });
    return;
  }

  const gridStyles = window.getComputedStyle(elements.gamesGrid);
  const rowHeight = parseFloat(gridStyles.getPropertyValue("grid-auto-rows"));
  const gap = parseFloat(gridStyles.getPropertyValue("gap"));
  if (!rowHeight) return;

  cards.forEach((card) => {
    const content = card.querySelector(".game-card__button");
    if (!content) return;
    const span = Math.max(1, Math.ceil((content.getBoundingClientRect().height + gap) / (rowHeight + gap)));
    card.style.gridRowEnd = `span ${span}`;
  });
}

function buildCardSubtitle(game) {
  const bits = [];
  if (game.yearPublished) bits.push(String(game.yearPublished));
  if (isExpansionGame(game)) bits.push(buildDetailSubtitle(game));
  return bits.join(" - ");
}

function buildDetailSubtitle(game) {
  const bits = [];
  if (isExpansionGame(game)) bits.push(translations[state.language].expansion);
  const requiredBase = getRequiredBaseGame(game);
  if (requiredBase) bits.push(`${translations[state.language].expansionRequiresBase}: ${getDisplayName(requiredBase)}`);
  else if (game.requiresGameName) bits.push(`${translations[state.language].expansionRequiresBase}: ${game.requiresGameName}`);
  return bits.join(" - ");
}

function buildDetailSubtitleMarkup(game, secondaryName = "") {
  const parts = [];
  if (secondaryName) parts.push(escapeHtml(secondaryName));
  if (isExpansionGame(game)) {
    parts.push(escapeHtml(translations[state.language].expansion));
    const requiredBase = getRequiredBaseGame(game);
    if (requiredBase) {
      parts.push(
        `${escapeHtml(translations[state.language].expansionRequiresBase)}: ` +
          `<button class="detail-subtitle__link" type="button" data-base-game-id="${escapeAttribute(requiredBase.id)}">` +
          `${escapeHtml(getDisplayName(requiredBase))}` +
          `</button>`
      );
    } else if (game.requiresGameName) {
      parts.push(`${escapeHtml(translations[state.language].expansionRequiresBase)}: <strong>${escapeHtml(game.requiresGameName)}</strong>`);
    }
  }
  return parts.join(" - ");
}

function metaPill(icon, label) {
  return `<span class="meta-pill${icon === "players" ? " meta-pill--players" : ""}">${icons[icon]}<span>${escapeHtml(label)}</span></span>`;
}

function getDisplayTags(game, options = {}) {
  const { compact = false } = options;
  const list = [];
  const bestPlayers = toPlayerArray(game.bestPlayers);
  const tags = Array.isArray(game.tags) ? game.tags : [];
  if (isExpansionGame(game)) list.push(translations[state.language].expansion);
  if (game.isNew) list.push(translations[state.language].newTag);
  if (bestPlayers.length) list.push(formatBestPlayersTag(bestPlayers));
  if (tags.includes("teaching-friendly")) list.push(translations[state.language].recTeach);
  if (tags.includes("solo")) list.push(translations[state.language].recSolo);
  return list.slice(0, compact ? 2 : 3);
}

function getDetailTags(game) {
  const list = [];
  const bestPlayers = toPlayerArray(game.bestPlayers);
  const tags = Array.isArray(game.tags) ? game.tags : [];
  const copy = translations[state.language];
  if (isExpansionGame(game)) list.push({ label: copy.expansion });
  if (game.isNew) list.push({ label: copy.newTag });
  if (bestPlayers.length) {
    list.push({
      label: formatBestPlayersTag(bestPlayers),
      filterKey: bestPlayers.length === 1 ? "bestPlayers" : "",
      filterValue: bestPlayers.length === 1 ? String(bestPlayers[0]) : "",
      filterLabel: copy.filterBestPlayers
    });
  }
  if (tags.includes("teaching-friendly")) {
    list.push({ label: copy.recTeach, filterKey: "recommendation", filterValue: "teach", filterLabel: copy.recommendTitle });
  }
  if (tags.includes("solo")) {
    list.push({ label: copy.recSolo, filterKey: "recommendation", filterValue: "solo", filterLabel: copy.recommendTitle });
  }
  (game.categories || []).forEach((label) => list.push({ label: getTagLabel(label), filterKey: "category", filterValue: label, filterLabel: copy.filterCategory }));
  (game.mechanics || []).forEach((label) => list.push({ label: getTagLabel(label), filterKey: "mechanic", filterValue: label, filterLabel: copy.filterMechanic }));
  return list.slice(0, 10);
}

function renderDetailTag(tag) {
  if (!tag.filterKey || !tag.filterValue) {
    return `<span class="tag">${escapeHtml(tag.label)}</span>`;
  }
  const actionLabel = `${tag.filterLabel}: ${tag.label}`;
  return `<button class="tag tag--interactive" type="button" data-detail-filter-key="${escapeAttribute(tag.filterKey)}" data-detail-filter-value="${escapeAttribute(tag.filterValue)}" aria-label="${escapeAttribute(actionLabel)}" title="${escapeAttribute(actionLabel)}">${escapeHtml(tag.label)}</button>`;
}

function getLocalizedContentValue(node, language = state.language) {
  if (typeof node === "string") {
    return language === "en" ? node : "";
  }
  if (!node || typeof node !== "object") return "";
  const preferred = typeof node[language] === "string" ? node[language].trim() : "";
  if (preferred) return preferred;
  const english = typeof node.en === "string" ? node.en.trim() : "";
  if (english) return english;
  return typeof node.es === "string" ? node.es.trim() : "";
}

function getGameContent(game, preferredField = "summary") {
  if (game.notes) return game.notes;
  const primary = getLocalizedContentValue(game[preferredField]);
  if (primary) return primary;
  const alternateField = preferredField === "summary" ? "description" : "summary";
  return getLocalizedContentValue(game[alternateField]);
}

function renderDetailParagraphs(text, fallback) {
  const source = typeof text === "string" ? text.trim() : "";
  const paragraphs = (source || fallback)
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
  return paragraphs.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join("");
}

function syncDetailsDialogState() {
  const game = getGameById(state.activeDetailGameId);
  if (game) {
    openDetails(game, { syncRoute: false });
    return;
  }
  if (elements.detailsDialog?.open || elements.detailsDialog?.hasAttribute("open")) {
    closeDetails({ syncRoute: false });
  }
}

function closeDetails(options = {}) {
  const {
    syncRoute = true,
    replace = false
  } = options;
  state.activeDetailGameId = null;
  window.clearTimeout(detailShareFeedbackTimer);
  detailShareFeedbackTimer = null;
  if (elements.detailsDialog?.open) {
    elements.detailsDialog.close();
  } else if (elements.detailsDialog?.hasAttribute("open")) {
    elements.detailsDialog.removeAttribute("open");
    elements.detailsDialog.classList.remove("is-visible", "is-entering");
    elements.detailsContent.dataset.gameId = "";
    unlockBodyScroll();
  }
  if (syncRoute) writeRouteFromState({ replace });
}

function openDetailFilter(key, value) {
  if (!key || !value) return;
  const page = state.lastWorkspacePage === "archive" ? "archive" : "browse";
  closeDetails({ syncRoute: false });
  state.filters = {
    ...getDefaultFilters(page === "archive" ? "archive" : "owned"),
    [key]: value
  };
  setActivePage(page, { syncRoute: false });
  writeRouteFromState();
}

function openDetails(game, options = {}) {
  const {
    syncRoute = true,
    replace = false
  } = options;
  state.activeDetailGameId = game.id;
  const copy = translations[state.language];
  const displayName = getDisplayName(game);
  const secondaryName = getSecondaryName(game);
  const detailSubtitle = buildDetailSubtitleMarkup(game, secondaryName);
  const heroBadges = [game.own ? copy.owned : copy.prevOwned].concat(getDisplayTags(game, { compact: true })).slice(0, 3);
  const tags = getDetailTags(game);
  const linkedExpansions = getExpansionGames(game);
  const rulesGuide = getRulesGuide(game);
  const content = getGameContent(game, "summary");
  const linkedExpansionsMarkup = linkedExpansions.length
    ? `
        <div class="expansion-list">
          ${linkedExpansions
            .map(
              (expansion) => `
                <button class="expansion-card" type="button" data-expansion-id="${escapeAttribute(expansion.id)}">
                  <strong>${escapeHtml(getDisplayName(expansion))}</strong>
                  <span>${escapeHtml(buildExpansionSummary(expansion))}</span>
                </button>
              `
            )
            .join("")}
        </div>
      `
    : `<p>${escapeHtml(copy.expansionsEmpty)}</p>`;

  elements.detailsContent.innerHTML = `
    <div class="detail-layout">
      <div class="detail-media-column">
        <div class="detail-cover" id="detail-cover"></div>
        <div class="detail-aside">
          <div class="detail-aside-metrics">
            ${detailAsideMetric(copy.ranking, game.rank ? `#${game.rank}` : copy.notAvailable)}
            ${detailAsideMetric(copy.averageRating, game.averageRating ? game.averageRating.toFixed(2) : copy.notAvailable)}
          </div>
          <div class="detail-actions detail-actions--aside">
            ${
              rulesGuide
                ? `<a class="button button--primary" href="${escapeAttribute(rulesGuide.url)}">${renderIconLabel(copy.openRules, "rules")}</a>`
                : ""
            }
            <a class="button button--ghost button--external" href="${escapeAttribute(game.bggUrl)}" target="_blank" rel="noreferrer">${renderIconLabel(copy.openBgg, "external")}</a>
          </div>
          <div class="detail-tags detail-tags--soft">${tags.map(renderDetailTag).join("")}</div>
        </div>
      </div>
      <div class="detail-copy">
        <div class="detail-hero" id="detail-hero">
          <div class="detail-hero-copy">
            <div class="detail-heading">
              <p class="eyebrow detail-eyebrow">${escapeHtml(game.yearPublished ? String(game.yearPublished) : copy.notAvailable)}</p>
              <div class="detail-title-row">
                <h2 id="detail-title">${escapeHtml(displayName)}</h2>
                <button
                  class="button button--ghost detail-share-button"
                  type="button"
                  data-detail-share
                  data-default-label="${escapeAttribute(copy.shareGame)}"
                  aria-label="${escapeAttribute(copy.shareGame)}"
                  title="${escapeAttribute(copy.shareGame)}"
                >
                  ${iconMarkup("share", "inline-icon-label__icon")}
                </button>
              </div>
              ${detailSubtitle ? `<p class="detail-subtitle">${detailSubtitle}</p>` : ""}
            </div>
            <div class="detail-hero-badges">
              ${heroBadges.map((label) => `<span class="detail-badge">${escapeHtml(label)}</span>`).join("")}
            </div>
          </div>
          <div class="detail-summary-row detail-meta" id="detail-summary-row">
            ${metaPill("players", formatPlayers(game, { explainExpansions: true }))}
            ${metaPill("time", formatPlayTime(game))}
            ${metaPill("weight", `${copy.weightLabel}: ${game.avgWeight ? game.avgWeight.toFixed(2) : copy.notAvailable}`)}
            ${metaPill("age", `${copy.ageText}: ${game.ageText || copy.notAvailable}`)}
            ${metaPill("language", formatPhysicalLanguages(game))}
          </div>
        </div>
        <div class="detail-section detail-section--facts">
          <h3>${escapeHtml(copy.detailQuickFacts)}</h3>
          <div class="detail-grid detail-grid--facts" id="detail-quick-facts">
            ${detailKv(copy.languageDependence, labelForLanguageKey(game.languageKey || "unknown"))}
            ${detailKv(copy.recommendedAt, game.recommendedPlayers.length ? joinPlayers(game.recommendedPlayers) : copy.notAvailable)}
            ${detailKv(copy.bestAt, game.bestPlayers.length ? joinPlayers(game.bestPlayers) : copy.notAvailable)}
          </div>
        </div>
        <div class="detail-section detail-section--content">
          <h3>${escapeHtml(copy.content)}</h3>
          <div class="detail-prose">
            ${renderDetailParagraphs(content, copy.notAvailable)}
          </div>
        </div>
        ${
          linkedExpansions.length
            ? `
        <div class="detail-section detail-section--expansions">
          <h3>${escapeHtml(copy.expansionsTitle)}</h3>
          ${linkedExpansionsMarkup}
        </div>
        `
            : ""
        }
      </div>
    </div>
  `;
  elements.detailsContent.dataset.gameId = String(game.id);

  injectCover(document.querySelector("#detail-cover"), game, 420);
  elements.detailsContent.querySelectorAll("[data-expansion-id]").forEach((button) => {
    button.addEventListener("click", () => {
      const expansion = findGameById(Number(button.dataset.expansionId));
      if (expansion) openDetails(expansion);
    });
  });
  elements.detailsContent.querySelectorAll("[data-base-game-id]").forEach((button) => {
    button.addEventListener("click", () => {
      const baseGame = findGameById(Number(button.dataset.baseGameId));
      if (baseGame) openDetails(baseGame);
    });
  });
  elements.detailsContent.querySelectorAll("[data-detail-filter-key]").forEach((button) => {
    button.addEventListener("click", () => {
      openDetailFilter(button.dataset.detailFilterKey, button.dataset.detailFilterValue);
    });
  });
  elements.detailsContent.querySelector("[data-detail-share]")?.addEventListener("click", async (event) => {
    await shareDetailGame(game, event.currentTarget);
  });

  if (!elements.detailsDialog.open && !elements.detailsDialog.hasAttribute("open")) {
    lockBodyScroll();
    if (ensureDetailsDialogOpen()) {
      if (!syncRoute && document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      animateDetailsDialogIn();
    }
  }
  if (syncRoute) writeRouteFromState({ replace });
}

function detailKv(label, value) {
  return `<div class="detail-kv"><strong>${escapeHtml(label)}</strong><span class="detail-kv__value">${escapeHtml(value)}</span></div>`;
}

function detailAsideMetric(label, value) {
  return `<div class="detail-aside-metric"><strong>${escapeHtml(label)}</strong><span>${escapeHtml(value)}</span></div>`;
}

function getRulesGuide(game) {
  const registry = window.BOARDGAME_RULES || {};
  const directGuide = registry[game?.id];
  if (directGuide) return { ...directGuide, inherited: false };
  const baseGame = getRequiredBaseGame(game);
  const baseGuide = baseGame ? registry[baseGame.id] : null;
  return baseGuide ? { ...baseGuide, inherited: true, sourceGameId: baseGame.id } : null;
}
function drawRandomFromCurrentScope() {
  if (state.randomRevealState === "revealing" || state.randomWizardStep !== 4) return;

  const context = buildRandomContext();
  const candidates = getAvailableRandomCandidates();
  if (!candidates.length) return;
  const drawCount = getAllowedRandomDrawCount(candidates.length);
  const selection = pickRandomGames(candidates, context, drawCount);
  const revealDuration = getRandomRevealDuration();

  clearRandomRevealTimer();
  state.randomLastAttemptContext = context;
  state.randomSelection = [];
  state.randomSelectionContext = null;
  state.currentRandomEntryIds = [];
  state.randomRevealState = "revealing";
  elements.randomHistoryCard.open = false;

  render();
  focusRandomStage();

  state.randomRevealTimer = window.setTimeout(() => {
    state.randomRevealTimer = null;
    if (selection.length) {
      const historyEntries = pushRandomHistory(selection, context);
      state.randomSelection = selection;
      state.randomSelectionContext = context;
      state.currentRandomEntryIds = historyEntries.map((entry) => entry.id);
      state.randomRevealState = "result";
    } else {
      state.randomSelection = [];
      state.randomSelectionContext = null;
      state.currentRandomEntryIds = [];
      state.randomRevealState = "idle";
    }
    render();
    if (state.activePage === "random" && !state.activeDetailGameId) focusRandomStage();
  }, revealDuration);
}

function focusRandomStage() {
  const heading = elements.randomPageContent.querySelector(".random-result-card [tabindex='-1']")
    || elements.randomPageContent.querySelector("h3[tabindex='-1']");
  if (!heading) return;
  if (mobileLayout.matches) window.scrollTo({ top: 0, behavior: "instant" });
  focusRandomHeading(heading);
}

function focusRandomHeading(heading) {
  heading?.focus({ preventScroll: true });
  heading?.scrollIntoView({ block: "nearest", behavior: "instant" });
}

function getAvailableRandomCandidates({ games = state.filteredGames, excludedIds = [] } = {}) {
  const unavailableIds = new Set([...state.randomVetoedIds, ...excludedIds]);
  return games.filter((game) => {
    if (isExpansionGame(game) || unavailableIds.has(game.id)) return false;
    unavailableIds.add(game.id);
    return true;
  });
}

function getRandomReplacementCandidates(index) {
  const occupiedIds = state.randomSelection.flatMap((game, slot) => game && slot !== index ? [game.id] : []);
  return getAvailableRandomCandidates({ excludedIds: occupiedIds });
}

function getWizardChoices(step) {
  const copy = translations[state.language];
  if (step === 0) return getPlayerCountOptions(copy.wizardAnyPlayers);
  if (step === 1) return [
    ["", copy.wizardAnyTime], ["quick", copy.timeQuick],
    ["quick,standard", copy.wizardUpTo60],
    ["quick,standard,extended", copy.wizardUpTo120], ["epic", copy.wizardOver120]
  ];
  if (step === 2) return [
    ["", copy.wizardAnyWeight], ["light", copy.weightLight],
    ["medium-light,medium-heavy", copy.wizardMedium], ["heavy", copy.wizardHeavy]
  ];
  return Array.from({ length: 5 }, (_, index) => {
    const count = index + 1;
    return [String(count), formatTemplate(count === 1 ? copy.wizardDrawCountSingle : copy.wizardDrawCount, { count })];
  });
}

function getWizardSelectedValue(step, candidateCount) {
  if (step === 0) return state.filters.players || "";
  if (step === 1 || step === 2) {
    const key = step === 1 ? "duration" : "weight";
    const selected = new Set(state.filters[key] || []);
    return getWizardChoices(step).find(([value]) => {
      const values = value ? value.split(",") : [];
      return values.length === selected.size && values.every((item) => selected.has(item));
    })?.[0] ?? null;
  }
  return String(getAllowedRandomDrawCount(candidateCount));
}

function setWizardChoice(step, value) {
  if (step === 0) setFilter("players", value);
  else if (step === 1 || step === 2) setFilter(step === 1 ? "duration" : "weight", value ? value.split(",") : []);
  else {
    state.randomDrawCount = getRandomRouteDrawCount(value);
    render();
    writeRouteFromState();
  }
}

function renderRandomWizard(candidateCount) {
  const copy = translations[state.language];
  const titles = [copy.wizardPlayers, copy.wizardTime, copy.wizardWeight, copy.wizardCount];
  const step = state.randomWizardStep;
  const countLabel = formatTemplate(candidateCount === 1 ? copy.wizardSingleCandidate : copy.wizardCandidateCount, { count: candidateCount });
  const selected = step < 4 ? getWizardSelectedValue(step, candidateCount) : null;
  const view = elements.randomPageContent.firstElementChild;
  const viewKey = `${state.language}:${step}`;
  if (step < 4 && view?.dataset.wizardView === viewKey) {
    view.querySelectorAll("[data-wizard-choice]").forEach((button) => {
      const isSelected = button.dataset.wizardChoice === selected;
      button.setAttribute("aria-pressed", String(isSelected));
      if (step === 3) button.disabled = Number(button.dataset.wizardChoice) > Math.max(1, candidateCount);
    });
    const count = view.querySelector(".random-wizard__count");
    if (count.textContent !== countLabel) count.textContent = countLabel;
    const customPlayers = view.querySelector("[data-custom-players]");
    const customValue = Number(selected) > PLAYER_COUNT_PRESETS ? selected : "";
    if (customPlayers && customPlayers.dataset.customPlayerValue !== customValue) {
      customPlayers.outerHTML = renderCustomPlayerCount("wizard-player-count");
    }
    return;
  }

  const progress = step < 4 ? formatTemplate(copy.wizardProgress, { step: step + 1 }) : copy.wizardReviewTitle;
  const options = step < 4 ? getWizardChoices(step) : [];
  const answerMarkup = options.map(([value, label]) => `
    <button class="random-wizard__option" type="button"
      data-wizard-choice="${escapeAttribute(value)}" aria-pressed="${selected === value}"
      ${step === 3 && Number(value) > Math.max(1, candidateCount) ? "disabled" : ""}>
      ${iconMarkup("check", "random-wizard__mark")}<span>${escapeHtml(label)}</span>
    </button>
  `).join("");
  const reviewMarkup = titles.map((title, index) => {
    const selectedValue = getWizardSelectedValue(index, candidateCount);
    const choice = getWizardChoices(index).find(([value]) => value === selectedValue);
    const advancedValue = index === 1 || index === 2
      ? getMultiFilterSummary(index === 1 ? "duration" : "weight", state.filters[index === 1 ? "duration" : "weight"])
      : index === 0 ? selectedValue : "";
    return `<button class="random-wizard__review-item" type="button" data-wizard-edit="${index}">
      <span>${escapeHtml(title)}</span><strong>${escapeHtml(choice?.[1] || advancedValue || copy.anyOption)}</strong>
    </button>`;
  }).join("");
  elements.randomPageContent.innerHTML = `
    <div class="random-stage__surface random-stage__surface--wizard" data-wizard-view="${viewKey}">
      <div class="random-wizard__progress" aria-hidden="true">
        ${titles.map((_, index) => `<span class="${index <= step ? "is-active" : ""}"></span>`).join("")}
      </div>
      ${step < 4 ? `<p class="eyebrow" id="random-wizard-step">${escapeHtml(progress)}</p>` : ""}
      <h3 tabindex="-1" ${step < 4 ? 'aria-describedby="random-wizard-step"' : ""}>${escapeHtml(step < 4 ? titles[step] : copy.wizardReviewTitle)}</h3>
      ${step === 4 ? `<div class="random-wizard__review">${reviewMarkup}</div>`
        : `<div class="random-wizard__options ${step === 0 ? "random-wizard__options--players" : ""}">${answerMarkup}</div>`}
      ${step === 0 ? renderCustomPlayerCount("wizard-player-count") : ""}
      <p class="random-wizard__count" role="status">${escapeHtml(countLabel)}</p>
      ${state.activePage === "random" && step === 4 && !candidateCount
        ? `<div class="random-wizard__warning">${renderFilterRecovery((games) => getAvailableRandomCandidates({ games }).length)}</div>`
        : ""}
      <div class="random-actions random-wizard__actions">
        ${step < 4 ? `<button class="button button--primary" type="button" data-wizard-next>${escapeHtml(step === 3 ? copy.wizardReviewAction : copy.wizardNext)}</button>`
          : `<button class="button button--primary" type="button" data-wizard-draw ${candidateCount ? "" : "disabled"}>${renderIconLabel(copy.randomAction, "random")}</button>`}
        ${step > 0 ? `<button class="button button--ghost" type="button" data-wizard-back>${escapeHtml(copy.wizardBack)}</button>` : ""}
        <button class="button button--ghost" type="button" data-wizard-reset>${escapeHtml(copy.wizardReset)}</button>
      </div>
    </div>
  `;
  elements.randomPageContent.querySelectorAll("[data-wizard-choice]").forEach((button) => {
    button.addEventListener("click", () => setWizardChoice(step, button.dataset.wizardChoice));
  });
  elements.randomPageContent.querySelectorAll("[data-wizard-edit]").forEach((button) => {
    button.addEventListener("click", () => setRandomWizardStep(Number(button.dataset.wizardEdit)));
  });
  elements.randomPageContent.querySelector("[data-wizard-back]")?.addEventListener("click", () => setRandomWizardStep(step - 1));
  elements.randomPageContent.querySelector("[data-wizard-next]")?.addEventListener("click", () => setRandomWizardStep(step + 1));
  elements.randomPageContent.querySelector("[data-wizard-draw]")?.addEventListener("click", drawRandomFromCurrentScope);
  elements.randomPageContent.querySelector("[data-wizard-reset]")?.addEventListener("click", resetRandomWizard);
}

function replaceRandomSlot(index, vetoCurrent = true) {
  if (state.randomRevealState !== "result" || index < 0 || index >= state.randomSelection.length) return;
  const current = state.randomSelection[index];
  if (vetoCurrent && current && !state.randomVetoedIds.includes(current.id)) state.randomVetoedIds.push(current.id);
  const context = buildRandomContext();
  const pool = getRandomReplacementCandidates(index);
  const replacement = pickRandomGames(pool, context, 1)[0] || null;
  state.randomSelection[index] = replacement;
  if (replacement) {
    const [entry] = pushRandomHistory([replacement], context);
    state.currentRandomEntryIds[index] = entry.id;
  } else {
    state.currentRandomEntryIds[index] = null;
  }
  render();
  focusRandomHeading(elements.randomPageContent.querySelector(`[data-random-slot="${index}"] [tabindex="-1"]`));
}

function renderRandomPage() {
  const copy = translations[state.language];
  const candidateCount = getAvailableRandomCandidates().length;
  const currentContext = buildRandomContext();
  const sourceLabel = currentContext.scope === "archive" ? copy.drawnFromArchive : copy.drawnFromBrowse;
  elements.randomMobileSource.textContent = `${copy.navRandom} / ${sourceLabel}`;
  const workspaceLabel = formatTemplate(copy.randomPageOpenWorkspace, { workspace: sourceLabel });
  if (elements.randomBrowseAction.textContent !== workspaceLabel) {
    elements.randomBrowseAction.innerHTML = renderIconLabel(workspaceLabel, "back");
  }
  const hasResults = state.randomSelection.length > 0;
  elements.randomPanel.classList.toggle("has-results", hasResults);
  elements.randomEditFilters.classList.toggle("hidden", !hasResults);
  const filtersSummary = getRandomSummary(currentContext.filtersSnapshot) || `<span class="chip">${escapeHtml(copy.anyOption)}</span>`;
  const isStale = state.randomLastAttemptContext && state.randomLastAttemptContext.signature !== currentContext.signature;
  elements.randomPageSummary.innerHTML = `
    <div class="random-summary__meta">
      <div class="random-summary__metric">
        <span>${escapeHtml(copy.randomSummaryWorkspace)}</span>
        <strong>${escapeHtml(sourceLabel || copy.randomPageScopeFallback)}</strong>
      </div>
      <div class="random-summary__metric">
        <span>${escapeHtml(copy.randomSummaryCandidates)}</span>
        <strong>${candidateCount}</strong>
      </div>
    </div>
    <div class="random-summary">${filtersSummary}</div>
    ${currentContext.scope === "archive" ? `<p class="random-summary__note">${escapeHtml(copy.randomArchiveScopeNote)}</p>` : ""}
    ${isStale ? `<p class="random-summary__note">${escapeHtml(copy.randomSummaryStale)}</p>` : ""}
  `;

  if (state.randomRevealState === "revealing") {
    elements.randomPageContent.innerHTML = `
      <div class="random-stage__surface random-stage__surface--revealing">
        <p class="eyebrow">${escapeHtml(copy.randomPageRevealEyebrow)}</p>
        <h3 tabindex="-1">${escapeHtml(copy.randomPageRevealTitle)}</h3>
        <p>${escapeHtml(copy.randomPageRevealBody)}</p>
        <div class="random-reveal">
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div>
    `;
    renderRandomHistory();
    return;
  }

  if (!state.randomSelection.length) {
    renderRandomWizard(candidateCount);
    renderRandomHistory();
    return;
  }

  const selectionTitle = state.randomSelection.length === 1 ? copy.randomPageResultsTitleSingle : copy.randomPageResultsTitleMulti;
  elements.randomPageContent.innerHTML = `
    <div class="random-stage__surface random-stage__surface--result">
      <header class="random-result-intro">
        <p class="eyebrow">${escapeHtml(copy.randomPageResultsEyebrow)}</p>
        <h3>${escapeHtml(selectionTitle)}</h3>
        <p>${escapeHtml(copy.randomBody)}</p>
      </header>
      <div class="random-result-list">
        ${state.randomSelection
          .map((game, index) => {
            if (!game) return `<article class="random-result-card random-result-card--empty" data-random-slot="${index}">
              <p tabindex="-1">${escapeHtml(copy.wizardEmptySlot)}</p>
              <div class="random-actions"><button class="button button--ghost" type="button" data-random-slot-retry="${index}" ${getRandomReplacementCandidates(index).length ? "" : "disabled"}>${escapeHtml(copy.wizardTryReplacement)}</button></div>
            </article>`;
            const displayName = getDisplayName(game);
            const description = getGameContent(game, "summary");
            return `
              <article class="random-result-card" data-random-slot="${index}">
                <div class="random-result-card__header">
                  <div class="random-result-card__cover" id="random-result-cover-${index}"></div>
                  <div class="random-result-card__heading">
                    <div class="random-result-card__title-row">
                      <h4 tabindex="-1">${escapeHtml(displayName)}</h4>
                      <span class="random-score">${escapeHtml(copy.randomScoreLabel)}: ${escapeHtml(formatGameScore(game))}</span>
                    </div>
                    <p class="random-result__subtitle">${escapeHtml(buildDetailSubtitle(game))}</p>
                    ${description ? `<p class="random-result-card__description">${escapeHtml(description)}</p>` : ""}
                  </div>
                </div>
                <div class="random-result">
                  <div class="detail-meta">
                    ${metaPill("players", formatPlayers(game, { explainExpansions: true }))}
                    ${metaPill("time", formatPlayTime(game))}
                    ${metaPill("weight", labelForWeightBand(game.weightBand))}
                    ${metaPill("age", game.ageText || translations[state.language].notAvailable)}
                  </div>
                  <div class="detail-tags">${getDisplayTags(game).map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join("")}</div>
                </div>
                <div class="random-actions">
                  <button class="button button--primary" data-random-result-details="${index}" type="button">${escapeHtml(copy.openDetails)}</button>
                  <button class="button button--ghost" data-random-result-veto="${index}" type="button">${escapeHtml(copy.wizardVetoReplace)}</button>
                </div>
              </article>
            `;
          })
          .join("")}
      </div>
      <div class="random-actions">
        <button class="button button--ghost" id="random-page-reroll" type="button" ${candidateCount ? "" : "disabled"}>${escapeHtml(copy.reroll)}</button>
        <button class="button button--ghost random-edit-desktop" data-random-edit type="button">${escapeHtml(copy.wizardEdit)}</button>
        <button class="button button--ghost" data-random-reset type="button">${escapeHtml(copy.wizardReset)}</button>
      </div>
      ${state.randomVetoedIds.length ? `<div class="random-wizard__vetoes"><h4>${escapeHtml(copy.wizardVetoed)}</h4><div class="random-actions">${state.randomVetoedIds.map((id) => {
        const game = getGameById(id);
        return game ? `<button class="button button--ghost button--small" type="button" data-random-undo-veto="${id}">${escapeHtml(getDisplayName(game))} · ${escapeHtml(copy.wizardUndoVeto)}</button>` : "";
      }).join("")}</div></div>` : ""}
    </div>
  `;
  state.randomSelection.forEach((game, index) => {
    if (game) injectCover(elements.randomPageContent.querySelector(`#random-result-cover-${index}`), game, 240);
  });
  elements.randomPageContent.querySelector("#random-page-reroll").addEventListener("click", drawRandomFromCurrentScope);
  elements.randomPageContent.querySelector("[data-random-edit]").addEventListener("click", () => editRandomWizardStep(0));
  elements.randomPageContent.querySelector("[data-random-reset]").addEventListener("click", resetRandomWizard);
  elements.randomPageContent.querySelectorAll("[data-random-result-veto]").forEach((button) => {
    button.addEventListener("click", () => replaceRandomSlot(Number(button.dataset.randomResultVeto)));
  });
  elements.randomPageContent.querySelectorAll("[data-random-slot-retry]").forEach((button) => {
    button.addEventListener("click", () => replaceRandomSlot(Number(button.dataset.randomSlotRetry), false));
  });
  elements.randomPageContent.querySelectorAll("[data-random-undo-veto]").forEach((button) => {
    button.addEventListener("click", () => {
      state.randomVetoedIds = state.randomVetoedIds.filter((id) => id !== Number(button.dataset.randomUndoVeto));
      render();
      const nextControl = elements.randomPageContent.querySelector("[data-random-undo-veto], [data-random-slot-retry]:not(:disabled)");
      focusRandomHeading(nextControl || elements.randomPageContent.querySelector(".random-result-card [tabindex='-1']"));
    });
  });
  elements.randomPageContent.querySelectorAll("[data-random-result-details]").forEach((button) => {
    button.addEventListener("click", () => {
      const game = state.randomSelection[Number(button.dataset.randomResultDetails)];
      if (game) openDetails(game);
    });
  });
  renderRandomHistory();
}

function renderRandomHistory() {
  const copy = translations[state.language];
  elements.randomHistoryCard.classList.toggle("hidden", !state.randomHistory.length);
  if (!state.randomHistory.length) {
    return;
  }
  const count = state.randomHistory.length;
  elements.randomHistoryCount.textContent = formatTemplate(count === 1 ? copy.wizardDrawCountSingle : copy.wizardDrawCount, { count });

  elements.randomPageHistory.innerHTML = `
    <div class="random-history-list">
      ${state.randomHistory
        .map((entry) => {
          const game = getGameById(entry.gameId);
          if (!game) return "";
          const isCurrent = state.currentRandomEntryIds.includes(entry.id);
          return `
            <article class="random-history-entry ${isCurrent ? "is-current" : ""}">
              <div class="random-history-entry__layout">
                <div class="random-history-entry__cover" id="random-history-cover-${escapeAttribute(entry.id)}"></div>
                <div class="random-history-entry__body">
                  <div class="random-history-entry__header">
                    <div>
                      <span class="random-history-entry__scope">${escapeHtml(entry.scope === "archive" ? copy.sectionArchive : copy.sectionOwned)}</span>
                      <h4>${escapeHtml(getDisplayName(game))}</h4>
                      <p class="random-history-entry__subtitle">${escapeHtml(buildDetailSubtitle(game))}</p>
                    </div>
                    <div class="random-history-entry__badges">
                      <span class="random-score">${escapeHtml(copy.randomScoreLabel)}: ${escapeHtml(formatGameScore(game))}</span>
                      ${isCurrent ? `<span class="random-history-entry__badge">${escapeHtml(copy.randomPageHistoryCurrent)}</span>` : ""}
                    </div>
                  </div>
                  <div class="detail-meta">
                    ${metaPill("players", formatPlayers(game, { explainExpansions: true }))}
                    ${metaPill("time", formatPlayTime(game))}
                    ${metaPill("weight", labelForWeightBand(game.weightBand))}
                  </div>
                  <div class="detail-tags">${getDisplayTags(game, { compact: true }).map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join("")}</div>
                  <div class="random-history-entry__actions">
                    <button class="button button--ghost button--small" data-random-history-details="${escapeAttribute(entry.id)}" type="button">${escapeHtml(copy.randomPageHistoryOpenDetails)}</button>
                  </div>
                </div>
              </div>
            </article>
          `;
        })
        .join("")}
    </div>
  `;

  elements.randomPageHistory.querySelectorAll("[data-random-history-details]").forEach((button) => {
    button.addEventListener("click", () => {
      const entry = state.randomHistory.find((item) => item.id === button.dataset.randomHistoryDetails);
      const game = entry ? getGameById(entry.gameId) : null;
      if (game) openDetails(game);
    });
  });

  state.randomHistory.forEach((entry) => {
    const game = getGameById(entry.gameId);
    const cover = elements.randomPageHistory.querySelector(`#random-history-cover-${CSS.escape(entry.id)}`);
    if (game && cover) injectCover(cover, game, 112);
  });
}

function getRandomSummary(filtersSnapshot = buildRandomFiltersSnapshot()) {
  const chips = [];
  const copy = translations[state.language];
  if (filtersSnapshot.search) chips.push(`<span class="chip">${escapeHtml(copy.filterSearch)}: ${escapeHtml(filtersSnapshot.search)}</span>`);
  if (filtersSnapshot.players) chips.push(`<span class="chip">${escapeHtml(copy.filterPlayers)}: ${escapeHtml(filtersSnapshot.players)}</span>`);
  if (Array.isArray(filtersSnapshot.duration) && filtersSnapshot.duration.length) chips.push(`<span class="chip">${escapeHtml(copy.filterDuration)}: ${escapeHtml(getMultiFilterSummary("duration", filtersSnapshot.duration))}</span>`);
  if (Array.isArray(filtersSnapshot.weight) && filtersSnapshot.weight.length) chips.push(`<span class="chip">${escapeHtml(copy.filterWeight)}: ${escapeHtml(getMultiFilterSummary("weight", filtersSnapshot.weight))}</span>`);
  if (filtersSnapshot.physicalLanguage) chips.push(`<span class="chip">${escapeHtml(copy.filterPhysicalLanguage)}: ${escapeHtml(labelForPhysicalLanguage(filtersSnapshot.physicalLanguage))}</span>`);
  if (filtersSnapshot.bestPlayers) chips.push(`<span class="chip">${escapeHtml(copy.filterBestPlayers)}: ${escapeHtml(filtersSnapshot.bestPlayers === "5" ? "5+" : filtersSnapshot.bestPlayers)}</span>`);
  if (filtersSnapshot.age) chips.push(`<span class="chip">${escapeHtml(copy.filterAge)}: ${escapeHtml(labelForAgeBand(filtersSnapshot.age))}</span>`);
  if (filtersSnapshot.recommendation) chips.push(`<span class="chip">Rec: ${escapeHtml(getFilterValueLabel("recommendation", filtersSnapshot.recommendation))}</span>`);
  if (filtersSnapshot.category) chips.push(`<span class="chip">${escapeHtml(copy.filterCategory)}: ${escapeHtml(filtersSnapshot.category)}</span>`);
  if (filtersSnapshot.mechanic) chips.push(`<span class="chip">${escapeHtml(copy.filterMechanic)}: ${escapeHtml(filtersSnapshot.mechanic)}</span>`);
  return chips.join("");
}

function buildRandomContext() {
  const scope = state.lastWorkspacePage === "archive" ? "archive" : "browse";
  const filtersSnapshot = buildRandomFiltersSnapshot(scope);
  return {
    scope,
    filtersSnapshot,
    signature: serializeRandomContext(scope, filtersSnapshot)
  };
}

function buildRandomFiltersSnapshot(scope = state.lastWorkspacePage === "archive" ? "archive" : "browse") {
  return {
    section: scope === "archive" ? "archive" : "owned",
    search: sanitizeRouteFilterValue("search", state.filters.search),
    players: state.filters.players || "",
    duration: Array.isArray(state.filters.duration) ? [...state.filters.duration] : [],
    weight: Array.isArray(state.filters.weight) ? [...state.filters.weight] : [],
    physicalLanguage: state.filters.physicalLanguage || "",
    bestPlayers: state.filters.bestPlayers || "",
    age: state.filters.age || "",
    recommendation: state.filters.recommendation || "",
    category: state.filters.category || "",
    mechanic: state.filters.mechanic || ""
  };
}

function serializeRandomContext(scope, filtersSnapshot) {
  return JSON.stringify({
    scope,
    section: filtersSnapshot.section,
    search: normalizeForSearch(filtersSnapshot.search),
    players: filtersSnapshot.players,
    duration: filtersSnapshot.duration,
    weight: filtersSnapshot.weight,
    physicalLanguage: filtersSnapshot.physicalLanguage,
    bestPlayers: filtersSnapshot.bestPlayers,
    age: filtersSnapshot.age,
    recommendation: filtersSnapshot.recommendation,
    category: filtersSnapshot.category,
    mechanic: filtersSnapshot.mechanic
  });
}

function pickRandomGames(candidates, context, count, random = Math.random) {
  if (!candidates.length) return [];
  const recentIds = new Set(state.randomHistory.filter((entry) => entry.contextSignature === context.signature).map((entry) => entry.gameId));
  const freshPool = candidates.filter((game) => !recentIds.has(game.id));
  const drawCount = Math.min(Math.trunc(count), candidates.length);
  const pool = freshPool.length >= drawCount ? freshPool : [...candidates];
  // Partial Fisher–Yates: each slot takes a uniform pick from the remaining pool.
  for (let index = 0; index < drawCount; index += 1) {
    const pickedIndex = index + Math.floor(random() * (pool.length - index));
    [pool[index], pool[pickedIndex]] = [pool[pickedIndex], pool[index]];
  }
  return pool.slice(0, drawCount);
}

function pushRandomHistory(games, context) {
  const entries = games.map((game, index) => ({
    id: `${Date.now()}-${index}-${Math.random().toString(16).slice(2, 8)}`,
    gameId: game.id,
    scope: context.scope,
    filtersSnapshot: { ...context.filtersSnapshot },
    contextSignature: context.signature,
    drawnAt: new Date().toISOString()
  }));
  state.randomHistory = [...entries, ...state.randomHistory].slice(0, RANDOM_HISTORY_LIMIT);
  return entries;
}

function reconcileRandomSelection() {
  if (state.randomRevealState === "revealing") {
    const contextChanged = state.randomLastAttemptContext.signature !== buildRandomContext().signature;
    if (contextChanged || state.randomWizardStep !== 4) {
      clearRandomRevealTimer();
      state.randomRevealState = "idle";
      clearCurrentRandomSelection();
    }
    return;
  }
  if (isRandomResultOutOfSync()) {
    clearCurrentRandomSelection();
  }
}

function isRandomResultOutOfSync() {
  return Boolean(state.randomSelectionContext) && state.randomSelectionContext.signature !== buildRandomContext().signature;
}

function clearCurrentRandomSelection() {
  state.randomSelection = [];
  state.randomSelectionContext = null;
  state.currentRandomEntryIds = [];
  state.randomVetoedIds = [];
  if (state.randomRevealState !== "revealing") {
    state.randomRevealState = "idle";
  }
}

function clearRandomRevealTimer() {
  if (state.randomRevealTimer) {
    window.clearTimeout(state.randomRevealTimer);
    state.randomRevealTimer = null;
  }
}

function getRandomRevealDuration() {
  return RANDOM_REVEAL_MIN_MS + Math.floor(Math.random() * (RANDOM_REVEAL_MAX_MS - RANDOM_REVEAL_MIN_MS + 1));
}

function getMaxRandomDrawCount(candidateCount) {
  return Math.max(1, Math.min(RANDOM_HISTORY_LIMIT, candidateCount || RANDOM_HISTORY_LIMIT));
}

function getAllowedRandomDrawCount(candidateCount) {
  return Math.min(Math.max(1, state.randomDrawCount || 1), getMaxRandomDrawCount(candidateCount));
}

function injectCover(container, game, width) {
  const displayName = getDisplayName(game);
  container.innerHTML = "";
  container.style.removeProperty("--card-art-ratio");
  if (game.imageUrl) {
    container.classList.add("has-image");
    container.innerHTML = `<img src="${escapeAttribute(game.imageUrl)}" alt="${escapeAttribute(displayName)}" loading="lazy" width="${width}" />`;
    const image = container.querySelector("img");
    if (image) {
      const syncCoverRatio = () => {
        if (!image.naturalWidth || !image.naturalHeight) return;
        const aspect = image.naturalWidth / image.naturalHeight;
        if (aspect >= 1.24) {
          container.style.setProperty("--card-art-ratio", "11 / 8");
        } else if (aspect <= 0.68) {
          container.style.setProperty("--card-art-ratio", "2 / 3");
        } else if (aspect <= 0.84) {
          container.style.setProperty("--card-art-ratio", "4 / 5");
        } else {
          container.style.setProperty("--card-art-ratio", "1 / 1");
        }
      };

      if (image.complete) {
        syncCoverRatio();
        scheduleMasonryLayout();
      } else {
        image.addEventListener("load", () => {
          syncCoverRatio();
          scheduleMasonryLayout();
        }, { once: true });
      }
    }
  } else {
    container.classList.remove("has-image");
    container.dataset.initials = getInitials(displayName);
    applyPlaceholderPalette(container, game, displayName);
  }
}

function shouldHideFromBrowse(game) {
  return isExpansionGame(game) && hasResolvedBaseGame(game);
}

function isExpansionGame(game) {
  return game?.dependencyType === "expansion" || game?.bggItemType === "boardgameexpansion";
}

function hasResolvedBaseGame(game) {
  return Boolean(getRequiredBaseGame(game));
}

function getRequiredBaseGame(game) {
  if (!game?.requiresGameId) return null;
  return findGameById(game.requiresGameId);
}

function getExpansionGames(game) {
  if (!Array.isArray(game?.expansionIds) || !game.expansionIds.length) return [];
  return game.expansionIds
    .map((id) => findGameById(id))
    .filter(Boolean)
    .sort((left, right) => getDisplayName(left).localeCompare(getDisplayName(right)));
}

function getEffectiveMaxPlayers(game) {
  const { base, expansions } = getPlayerCapacity(game);
  return Math.max(base?.max || 0, ...expansions.map(({ max }) => max));
}

function getBoxPlayerRange(game) {
  const { minPlayers: min, maxPlayers: max } = game;
  return Number.isInteger(min) && Number.isInteger(max) && min > 0 && min <= max ? { min, max } : null;
}

function getPlayerCapacity(game) {
  const base = getBoxPlayerRange(game);
  if (!base || isExpansionGame(game)) return { base, expansions: [] };
  const expansions = getExpansionGames(game).flatMap((expansion) => {
    if (!expansion.own || !isExpansionGame(expansion)) return [];
    const range = getBoxPlayerRange(expansion);
    if (!range || range.max <= base.max) return [];
    return [{ min: Math.max(base.max + 1, range.min), max: range.max, expansion }];
  });
  return { base, expansions };
}

function supportsPlayerCount(game, count) {
  const { base, expansions } = getPlayerCapacity(game);
  return [base, ...expansions].some((range) => range && range.min <= count && count <= range.max);
}

function buildExpansionSummary(game) {
  return [formatPlayers(game), formatPlayTime(game), labelForWeightBand(game.weightBand)].filter(Boolean).join(" - ");
}

function findGameById(gameId) {
  if (!gameId || !state.data?.games) return null;
  return state.data.games.find((game) => game.id === gameId) || null;
}

function applyPlaceholderPalette(container, game, displayName) {
  const seed = `${game.id || game.collId || displayName}`;
  const hue = hashString(seed) % 360;
  const hueShift = 18 + (hashString(`${seed}-accent`) % 42);
  const saturation = 58 + (hashString(`${seed}-sat`) % 18);
  const lightA = 78 - (hashString(`${seed}-light-a`) % 8);
  const lightB = 60 - (hashString(`${seed}-light-b`) % 10);
  const lightC = 88 - (hashString(`${seed}-light-c`) % 7);

  container.style.setProperty("--cover-a", `hsl(${hue} ${saturation}% ${lightA}%)`);
  container.style.setProperty("--cover-b", `hsl(${(hue + hueShift) % 360} ${Math.max(42, saturation - 12)}% ${lightB}%)`);
  container.style.setProperty("--cover-c", `hsl(${(hue + 220) % 360} ${Math.max(30, saturation - 22)}% ${lightC}%)`);
  container.style.setProperty("--cover-ink", `hsl(${(hue + 170) % 360} 35% 16%)`);
}

function hashString(value) {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0;
  }
  return hash;
}

function getDisplayName(game) {
  const override = getNameOverride(game.id);
  if (override) return override;
  if (state.language === "en") {
    return game.originalName || game.name || "";
  }
  return game.name || game.originalName || "";
}

function getSecondaryName(game) {
  const primary = getDisplayName(game);
  const secondary = state.language === "en" ? game.name || "" : game.originalName || "";
  if (!secondary || secondary === primary) return "";
  const normalizedPrimary = normalizeNameForComparison(primary);
  const normalizedSecondary = normalizeNameForComparison(secondary);
  if (
    normalizedPrimary &&
    normalizedSecondary &&
    getNormalizedEditDistanceRatio(normalizedPrimary, normalizedSecondary) < 0.12
  ) {
    return "";
  }
  return secondary;
}

function normalizeNameForComparison(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[^\p{Letter}\p{Number}]+/gu, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function getNormalizedEditDistanceRatio(left, right) {
  const leftValue = String(left || "");
  const rightValue = String(right || "");
  const maxLength = Math.max(leftValue.length, rightValue.length, 1);
  const distances = Array.from({ length: leftValue.length + 1 }, (_, rowIndex) =>
    Array.from({ length: rightValue.length + 1 }, (_, columnIndex) => {
      if (rowIndex === 0) return columnIndex;
      if (columnIndex === 0) return rowIndex;
      return 0;
    })
  );

  for (let rowIndex = 1; rowIndex <= leftValue.length; rowIndex += 1) {
    for (let columnIndex = 1; columnIndex <= rightValue.length; columnIndex += 1) {
      const cost = leftValue[rowIndex - 1] === rightValue[columnIndex - 1] ? 0 : 1;
      distances[rowIndex][columnIndex] = Math.min(
        distances[rowIndex - 1][columnIndex] + 1,
        distances[rowIndex][columnIndex - 1] + 1,
        distances[rowIndex - 1][columnIndex - 1] + cost
      );
    }
  }

  return distances[leftValue.length][rightValue.length] / maxLength;
}

function getNameOverride(gameId) {
  const localOverride = state.nameOverrides?.[gameId]?.[state.language] || "";
  if (localOverride) return localOverride;
  return gameId && state.data?.games ? state.data.games.find((game) => game.id === gameId)?.nameOverrides?.[state.language] || "" : "";
}

function getInitials(name) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

function formatPlayers(game, { explainExpansions = false } = {}) {
  const copy = translations[state.language];
  const { base, expansions } = explainExpansions
    ? getPlayerCapacity(game)
    : { base: getBoxPlayerRange(game), expansions: [] };
  if (!base) return copy.notAvailable;
  const formatRange = ({ min, max }, separator = "-") => min === max ? String(min) : `${min}${separator}${max}`;
  if (!expansions.length) return formatRange(base);
  return [
    formatTemplate(copy.basePlayerCapacity, { range: formatRange(base, "–") }),
    ...expansions.map(({ min, max, expansion }) => formatTemplate(copy.expansionPlayerCapacity, {
      range: formatRange({ min, max }, "–"),
      name: getDisplayName(expansion)
    }))
  ].join(" · ");
}

function formatPlayTime(game) {
  if (game.minPlayTime && game.maxPlayTime && game.minPlayTime !== game.maxPlayTime) return `${game.minPlayTime}-${game.maxPlayTime} min`;
  if (game.playingTime) return `${game.playingTime} min`;
  return translations[state.language].notAvailable;
}

function formatGameScore(game) {
  if (typeof game?.averageRating === "number" && Number.isFinite(game.averageRating)) {
    return game.averageRating.toFixed(1);
  }
  return translations[state.language].notAvailable;
}

function formatAcquisitionDate(value) {
  const timestamp = parseAcquisitionTimestamp(value);
  if (!Number.isFinite(timestamp)) return "";
  return new Intl.DateTimeFormat(state.language === "es" ? "es-AR" : "en-US", {
    year: "numeric",
    month: "short",
    day: "numeric"
  }).format(new Date(timestamp));
}

function formatMonthKey(value) {
  const [yearText, monthText] = String(value || "").split("-");
  const year = Number(yearText);
  const month = Number(monthText);
  if (!Number.isFinite(year) || !Number.isFinite(month) || month < 1 || month > 12) return "";
  return new Intl.DateTimeFormat(state.language === "es" ? "es-AR" : "en-US", {
    year: "numeric",
    month: "long"
  }).format(new Date(year, month - 1, 1));
}

function formatMonthNumber(month, style = "short") {
  const value = Number(month);
  if (!Number.isFinite(value) || value < 1 || value > 12) return "";
  return new Intl.DateTimeFormat(state.language === "es" ? "es-AR" : "en-US", {
    month: style
  }).format(new Date(2026, value - 1, 1));
}

function buildHomeRecentFacts(game) {
  const facts = [];
  const players = formatPlayers(game);
  if (players && players !== translations[state.language].notAvailable) {
    facts.push({ icon: "players", label: state.language === "es" ? `${players} jug.` : `${players} players` });
  }
  const time = formatPlayTime(game);
  if (time && time !== translations[state.language].notAvailable) facts.push({ icon: "time", label: time });
  return facts.slice(0, 3);
}

function buildHomeRecentAcquisitionLine(game, copy) {
  const acquired = formatAcquisitionDate(game.acquisitionDate);
  if (!acquired) return "";
  return `<span class="home-recent-item__date">${escapeHtml(copy.homeRecentAddedOn)} ${escapeHtml(acquired)}</span>`;
}

function getRecentAcquisitions() {
  return getDatedOwnedGames(state.data.games).slice(0, 6);
}

function getDatedOwnedGames(games) {
  return games
    .filter((game) => game.own && Number.isFinite(game.acquisitionTimestamp))
    .sort((left, right) => right.acquisitionTimestamp - left.acquisitionTimestamp || getDisplayName(left).localeCompare(getDisplayName(right)));
}

function selectRecentHighlightGames(games) {
  const ownedWithDate = getDatedOwnedGames(games);
  if (!ownedWithDate.length) return [];

  const cutoff = new Date();
  cutoff.setHours(0, 0, 0, 0);
  cutoff.setMonth(cutoff.getMonth() - RECENT_HIGHLIGHT_WINDOW_MONTHS);
  const cutoffTimestamp = cutoff.getTime();
  const fillLimit = new Date();
  fillLimit.setHours(0, 0, 0, 0);
  fillLimit.setMonth(fillLimit.getMonth() - RECENT_HIGHLIGHT_FILL_LIMIT_MONTHS);
  const fillLimitTimestamp = fillLimit.getTime();

  const withinWindow = ownedWithDate.filter((game) => (game.acquisitionTimestamp || 0) >= cutoffTimestamp);
  if (withinWindow.length >= RECENT_HIGHLIGHT_MIN_ITEMS) return withinWindow;

  const eligibleFill = ownedWithDate.filter((game) => (game.acquisitionTimestamp || 0) >= fillLimitTimestamp);
  return eligibleFill.slice(0, Math.min(RECENT_HIGHLIGHT_MIN_ITEMS, eligibleFill.length));
}

function formatBestPlayersTag(values) {
  if (!values.length) return translations[state.language].notAvailable;
  return `${translations[state.language].bestAt} ${joinPlayers(values)}`;
}

function syncScoreBadges() {
  document.querySelectorAll(".game-card__badge").forEach((badge) => {
    const rating = Number(badge.dataset.rating);
    applyScoreBadgeStyle(badge, Number.isFinite(rating) ? rating : null);
  });
}

function getLibraryRatingRange(games) {
  const ratings = games
    .map((game) => game?.averageRating)
    .filter((rating) => typeof rating === "number" && Number.isFinite(rating));

  if (!ratings.length) return null;

  const min = Math.min(...ratings);
  const max = Math.max(...ratings);
  return { min, max };
}

function applyScoreBadgeStyle(node, rating) {
  if (!node) return;
  if (typeof rating !== "number" || !Number.isFinite(rating)) {
    node.style.setProperty("--rating-text", "var(--accent)");
    node.style.setProperty("--rating-bg", "color-mix(in srgb, var(--surface-raised) 78%, var(--accent) 22%)");
    node.style.setProperty("--rating-border", "color-mix(in srgb, var(--line) 74%, var(--accent) 26%)");
    node.style.setProperty("--rating-shadow", "none");
    return;
  }

  const range = state.libraryRatingRange;
  const span = range && Number.isFinite(range.max - range.min) ? range.max - range.min : 0;
  const normalized = span > 0
    ? Math.max(0, Math.min(1, (rating - range.min) / span))
    : 0.5;
  const hue = 18 + normalized * 16;
  const saturation = 52 + normalized * 18;
  const textLightness = document.body.dataset.theme === "dark"
    ? 58 + normalized * 18
    : 36 + normalized * 10;
  const bgLightness = document.body.dataset.theme === "dark"
    ? 18 + normalized * 10
    : 92 - normalized * 8;
  const borderAlpha = 0.24 + normalized * 0.2;
  const glowAlpha = 0.08 + normalized * 0.16;

  node.style.setProperty("--rating-text", `hsl(${hue} ${saturation}% ${textLightness}%)`);
  node.style.setProperty("--rating-bg", `hsla(${hue} ${Math.max(38, saturation - 10)}% ${bgLightness}% / 0.88)`);
  node.style.setProperty("--rating-border", `hsla(${hue} ${Math.max(34, saturation - 14)}% ${textLightness}% / ${borderAlpha.toFixed(2)})`);
  node.style.setProperty("--rating-shadow", `0 10px 22px hsla(${hue} ${saturation}% 20% / ${glowAlpha.toFixed(2)})`);
}

function joinPlayers(values) {
  return values.map((value) => (value >= 6 ? "6+" : value)).join(", ");
}

function getFilterValueLabel(key, value) {
  const definition = getFilterControlDefinitions()[key];
  const option = definition?.options.find(([optionValue]) => optionValue === value);
  return option ? option[1] : value;
}

function getRecommendationIconKey(value) {
  return {
    duo: "duo",
    quick: "quick",
    heavy: "heavy",
    teach: "teach",
    solo: "solo",
    group: "group"
  }[value] || "random";
}

function getMultiFilterSummary(key, values) {
  if (!Array.isArray(values) || !values.length) return "";
  return values.map((value) => getFilterValueLabel(key, value)).join(", ");
}

function labelForTimeBand(value) {
  const copy = translations[state.language];
  return { quick: copy.timeQuick, standard: copy.timeStandard, extended: copy.timeExtended, epic: copy.timeEpic }[value] || value;
}

function labelForWeightBand(value) {
  const copy = translations[state.language];
  return {
    light: copy.weightLight,
    "medium-light": copy.weightMediumLight,
    "medium-heavy": copy.weightMediumHeavy,
    heavy: copy.weightHeavy,
    unknown: copy.notAvailable
  }[value] || value;
}

function labelForLanguageKey(value) {
  const copy = translations[state.language];
  return {
    none: copy.languageNone,
    low: copy.languageLow,
    moderate: copy.languageModerate,
    high: copy.languageHigh,
    extreme: copy.languageExtreme,
    unknown: copy.languageUnknown
  }[value] || value;
}

function labelForPhysicalLanguage(value) {
  const copy = translations[state.language];
  if (value === "unknown") return copy.physicalLanguageUnknown;
  const normalized = String(value || "").trim().toLowerCase();
  const map = state.language === "es"
    ? {
        english: "Inglés",
        spanish: "Español",
        portuguese: "Portugués",
        catalan: "Catalán",
        french: "Francés",
        german: "Alemán",
        italian: "Italiano"
      }
    : {
        english: "English",
        spanish: "Spanish",
        portuguese: "Portuguese",
        catalan: "Catalan",
        french: "French",
        german: "German",
        italian: "Italian"
      };
  return map[normalized] || value;
}

function formatPhysicalLanguages(game) {
  const values = Array.isArray(game?.physicalLanguages) ? game.physicalLanguages : [];
  if (!values.length) return translations[state.language].physicalLanguageUnknown;
  return values.map((value) => labelForPhysicalLanguage(value)).join(", ");
}

function getPhysicalLanguageOptions() {
  const copy = translations[state.language];
  const values = new Set();
  let hasUnknown = false;

  (state.data?.games || []).forEach((game) => {
    if (Array.isArray(game.physicalLanguages) && game.physicalLanguages.length) {
      game.physicalLanguages.forEach((value) => values.add(value));
    } else {
      hasUnknown = true;
    }
  });

  const options = [["", copy.anyOption]];
  [...values]
    .sort((left, right) => labelForPhysicalLanguage(left).localeCompare(labelForPhysicalLanguage(right), state.language))
    .forEach((value) => {
      options.push([value, labelForPhysicalLanguage(value)]);
    });

  if (hasUnknown) options.push(["unknown", copy.physicalLanguageUnknown]);
  return options;
}

function getPhysicalLanguageFilterOptions() {
  const copy = translations[state.language];
  const values = new Set();
  let hasUnknown = false;

  (state.data?.games || []).forEach((game) => {
    if (Array.isArray(game.physicalLanguages) && game.physicalLanguages.length) {
      game.physicalLanguages.forEach((value) => values.add(value));
    } else {
      hasUnknown = true;
    }
  });

  const shortLabel = (value) => {
    if (value === "unknown") return state.language === "es" ? "Sin dato" : "Unknown";
    const normalized = String(value || "").trim().toLowerCase();
    return {
      english: state.language === "es" ? "Inglés" : "English",
      spanish: state.language === "es" ? "Español" : "Spanish",
      portuguese: state.language === "es" ? "Portugués" : "Portuguese",
      catalan: state.language === "es" ? "Catalán" : "Catalan",
      french: state.language === "es" ? "Francés" : "French",
      german: state.language === "es" ? "Alemán" : "German",
      italian: state.language === "es" ? "Italiano" : "Italian"
    }[normalized] || labelForPhysicalLanguage(value);
  };

  const options = [["", copy.anyCompact]];
  [...values]
    .sort((left, right) => labelForPhysicalLanguage(left).localeCompare(labelForPhysicalLanguage(right), state.language))
    .forEach((value) => {
      options.push([value, shortLabel(value)]);
    });

  if (hasUnknown) options.push(["unknown", shortLabel("unknown")]);
  return options;
}

function labelForAgeBand(value) {
  const copy = translations[state.language];
  return { kids: copy.ageKids, family: copy.ageFamily, teen: copy.ageTeen, adult: copy.ageAdult }[value] || value;
}

function getGameById(gameId) {
  return state.data?.games?.find((game) => game.id === gameId) || null;
}

function formatTemplate(template, replacements) {
  return Object.entries(replacements || {}).reduce(
    (result, [key, value]) => result.replaceAll(`{${key}}`, String(value)),
    String(template || "")
  );
}

function labelForRecommendation(value) {
  const copy = translations[state.language];
  return {
    duo: copy.recDuo,
    quick: copy.recQuick,
    heavy: copy.recHeavy,
    teach: copy.recTeach,
    solo: copy.recSolo,
    group: copy.recGroup
  }[value] || value;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function escapeAttribute(value) {
  return escapeHtml(value);
}
