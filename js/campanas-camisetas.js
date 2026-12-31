// El álbum identifica camisetas de campo. El dibujo y la ropa de cada fecha siguen en kits.json.
(function (root) {
  "use strict";

  const torneos = {
    "apertura-2001": { nombre: "Apertura 2001", campeon: "racingclub", kitCampeon: "racing-2001-celeste" },
    "clausura-2007": { nombre: "Clausura 2007", campeon: "sanlorenzo", kitCampeon: "casla-lotto-titular-2007" },
    "transicion-2014": { nombre: "Transición 2014", campeon: "racingclub", kitCampeon: "racing-2014-titular" },
    "libertadores-2014": { nombre: "Libertadores 2014", campeon: "sanlorenzo", kitCampeon: "casla-lotto-final-vuelta-2014" }
  };

  const especiales = {
    "belgrano-2001": "Homenaje a Rodrigo",
    "rosariocentral-2001": "Parche del Monumento a la Bandera",
    "velez-2001": "Parche argentino",
    "casla-lotto-titular-2005-sin-walmart": "Debut ante Gimnasia de Jujuy",
    "casla-lotto-titular-2005-santafe": "Visita a Colón",
    "racing-2014-suplente-1967": "Intercontinental de 1967",
    "newells-2014-blanca-7": "Despedida de Bernardi",
    "velez-2014": "20 años del título mundial",
    "lib14-arsenal-torreonceleste": "Debut en Torreón",
    "lib14-nacionalpy-titular": "Finalista de la Copa",
    "casla-lotto-final-ida-2014": "Final en Asunción",
    "casla-lotto-final-vuelta-2014": "Final en el Nuevo Gasómetro"
  };

  const modelos = Object.create(null);
  function cargar(torneo, porClub) {
    for (const [club, prendas] of Object.entries(porClub)) {
      for (const [id, nombre] of Object.entries(prendas)) {
        modelos[id] = { id, torneo, club, nombre, especial: especiales[id] || "" };
      }
    }
  }

  cargar("apertura-2001", {
    racingclub: { "racing-2001-titular": "Titular", "racing-2001-celeste": "Celeste «Racing»", "racing-2001-oscura": "Azul noche" },
    argentinosjuniors: { "argentinosjuniors-2001": "Titular", "argentinosjuniors-2001-blanca": "Suplente" },
    banfield: { "banfield-2001-bastones": "Bastones", "banfield-2001": "Banda verde", "banfield-2001-negra": "Negra" },
    belgrano: { "belgrano-2001": "Titular" },
    bocajuniors: { "boca-2001": "Titular" },
    chacarita: { "chacarita-2001": "Titular", "chacarita-2001-blanca": "Suplente" },
    colon: { "colon-2001": "Titular", "colon-2001-blanca": "Suplente" },
    estudiantes: { "estudiantes-2001": "Titular" },
    gimnasialp: { "gimnasialp-2001": "Titular", "gimnasialp-2001-azul": "Suplente" },
    huracan: { "huracan-2001-roja": "Mangas rojas", "huracan-2001": "Cuello rojo", "huracan-2001-azul": "Azul" },
    independiente: { "independiente-2001": "Sin publicidad", "independiente-2001-estrellas": "Con estrellas", "independiente-2001-blanca": "Suplente" },
    lanus: { "lanus-2001": "Titular", "lanus-2001-blanca": "Suplente" },
    newellsoldboys: { "newells-2001": "Titular", "newells-2001-blanca": "Suplente" },
    nuevachicago: { "nuevachicago-2001": "Titular" },
    riverplate: { "river-2001": "Titular", "river-2001-bastones": "Suplente" },
    rosariocentral: { "rosariocentral-2001": "Titular", "rosariocentral-2001-blanca": "Suplente" },
    sanlorenzo: { "sanlorenzo-2001": "Titular", "sanlorenzo-2001-blanca": "Suplente" },
    talleres: { "talleres-2001": "Titular" },
    union: { "union-2001-bastones": "Titular", "union-2001": "Tres bastones" },
    velezsarsfield: { "velez-2001-blanca": "Titular", "velez-2001": "Azul" }
  });

  // Los generadores de 2007 y de la Copa comparten la misma convención de identificadores.
  function pares(torneo, prefijo, clubes) {
    for (const club of clubes) {
      const base = prefijo + "-" + club;
      cargar(torneo, { [club]: { [base + "-titular"]: "Titular", [base + "-suplente"]: "Suplente" } });
    }
  }

  cargar("clausura-2007", {
    sanlorenzo: {
      "casla-lotto-titular-2007": "Titular",
      "casla-lotto-suplente-2007": "Suplente",
      "casla-lotto-titular-2005-sin-walmart": "Sin publicidad",
      "casla-lotto-titular-2005-santafe": "Lotto en el pecho",
      "casla-lotto-titular-2005": "Wal-Mart en blanco"
    }
  });
  pares("clausura-2007", "cl07", [
    "argentinosjuniors", "arsenal", "banfield", "belgrano", "bocajuniors", "colon", "estudiantes",
    "gimnasiajujuy", "gimnasialp", "godoycruz", "independiente", "lanus", "newellsoldboys",
    "nuevachicago", "quilmes", "racingclub", "riverplate", "rosariocentral", "velezsarsfield"
  ]);
  cargar("clausura-2007", {
    arsenal: { "cl07-arsenal-pechera": "Pechera bordó", "cl07-arsenal-blanca": "Blanca" },
    banfield: { "cl07-banfield-bastones": "Naranja y verde" },
    godoycruz: { "cl07-godoycruz-plata": "Gris plata" },
    riverplate: { "cl07-riverplate-tricolor": "Tricolor" }
  });

  cargar("transicion-2014", {
    racingclub: {
      "racing-2014-titular": "Titular",
      "racing-2014-suplente": "Suplente",
      "racing-2014-negra": "Negra",
      "racing-2014-suplente-1967": "Suplente con la Copa"
    },
    arsenal: { "arsenal-2014-titular": "Celeste", "arsenal-2014": "Blanca" },
    atleticorafaela: { "rafaela-2014": "Titular", "rafaela-2014-azul": "Suplente" },
    banfield: { "banfield-2014": "Titular", "banfield-2014-naranja": "Suplente" },
    belgrano: { "belgrano-2014-titular": "Titular", "belgrano-2014": "Suplente" },
    bocajuniors: { "boca-1415-titular-escudo": "Titular", "boca-2014-blanca": "Suplente" },
    defensayjusticia: { "defensayjusticia-2014": "Titular", "defensayjusticia-2014-blanca": "Suplente" },
    estudiantes: { "estudiantes-2014": "Titular", "estudiantes-2014-blanca": "Suplente" },
    gimnasialp: { "gimnasialp-2014-titular": "Titular", "gimnasialp-2014": "Azul marino" },
    godoycruz: { "godoycruz-2014": "Azul", "godoycruz-2014-blanca": "Blanca", "godoycruz-2014-bordo": "Bordó" },
    independiente: { "independiente-2014": "Titular", "independiente-2014-blanca": "Suplente" },
    lanus: { "lanus-2014": "Titular", "lanus-2014-blanca": "Suplente" },
    newellsoldboys: { "newells-2014": "Titular", "newells-2014-roja": "Roja", "newells-2014-blanca": "Blanca", "newells-2014-blanca-7": "Blanca con el 7" },
    olimpo: { "olimpo-2014": "Titular", "olimpo-2014-blanca": "Blanca", "olimpo-2014-negra": "Negra" },
    quilmes: { "quilmes-2014-titular": "Titular", "quilmes-2014": "Azul petróleo" },
    riverplate: { "river-1314-titular": "Titular 2013/14", "river-1415-titular-escudo": "Titular 2014/16", "river-2014-negra": "Negra", "river-2014-roja": "Roja" },
    rosariocentral: { "rosariocentral-2014": "Titular", "rosariocentral-2014-blanca": "Suplente" },
    sanlorenzo: { "sanlorenzo-2014": "Titular", "sanlorenzo-2014-azul": "Azul marino", "sanlorenzo-2014-blanca": "Blanca" },
    tigre: { "tigre-2014-titular": "Titular", "tigre-2014": "Rayas de tigre", "tigre-2014-blanca": "Blanca" },
    velezsarsfield: { "velez-2014-titular": "Titular", "velez-2014": "Azul", "velez-2014-tricolor": "Tricolor" }
  });

  cargar("libertadores-2014", {
    sanlorenzo: {
      "casla-lotto-titular-2013": "Titular 2013",
      "casla-lotto-alternativa-azul-2013": "Azul 2013",
      "casla-lotto-alternativa-blanca-2013": "Blanca 2013",
      "casla-lotto-titular-2014": "Titular 2014",
      "casla-lotto-suplente-2014": "Suplente 2014",
      "casla-lotto-final-ida-2014": "Final de ida",
      "casla-lotto-final-vuelta-2014": "Final de vuelta"
    }
  });
  pares("libertadores-2014", "lib14", [
    "arsenal", "lanus", "newellsoldboys", "velezsarsfield", "anzoategui", "atleticonacional",
    "atleticoparanaense", "bolivar", "botafogo", "caracas", "cerroporteno", "cruzeiro", "deportivocali",
    "gremio", "independientedelvalle", "nacionalpy", "nacionaluy", "ohiggins", "penarol", "santoslaguna",
    "thestrongest", "unionespanola", "universitario"
  ]);
  cargar("libertadores-2014", {
    arsenal: { "lib14-arsenal-torreonceleste": "Mangas celestes" },
    botafogo: { "lib14-botafogo-blanca": "Blanca" },
    nacionalpy: { "lib14-nacionalpy-roja": "Roja" }
  });

  // Las variantes de pantalón y medias apuntan a la misma ficha del álbum.
  const alias = {
    "banfield-2001-bastones-negro": "banfield-2001-bastones",
    "banfield-2001-negro": "banfield-2001",
    "huracan-2001-roja-blanco": "huracan-2001-roja",
    "talleres-2001-azul": "talleres-2001",
    "cl07-argentinosjuniors-shortrojo": "cl07-argentinosjuniors-suplente",
    "banfield-2014-naranja-blanco": "banfield-2014-naranja",
    "casla-lotto-titular-2014-portoalegre": "casla-lotto-titular-2014",
    "lib14-lanus-torreon": "lib14-lanus-suplente",
    "lib14-lanus-caracas": "lib14-lanus-suplente",
    "lib14-newellsoldboys-montevideo": "lib14-newellsoldboys-titular",
    "lib14-velezsarsfield-todablanca": "lib14-velezsarsfield-titular",
    "lib14-nacionalpy-final": "lib14-nacionalpy-titular",
    "lib14-nacionaluy-rosario": "lib14-nacionaluy-titular"
  };
  for (const [kit, id] of Object.entries(alias)) modelos[kit] = modelos[id];

  // Modelos de la temporada sin fecha asignada en los partidos jugables.
  const extras = [
    "cl07-arsenal-blanca", "cl07-belgrano-suplente", "cl07-gimnasiajujuy-suplente", "cl07-rosariocentral-suplente",
    "lib14-anzoategui-suplente", "lib14-atleticonacional-suplente", "lib14-atleticoparanaense-suplente",
    "lib14-bolivar-suplente", "lib14-botafogo-blanca", "lib14-botafogo-suplente", "lib14-deportivocali-suplente",
    "lib14-gremio-suplente", "lib14-nacionalpy-suplente", "lib14-nacionaluy-suplente", "lib14-ohiggins-suplente",
    "lib14-penarol-suplente", "lib14-santoslaguna-suplente", "lib14-thestrongest-suplente", "lib14-universitario-suplente"
  ];

  const api = { modelos, torneos, extras };
  if (typeof module === "object") module.exports = api;
  if (root) root.CampanasCamisetas = api;
})(typeof window === "undefined" ? null : window);
