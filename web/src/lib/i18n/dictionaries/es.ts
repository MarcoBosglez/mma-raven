import type { Dictionary } from "./types";

const pts = (n: number) => `${n} ${n === 1 ? "pt" : "pts"}`;

export const es: Dictionary = {
  seo: {
    home: ({ event, date, picks, more }) => ({
      title: "Predicciones UFC",
      description: `${event}, ${date}. Las elecciones de mi modelo: ${picks.map((p) => `${p.name} sobre ${p.over} (${p.pct}%)`).join(", ")} y ${more} peleas más.`,
    }),
    past: {
      title: "Predicciones y resultados UFC anteriores",
      description:
        "Todas las carteleras de UFC desde enero de 2026 con las predicciones del modelo, los favoritos de las apuestas y quién ganó, pelea por pelea.",
    },
    event: ({ event, date, model, fights }) => ({
      title: `Predicciones y resultados de ${event}`,
      description: `${event}, ${date}. El modelo acertó ${model} de ${fights} peleas. Cada predicción, porcentaje y resultado.`,
    }),
    fight: ({ red, blue, event, date, pick, result }) => ({
      title: `${red} vs ${blue}: predicción y ${result ? "resultado" : "pronóstico"}`,
      description: [
        result ? (result.winner ? `${result.winner} le ganó a ${result.loser} en ${event}, ${date}.` : `${event}, ${date}.`) : "",
        pick && !result
          ? pick.odds
            ? `Un volado para el modelo en ${event}, ${date}, así que la elección es el favorito de el mercado de apuestas, ${pick.name}.`
            : `El modelo elige a ${pick.name} (${pick.pct}%) en ${event}, ${date}.`
          : "",
        pick && result
          ? pick.odds
            ? `Un volado para el modelo, así que la elección fue el favorito de el mercado de apuestas, ${pick.name}.`
            : `El modelo le daba ${pick.pct}% a ${pick.name}.`
          : "",
        !pick && !result ? `${event}, ${date}.` : "",
        result ? "Porcentajes y estadísticas de los dos." : "Probabilidad de KO, sumisión o decisión, y estadísticas de los dos.",
      ]
        .filter(Boolean)
        .join(" "),
    }),
    about: (trainedOn, testedOn) => ({
      title: "Cómo funciona el modelo de predicciones UFC",
      description: `El modelo de machine learning detrás de Raven, hecho por un estudiante: aprendió de ${trainedOn} peleas de UFC y se probó con ${testedOn} que nunca había visto.`,
    }),
    search: {
      title: "Buscar peleas de UFC por peleador",
      description:
        "Encuentra las peleas de UFC de un peleador en Raven: todas las carteleras desde enero de 2026 y la próxima, con la predicción del modelo, el resultado y un enlace a su perfil en UFC Stats.",
    },
    fighter: ({ name, fights, next }) => ({
      title: `${name}: próxima pelea, predicción y elecciones de UFC`,
      description: next
        ? `${name} vs ${next.opponent} en ${next.event}, ${next.date}: la elección de mi modelo y sus probabilidades, y las demás peleas de UFC de ${name} con predicción.`
        : `${fights === 1 ? "La pelea" : `Las ${fights} peleas`} de UFC de ${name} con predicción: la elección de mi modelo, el resultado y si acertó.`,
    }),
    fantasy: {
      title: "Peleas de fantasía de UFC: predicciones de duelos soñados",
      description:
        "Las probabilidades de mi modelo para peleas de UFC que nunca se pactaron, como Topuria vs Makhachev o Jones vs Aspinall, y para dos peleadores activos cualesquiera a menos de 25 lb.",
    },
    fantasyFight: ({ red, blue, pick }) => ({
      title: `${red} vs ${blue}: predicción de pelea de fantasía`,
      description: pick
        ? `${red} vs ${blue} nunca se pactó. Mi modelo le da a ${pick.name} un ${pick.pct}% de ganar, con los dos peleadores como están hoy, a cinco rounds.`
        : `${red} vs ${blue} nunca se pactó. Las probabilidades de mi modelo, con los dos peleadores como están hoy.`,
    }),
  },
  nav: { label: "Principal", nextCard: "Próxima", past: "Pasadas", fantasy: "Fantasía", search: "Buscar", about: "Acerca de" },
  backToTop: "Volver arriba",
  language: "Idioma",
  spanishOffer: { body: "Este sitio también está en español.", link: "Ver en español", close: "Cerrar" },
  logo: { home: "Raven, inicio" },
  notice: {
    title: "Este no es un sitio de apuestas",
    body: "",
  },
  common: { rank: (n) => `#${n}`, champion: "Campeón" },
  kind: { upset: "Sorpresa", flip: "Un Volado", noPick: "Sin predicción", oddsDecided: "Decidió la casa de apuestas" },
  card: {
    title: "Predicciones UFC: próxima cartelera",
    overTitle: "Resultados UFC: esta cartelera",
    meta: (date, updated) => `${date} · actualizada el ${updated}`,
    filter: "Filtrar peleas",
    all: "Todas",
    main: "Estelar",
    prelims: "Preliminares",
    mainEvent: "Evento estelar",
    coMain: "Co-estelar",
    rounds: (n) => `${n} rounds`,
    ourPick: "Elección de mi modelo",
    authorPick: "Mi elección",
    confidence: (n) => `confianza ${n} de 5`,
    noPick: "Sin predicción",
    odds: (name, pct, agrees) => `el mercado de apuestas ${agrees ? "coinciden:" : "favorecen a"} ${name}, ${pct}%`,
    noOdds: "Aún no hay apuestas",
    debut: (names) => `debut en UFC de ${names.join(" y ")}, sin peleas anteriores registradas`,
    debutPick: (names) => `debut en UFC de ${names.join(" y ")}, así que hay menos información`,
    details: "Ver a fondo",
    of: (red, blue) => `${red} vs ${blue}`,
    noStats: "faltan estadísticas",
  },
  weight: {
    strawweight: "Peso paja",
    flyweight: "Peso mosca",
    bantamweight: "Peso gallo",
    featherweight: "Peso pluma",
    lightweight: "Peso ligero",
    welterweight: "Peso welter",
    middleweight: "Peso medio",
    "light-heavyweight": "Semicompleto",
    heavyweight: "Peso completo",
    "womens-strawweight": "Peso paja femenil",
    "womens-flyweight": "Peso mosca femenil",
    "womens-bantamweight": "Peso gallo femenil",
    "womens-featherweight": "Peso pluma femenil",
    catchweight: "Peso pactado",
  },
  accuracy: {
    title: "Qué tan preciso es mi modelo",
    runningTitle: "Precisión acumulada",
    guessNote: "La línea punteada es 50%, lo que se acertaría adivinando.",
    cardColumn: "Cartelera",
    recent: (cards) => `Últimas ${cards} carteleras`,
    since: (year) => `Desde ${year}`,
    bySure: "Según la seguridad del modelo",
    chance: "Prob.",
    right: "Acertó",
    fights: "Peleas",
    seeCards: "Ver todas las carteleras pasadas",
    authorTitle: "Mis elecciones junto a las de mi modelo",
    author: "Mis elecciones",
    authorModel: "Mi modelo, mismas peleas",
    authorNote: (since) =>
      `Mis propias elecciones nunca cambian las de mi modelo. Aquí cuentan las peleas terminadas en las que mi modelo y yo elegimos a alguien, desde el ${since}.`,
    bettingIf: "Si",
    bettingTitle: (stake) => `hubiera apostado $${stake} en cada elección`,
    bettingNote:
      "Calculado después de cada evento, con el mercado de apuestas antes de la pelea, menos cerca de 4.5% que se quedan las casas de apuestas. No apuesto en estas elecciones.",
    year: "Año",
    bets: "Apuestas",
    profit: "Ganancia",
    total: "Total",
  },
  home: {
    sections: "En esta página",
    mainEvent: "Pelea estelar",
    restOfCard: "Resto de la cartelera",
    lastCard: "Record de última cartelera",
    accuracy: "Precisión",
    faq: "Preguntas",
    trackRecord: "Historial",
    picks: "Peleas",
    average: "Promedio de predicción",
    close: "Volados (50/50)",
    picksRight: "Aciertos",
    redCorner: "Esquina roja",
    blueCorner: "Esquina azul",
    model: "Modelo",
    odds: "apuestas",
    favorite: "Favorito",
    pickTag: (pct) => `Elección de mi modelo · ${pct}%`,
    rank: "Ranking",
    unranked: "SR",
    last5: "Últimas 5",
    win: "Victoria",
    loss: "Derrota",
    likely: "Forma más probable de ganar",
    likelyBy: (by) => `por ${by}`,
    chance: "probabilidad de resultado",
    judges: "probabilidad de irse a decisión",
    result: "Resultado",
    breakdown: "Análisis",
    noteFor: (red, blue) => `Nota del editor · ${red} vs ${blue}`,
    closeNote: "Cerrar",
    methodShort: { ko: "KO", sub: "SUM", dec: "DEC" },
    defeated: (winner, loser) => `${winner} venció a ${loser}`,
    versus: "Las elecciones de mi modelo y los favoritos de las apuestas",
    ours: "Mi modelo",
    favorites: "Favoritos",
    fullAccuracy: "Precisión completa",
    seasons: "Temporadas",
  },
  questions: {
    title: "Las predicciones UFC, explicadas",
    list: (fights, model, market) => [
      {
        question: "¿Qué tan precisas son estas predicciones de UFC?",
        answer: `En ${fights} peleas de UFC que nunca había visto, el modelo acertó al ganador el ${model} de las veces. El favorito de las apuestas ganó el ${market}. Nadie acierta todas las peleas.`,
      },
      {
        question: "¿Cómo elige el modelo?",
        answer:
          "Compara las estadísticas de UFC y el récord de los dos peleadores antes de la pelea y le da a cada uno una probabilidad de ganar. Luego la divide en KO, sumisión y decisión. Nunca ve el mercado de apuestas.",
      },
      {
        question: "¿Cuándo salen las próximas predicciones?",
        answer: "Normalmente los lunes, con una última actualización el fin de semana de las peleas. Los ganadores se publican al día siguiente de la cartelera, para ver en qué acertó y en qué falló el modelo.",
      },
      {
        question: "¿Son pronósticos para apostar?",
        answer: "No. Es un proyecto de un estudiante para aprender y comparar. Las predicciones fallan seguido, así que no arriesgues dinero con ellas.",
      },
    ],
  },
  past: {
    title: "Predicciones UFC pasadas",
    fights: (n) => `${n} peleas`,
    backtest: "simulación",
    back: "Todas las carteleras",
    winner: "Ganó",
    draw: "Empate",
    noContest: "Sin resultado",
    odds: (name, pct, agrees) => `el mercado de apuestas ${agrees ? "también " : ""}favorecían a ${name}, ${pct}%`,
    noOdds: "No hubo apuestas",
    titleBout: "Título",
    right: "Mi modelo acertó",
    wrong: "Mi modelo falló",
    authorRight: "Acerté",
    authorWrong: "Fallé",
    authorScore: (right, model, fights) =>
      `Mis elecciones en esta cartelera: ${right} de ${fights} acertadas. Mi modelo acertó ${model} de esas ${fights}.`,
  },
  method: {
    ko: "KO/TKO",
    sub: "Sumisión",
    ud: "Dec. unánime",
    sd: "Dec. dividida",
    md: "Dec. mayoritaria",
    dq: "Descalificación",
    other: "Otro",
  },
  compare: {
    seeAll: (fights) => `Ver las ${fights} peleas`,
  },
  methods: {
    ko: "KO/TKO",
    sub: "Sumisión",
    dec: "Decisión",
    by: { ko: "KO/TKO", sub: "sumisión", dec: "decisión" },
  },
  lastFights: {
    title: (n) => `Últimas ${n} peleas`,
    before: (n) => `${n} peleas antes de esta`,
    results: {
      win: (opponent) => `Victoria contra ${opponent}`,
      loss: (opponent) => `Derrota contra ${opponent}`,
      draw: (opponent) => `Empate con ${opponent}`,
      nc: (opponent) => `Sin resultado contra ${opponent}`,
    },
    rank: (n) => `#${n} del ranking en ese momento`,
    champion: "Tenía el título en ese momento",
    unranked: "Fuera del ranking en ese momento",
    outside: "Fuera de la UFC",
    round: (n) => `Round ${n}`,
  },
  fight: {
    next: "Próxima cartelera",
    kicker: "Predicción UFC",
    pastKicker: "Predicción y resultado UFC",
    question: (red, blue) => `¿Quién gana, ${red} o ${blue}?`,
    pastQuestion: (red, blue) => `¿Quién ganó, ${red} o ${blue}?`,
    title: "Pelea de título",
    note: "Nota del editor",
    won: (winner, loser, by, when) =>
      `${winner} le ganó a ${loser}${by ? ` por ${by}` : ""}${when ? ` en el round ${when.round} (${when.time})` : ""}.`,
    by: {
      ko: "KO/TKO",
      sub: "sumisión",
      ud: "decisión unánime",
      sd: "decisión dividida",
      md: "decisión mayoritaria",
      dq: "descalificación",
    },
    noWinner: (why) => `Terminó sin ganador: ${why.toLowerCase()}.`,
    chance: (pick, other, pct) => `El modelo le da a ${pick} un ${pct}% de probabilidad de ganarle a ${other}.`,
    chancePast: (pick, pct, right) =>
      `El modelo le daba ${pct}% a ${pick}${right === undefined ? "." : right ? ", así que acertó." : ", así que falló."}`,
    close: "Es un volado.",
    oddsDecided: (lean, pct, pick, past, right) =>
      `El modelo ${past ? "le daba" : "le da"} ${pct}% a ${lean}. Está a menos de 3 puntos del 50/50, así que cuenta como un volado y la elección ${past ? "fue" : "es"} el favorito de el mercado de apuestas, ${pick}.${right === undefined ? "" : right ? " La elección acertó." : " La elección falló."}`,
    noPick: "El modelo no tiene predicción para esta pelea: uno de los dos no tiene peleas anteriores registradas.",
    ending: (name, by, pct, judges) =>
      `Forma más probable en que gane ${name}: por ${by}, ${pct}%. Probabilidad de llegar a los jueces: ${judges}%.`,
    market: (name, pct, agrees, past) =>
      `el mercado de apuestas${agrees === undefined ? "" : agrees ? " también" : ", en cambio,"} ${past ? "favorecían" : "favorecen"} a ${name}, con ${pct}%.`,
    noMarket: "Aún no hay apuestas para esta pelea.",
    debut: (names, past) =>
      `${past ? "Fue" : "Es"} el debut en la UFC de ${names.join(" y ")}, así que el modelo solo ${past ? "tenía" : "tiene"} peleas fuera de la UFC para comparar. Esas predicciones fallan más.`,
    tape: "Frente a frente",
    tapeRows: { record: "Récord", ufcRecord: "En la UFC", age: "Edad", height: "Estatura", reach: "Alcance", stance: "Guardia" },
    stances: { Orthodox: "Diestra", Southpaw: "Zurda", Switch: "Ambas", "Open Stance": "Abierta", Sideways: "De lado" },
    stats: "Estadísticas UFC",
    statRows: {
      landed: "Golpes conectados por min",
      accuracy: "Precisión de golpeo",
      absorbed: "Golpes recibidos por min",
      defense: "Golpes evitados",
      takedowns: "Derribos por 15 min",
      tdAccuracy: "Precisión de derribo",
      tdDefense: "Derribos evitados",
      subs: "Intentos de sumisión por 15 min",
    },
    statsNote: "Solo golpes significativos, antes de la pelea. De ufcstats.com.",
    others: "Más peleas de esta cartelera",
  },
  about: {
    title: "Hola, soy Marco",
    subtitle: "Hice este sitio y el modelo detrás de él.",
    intro:
      "Este sitio empezó como un proyecto para mi clase de ciencia de datos en DigiPen, con una pregunta: ¿qué tan predecible es el MMA? Junté todas las peleas de la UFC desde el primer evento en **1993**, entrené un modelo con ellas y puse sus elecciones junto a lo que dicen las apuestas.",
    notAi: {
      title: "Qué es el modelo",
      body: "El modelo es un modelo estadístico, una regresión logística entrenada con estadísticas de peleas. **No es un chatbot de inteligencia artificial ni un modelo de lenguaje como ChatGPT.** No lee noticias ni escribe nada. Solo compara números.",
    },
    accuracy: {
      title: "Qué tan seguido aciertan las elecciones",
      model: "Las elecciones de mi modelo acertaron",
      favorites: "Los favoritos de las apuestas ganaron",
      favoritesLost: "Los favoritos de las apuestas perdieron",
      note: (fights) => `En **${fights}** peleas que el modelo no había visto.`,
    },
    facts: [
      {
        title: "Cuándo cambian las elecciones",
        body: "Cada **lunes** el sitio lee los resultados nuevos, califica la última cartelera y predice la siguiente. El fin de semana de las peleas, las elecciones se actualizan una última vez y se cierran cuando empieza la primera pelea.",
      },
      {
        title: "El modelo y las apuestas",
        body: "El modelo nunca ve las apuestas, así que sus elecciones son propias. La única excepción es un volado: si una pelea está a menos de **3 puntos** del 50/50, la elección es el favorito de las apuestas.",
      },
      {
        title: "Carteleras de simulación",
        body: "Las carteleras marcadas como \"simulación\" se calificaron después de las peleas, cada una con un modelo que solo conocía las peleas anteriores. Desde **enero de 2027**, todas las elecciones se publican antes de las peleas.",
      },
      {
        title: "Por qué falla el modelo",
        body: "Un golpe, un corte o una decisión cerrada de los jueces puede cambiar una pelea, y ninguna estadística lo puede ver venir. El modelo va a fallar muchas peleas.",
      },
      {
        title: "Apoyar el sitio",
        body: "El sitio es gratis, sin anuncios ni enlaces de apuestas. Buy Me a Coffee ayuda a pagar el dominio y el tiempo que le dedico a las elecciones de cada semana.",
      },
    ],
    portfolio: "Mi portafolio",
    github: "Mi GitHub",
    coffee: "Invítame un café",
    numbers: "Los datos detrás del modelo",
    trainedOn: "peleas de las que aprendió el modelo",
    fights: "Peleas en los datos",
    fighters: "Peleadores",
    events: "Eventos, desde UFC 1",
    testedOn: "Peleas usadas para probarlo",
    builtWith: "Hecho con",
    howTitle: "Cómo funciona",
    steps: [
      {
        title: "Juntar las peleas",
        body: "Los resultados y estadísticas vienen de ufcstats.com, y las peleas fuera de la UFC de Fight Canon. Las fotos, los rankings y el mercado de apuestas vienen de ufc.com.",
      },
      {
        title: "Reconstruir las estadísticas de antes de cada pelea",
        body: "Las estadísticas de cada peleador se reconstruyen como eran antes de cada pelea, para que el modelo nunca aprenda de algo que todavía no había pasado.",
      },
      {
        title: "Elegir un ganador",
        body: "El modelo compara las estadísticas de los dos peleadores y elige a uno. Nunca ve el mercado de apuestas: se muestran para comparar y, cuando es un volado, a menos de 3 puntos del 50/50, la elección es el favorito de el mercado de apuestas. Los debuts en la UFC son más difíciles: solo hay peleas de otras promotoras para comparar, así que esas predicciones fallan más.",
      },
      {
        title: "Calcular cómo termina",
        body: "Un segundo modelo mira cómo suelen ganar y perder los dos, y reparte la probabilidad de cada uno entre nocaut, sumisión y decisión. Nadie tiene 0% ni más de 90%.",
      },
    ],
    versus: {
      title: "Las predicciones de mi modelo y el mercado de apuestas",
      byYear: "Cada cuánto acertó cada uno",
      year: "Año",
      ours: "Mi modelo",
      favorites: "Favoritos de las apuestas",
      fights: "Peleas",
      all: "Total",
      yearNote:
        "Los dos se califican con las mismas peleas. El favorito de las apuestas es el peleador al que el mercado de apuestas le dan más probabilidad.",
      split: "Cuando mi modelo coincide con los favoritos y cuando no",
      same: "Mi modelo también eligió al favorito",
      sameNote: (right, fights) => `Su elección ganó ${right} de ${fights} peleas.`,
      different: "Mi modelo eligió al otro peleador",
      differentNote: (right, fights, odds) =>
        `Su elección ganó ${right} de ${fights} peleas. el mercado de apuestas les daban a esos peleadores un ${odds} de probabilidad en promedio.`,
    },
  },
  search: {
    title: "Buscar peleas",
    label: "Nombre del peleador",
    placeholder: "Por ejemplo, Diego Lopes",
    hint: "Escribe al menos dos letras.",
    found: (fighters, fights) =>
      `${fighters} ${fighters === 1 ? "peleador" : "peleadores"}, ${fights} ${fights === 1 ? "pelea" : "peleas"}`,
    none: (query) => `Ningún peleador de este sitio coincide con "${query}".`,
    more: (n) =>
      `${n === 1 ? "Coincide 1 peleador más" : `Coinciden ${n} peleadores más`}. Escribe más del nombre para ver menos.`,
    fights: (n) => `${n} ${n === 1 ? "pelea" : "peleas"} en este sitio`,
    profile: "Perfil en UFC Stats",
    nextCard: "Próxima cartelera",
    vs: (opponent) => `vs ${opponent}`,
  },
  fighter: {
    kicker: "Peleador de UFC",
    next: "Próxima pelea",
    fights: "Peleas con predicción",
    record: (right, fights) => `Mi modelo acertó ${right} de ${fights} de estas peleas.`,
  },
  fantasy: {
    title: "Peleas de fantasía",
    intro: "Peleas que nunca se pactaron, con la probabilidad que mi modelo le da a cada peleador. Usa las mismas estadísticas que en las carteleras reales, con los dos peleadores como están hoy.",
    rules: "Todas las peleas son a cinco rounds, en la división del peleador más pesado. Pueden estar a 25 lb como máximo, salvo peso semicompleto contra peso completo. Estas peleas nunca pasan, así que no cuentan para el récord del modelo.",
    updated: (date) => `Probabilidades al ${date}.`,
    featured: "Duelos que la gente quiere ver",
    build: "Elige dos peleadores",
    buildNote: "Cualquier peleador con una pelea en la UFC en los últimos dos años. Después del primero, la lista solo muestra contra quién puede pelear.",
    first: "Primer peleador",
    second: "Rival",
    placeholder: "Escribe un nombre",
    pickFirst: "Elige al primer peleador para ver contra quién puede pelear.",
    opponents: (n) => `${n} ${n === 1 ? "rival posible" : "rivales posibles"}`,
    noMatch: "No hay ningún peleador con ese nombre en esta lista.",
    change: "Cambiar",
    loading: "Cargando a los peleadores…",
    failed: "Los peleadores no cargaron. Recarga la página para intentarlo de nuevo.",
    noChance: "El modelo no tiene nada para esta pareja.",
    kicker: "Pelea de fantasía",
    notCounted: "Esta pelea nunca se pactó, así que no cuenta para el récord del modelo.",
    others: "Otras peleas de fantasía",
  },
  notFound: {
    title: "Página no encontrada",
    body: "Esta página no existe. Puede que la dirección tenga un error o que la página se haya movido. Las carteleras pasadas empiezan en enero de 2026, y a un peleador se le puede encontrar con la búsqueda.",
  },
  footer: {
    madeBy: (name) => `Hecho por ${name}`,
    portfolio: "Portafolio",
    coffee: "Invítame un café",
    disclaimerTitle: "Aviso.",
    disclaimer: (name) =>
      `Este es un proyecto estudiantil de ${name}, para aprender y entretener. No es consejo de apuestas: las predicciones fallan seguido y nadie debería arriesgar dinero con ellas. No está afiliado a la UFC ni cuenta con su respaldo, y las fotos de los peleadores son de la UFC.`,
    sources: "Fuentes",
    stats: "estadísticas de",
    photos: "fotos, rankings y apuestas de",
    pastOdds: "apuestas pasados de",
    pastFights: "peleas pasadas de",
    otherFights: "peleas fuera de la UFC de",
    pastRankings: "rankings pasados de",
    news: "noticias de la semana de la pelea de",
  },
};
