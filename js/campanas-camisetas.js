// El álbum identifica camisetas de campo. El dibujo y la ropa de cada fecha siguen en kits.json.
(function (root) {
  "use strict";

  const torneos = {
    "apertura-2001": { nombre: "Apertura 2001", campeon: "racingclub", kitCampeon: "racing-2001-celeste" },
    "transicion-2014": { nombre: "Transición 2014", campeon: "racingclub", kitCampeon: "racing-2014-titular" }
  };

  const especiales = {
    "belgrano-2001": "Homenaje a Rodrigo",
    "rosariocentral-2001": "Parche del Monumento a la Bandera",
    "velez-2001": "Parche argentino",
    "racing-2014-suplente-1967": "Intercontinental de 1967",
    "newells-2014-blanca-7": "Despedida de Bernardi",
    "velez-2014": "20 años del título mundial"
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

  // Las variantes de pantalón y medias apuntan a la misma ficha del álbum.
  const alias = {
    "banfield-2001-bastones-negro": "banfield-2001-bastones",
    "banfield-2001-negro": "banfield-2001",
    "huracan-2001-roja-blanco": "huracan-2001-roja",
    "talleres-2001-azul": "talleres-2001",
    "banfield-2014-naranja-blanco": "banfield-2014-naranja"
  };
  for (const [kit, id] of Object.entries(alias)) modelos[kit] = modelos[id];

  const api = { modelos, torneos };
  if (typeof module === "object") module.exports = api;
  if (root) root.CampanasCamisetas = api;
})(typeof window === "undefined" ? null : window);
