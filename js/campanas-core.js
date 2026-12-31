(function (root, factory) {
  "use strict";
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.CampanasCore = api;
})(typeof window !== "undefined" ? window : null, function () {
  "use strict";
  function normalize(value) {
    return String(value == null ? "" : value)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim()
      .replace(/\s+/g, " ");
  }
  function acceptedAnswer(answer, player) {
    var name = typeof player === "string" ? player : player.name;
    var aliases = typeof player === "object" ? player.accepted_answers || [] : [];
    if (normalize(name) === "cortes") aliases = aliases.concat("cortez");
    return (
      !!normalize(answer) &&
      [name].concat(aliases).some(function (item) {
        return normalize(item) === normalize(answer);
      })
    );
  }
  // El 11: 1 punto por jugador encontrado con 0 o 1 pista; con 2 o más (o revelado), 0.
  function pointsForPlayer(hints, revealed) {
    return !revealed && (hints || 0) <= 1 ? 1 : 0;
  }
  function letterCount(name) {
    return [...String(name || "")].filter(function (c) { return /[\p{L}\p{N}]/u.test(c); }).length;
  }
  // Pista 1: inicial de cada palabra y el largo (sigue valiendo 1 punto).
  // Pista 2: la mitad de las letras (ya vale 0). Pista 3: el apellido completo.
  function hintMask(name, level) {
    var letters = [...String(name || "")];
    var isLetter = function (c) { return /[\p{L}\p{N}]/u.test(c); };
    if (!level) return "";
    if (level >= 3) return letters.join("");
    var visible = new Set();
    if (level === 1) {
      letters.forEach(function (c, i) { if (isLetter(c) && (i === 0 || !isLetter(letters[i - 1]))) visible.add(i); });
    } else {
      var positions = letters.map(function (c, i) { return isLetter(c) ? i : -1; }).filter(function (i) { return i >= 0; }), order = [];
      while (positions.length) { order.push(positions.shift()); if (positions.length) order.push(positions.pop()); }
      order.slice(0, Math.ceil(order.length / 2)).forEach(function (i) { visible.add(i); });
    }
    return letters.map(function (c, i) { return !isLetter(c) ? c : visible.has(i) ? c : "_"; }).join(" ").replace(/ {3}/g, "   ");
  }
  var STOP = ["de", "del", "la", "las", "los", "da", "das", "do", "dos", "van", "von", "di", "y", "e"];
  // Partes del apellido que alcanzan solas: "Quarta" encuentra a Martínez Quarta,
  // "Schelotto" a Barros Schelotto. Si el nombre de la ficha trae nombre de pila
  // ("Aldo Bobadilla"), la primera palabra no cuenta: se juega con apellidos.
  function surnameTokens(player) {
    var name = normalize(player.name), full = normalize(player.fullName || ""), words = name.split(" ").filter(Boolean);
    var hasFirstName = words.length > 1 && (!player.fullName || full === name) && (player.accepted_answers || []).length <= 1;
    if (hasFirstName) words = words.slice(1);
    var tokens = words.filter(function (w) { return w.length >= 4 && STOP.indexOf(w) < 0; });
    // El apellido compuesto entero también vale ("Barros Schelotto").
    if (hasFirstName && words.length > 1) tokens.push(words.join(" "));
    return tokens;
  }
  function levenshtein(a, b) {
    if (a === b) return 0;
    var prev = [], cur = [], i, j;
    for (j = 0; j <= b.length; j++) prev[j] = j;
    for (i = 1; i <= a.length; i++) {
      cur = [i];
      for (j = 1; j <= b.length; j++)
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
    return prev[b.length];
  }
  function tolerance(word) { return word.length >= 9 ? 2 : word.length >= 5 ? 1 : 0; }
  // Una sola caja para todo el once. candidates = [{ key, player }].
  // Devuelve { status: "ok", key, typo } | { status: "ambiguous", keys } | { status: "none" }.
  // Prioridad: nombre exacto (o alias) > parte del apellido > error de tipeo.
  function matchGuess(answer, candidates) {
    var guess = normalize(answer).replace(/[.'´`’]/g, "");
    if (!guess) return { status: "none" };
    var clean = function (v) { return normalize(v).replace(/[.'´`’]/g, ""); };
    var answers = function (p) { return [p.name].concat(p.accepted_answers || []).map(clean).filter(Boolean); };
    function pick(list, typo) {
      var keys = [...new Set(list)];
      if (keys.length === 1) return { status: "ok", key: keys[0], typo: !!typo };
      if (keys.length > 1) return { status: "ambiguous", keys: keys };
      return null;
    }
    var exact = candidates.filter(function (c) { return answers(c.player).indexOf(guess) >= 0; }).map(function (c) { return c.key; });
    var found = pick(exact);
    if (found) return found;
    // Ré y otros apellidos breves solo valen si coinciden exactamente.
    if (letterCount(guess) < 3) return { status: "none" };
    var token = candidates.filter(function (c) { return surnameTokens(c.player).indexOf(guess) >= 0; }).map(function (c) { return c.key; });
    found = pick(token);
    if (found) return found;
    var best = Infinity, near = [];
    candidates.forEach(function (c) {
      answers(c.player).concat(surnameTokens(c.player)).forEach(function (word) {
        var d = levenshtein(guess, word);
        if (d > 0 && d <= tolerance(word) && d <= tolerance(guess)) {
          if (d < best) { best = d; near = [c.key]; }
          else if (d === best) near.push(c.key);
        }
      });
    });
    return pick(near, true) || { status: "none" };
  }
  // Orden de un partido: el 11, después el resultado y al final los goleadores
  // (la planilla de goleadores ya muestra el resultado, por eso va última).
  function pendingModes(match, entries, exposureEntries) {
    var played = new Set(entries.filter(function (entry) { return entry.matchId === match.id; }).map(function (entry) { return entry.mode; }));
    if (!played.has("formation")) return eligible([match], "all", "formation").length ? ["formation"] : [];
    if (!resultRevealed(match, exposureEntries || entries) && eligible([match], "all", "result").length) return ["result"];
    return !played.has("scorers") && eligible([match], "all", "scorers").length ? ["scorers"] : [];
  }
  function resultRevealed(match, entries) {
    return entries.some(function (entry) {
      return entry.matchId === match.id && (entry.mode === "result" || entry.mode === "scorers");
    });
  }
  // Resultado: exacto 4 puntos; si solo acertás quién ganó (o el empate), 1.
  function scoreResult(home, away, match) {
    var exact = home === match.homeGoals && away === match.awayGoals;
    var sign = function (a, b) { return a > b ? 1 : a < b ? -1 : 0; };
    var outcome = sign(home, away) === sign(match.homeGoals, match.awayGoals);
    return { points: exact ? 4 : outcome ? 1 : 0, exact: exact, outcome: outcome };
  }
  function scorerHintPlan(match, eliminated, used) {
    if (used >= 3) return [];
    var actual = new Set(actualScorers(match));
    var wrong = scorerCandidates(match).filter(function (p) {
      return !actual.has(p.id) && !eliminated.has(p.id);
    });
    var home = wrong.filter(function (p) { return p.team === match.home; });
    var away = wrong.filter(function (p) { return p.team === match.away; });
    var balanced = [];
    while (home.length || away.length) {
      if (home.length) balanced.push(home.shift());
      if (away.length) balanced.push(away.shift());
    }
    var count = used === 2 ? wrong.length : Math.max(1, Math.min(wrong.length - 1, Math.ceil(wrong.length / 2)));
    return balanced.slice(0, count).map(function (p) { return p.id; });
  }
  function scorerCandidates(match) {
    var seen = new Set();
    var roster = ["home", "away"].flatMap(function (side) {
      return (match[side + "XI"] || [])
        .map(function (p) {
          return Object.assign({}, p, { substitute: false });
        })
        .concat(
          (match[side + "Subs"] || []).map(function (p) {
            return Object.assign({}, p, { substitute: true });
          }),
        )
        .map(function (p) {
          return Object.assign({}, p, { id: match[side] + "|" + p.name, team: match[side] });
        });
    });
    // A goal event can name a player omitted/abbreviated in the source roster.
    // Keep that recorded author selectable without inventing a shirt or role.
    (match.scorers || []).forEach(function (name, index) {
      var team = (match.scorerTeams || [])[index];
      if (
        team &&
        !roster.some(function (p) {
          return p.team === team && normalize(p.name) === normalize(name);
        })
      ) {
        roster.push({
          id: team + "|" + name,
          team: team,
          name: name,
          n: null,
          substitute: false,
          rosterUnknown: true,
        });
      }
    });
    var showSubstitutes = roster.some(function (p) {
      return p.substitute && (match.scorers || []).some(function (name, index) {
        return normalize(name) === normalize(p.name) && (!(match.scorerTeams || [])[index] || match.scorerTeams[index] === p.team);
      });
    });
    return roster.filter(function (p) {
      if (p.substitute && !showSubstitutes) return false;
      var key = normalize(p.id);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }
  function actualScorers(match) {
    var candidates = scorerCandidates(match);
    return match.scorers.map(function (name, index) {
      var team = (match.scorerTeams || [])[index];
      var options = candidates.filter(function (p) {
        return normalize(p.name) === normalize(name) && (!team || p.team === team);
      });
      if (options.length !== 1)
        throw new Error("Autor de gol ambiguo o ausente: " + match.id + " / " + name);
      return options[0].id;
    });
  }
  // Goleadores: 1 punto por gol acertado, hasta 4. Cada ayuda baja ese máximo en 1.
  function scorerMax(match) { return Math.min(4, (match.scorers || []).length); }
  function scoreScorers(selected, match, hints) {
    var expected = actualScorers(match).map(normalize), remaining = expected.slice(), matched = 0;
    selected.map(normalize).forEach(function (answer) {
      var index = remaining.indexOf(answer);
      if (index >= 0) { matched++; remaining.splice(index, 1); }
    });
    var max = Math.min(4, expected.length), cap = Math.max(0, max - (hints || 0));
    return { correct: expected.length > 0 && selected.length === expected.length && matched === expected.length,
      score: Math.min(matched, cap), max: max, cap: cap,
      matched: matched, total: expected.length, wrong: selected.length - matched };
  }
  // Máximo de un partido: 11 del once + 4 del resultado + hasta 4 de goleadores.
  // Sin el resultado a la vista se cuenta el máximo teórico (4): si no, el total
  // delataría un 0 a 0 o cuántos goles hubo.
  function matchMax(match, sides, resultKnown) {
    var xi = (sides || ["home"]).reduce(function (n, side) { return n + (match[side + "XI"] || []).length; }, 0);
    var scorers = resultKnown === false ? 4 : eligible([match], "all", "scorers").length ? scorerMax(match) : 0;
    return xi + (eligible([match], "all", "result").length ? 4 : 0) + scorers;
  }
  function eligible(matches, club, mode) {
    return matches.filter(function (match) {
      return (
        (!match.availability || match.availability[mode] === true) &&
        (!club ||
          club === "all" ||
          [match.home, match.away, match.homeSlug, match.awaySlug].includes(club)) &&
        (mode !== "scorers" ||
          (match.scorers.length > 0 && !match.scorerAmbiguous && !match.scorerIncomplete))
      );
    });
  }
  // Input order is the published chronological order. Every shorter route is a
  // prefix of the same selection priority, then displayed chronologically.
  function routeMatches(matches, club, route) {
    var options = matches.filter(function (match) {
      return (!club || club === "all" || [match.homeSlug, match.awaySlug].includes(club)) && matchModes(match).includes("formation");
    });
    // Old Express links resume the Classic route; completed match IDs stay unchanged.
    var count = route === "classic" || route === "express" ? Math.ceil(options.length / 2) : options.length;
    if (!count) return [];
    var order = [options.length - 1];
    if (options.length > 1) order.push(0);
    while (order.length < count) {
      var sorted = order.slice().sort(function (a, b) { return a - b; });
      var left = 0, gap = 0;
      for (var i = 1; i < sorted.length; i++) {
        if (sorted[i] - sorted[i - 1] > gap) { left = sorted[i - 1]; gap = sorted[i] - left; }
      }
      order.push(left + Math.ceil(gap / 2));
    }
    return order.slice(0, count).sort(function (a, b) { return a - b; }).map(function (index) { return options[index]; });
  }
  function matchModes(match) {
    return match.modes || ["formation", "scorers", "result"].filter(function (mode) { return eligible([match], "all", mode).length; });
  }
  function positionRank(position) {
    var code = String(position || "").toUpperCase();
    var groups = [
      ["G", "GK", "ARQ"],
      ["D", "DF", "DEF", "CD", "CD-L", "CD-R", "LB", "RB", "SW", "LWB", "RWB"],
      ["M", "MF", "MED", "DM", "DM-L", "DM-R", "CM", "CM-L", "CM-R", "LM", "RM", "AM", "AM-L", "AM-R"],
      ["F", "FW", "DEL", "CF", "CF-L", "CF-R", "LF", "RF", "LCF", "RCF", "LW", "RW", "ST"]
    ];
    return groups.findIndex(function (group) { return group.includes(code); });
  }
  // Lugar de cada jugador en una cancha vertical (ataca hacia arriba; x = 0 la banda
  // izquierda del equipo, y = 0 el arco rival), en % del ancho y del alto.
  var POS_XY = {
    G: [50, 90], GK: [50, 90],
    SW: [50, 76], CD: [50, 76], "CD-L": [32, 76], "CD-R": [68, 76], LB: [13, 72], RB: [87, 72], LWB: [11, 60], RWB: [89, 60],
    DM: [50, 59], "DM-L": [40, 58], "DM-R": [60, 58], CM: [50, 50], "CM-L": [33, 51], "CM-R": [67, 51], LM: [13, 46], RM: [87, 46],
    AM: [50, 35], "AM-L": [31, 35], "AM-R": [69, 35],
    LW: [15, 23], RW: [85, 23], LF: [27, 19], RF: [73, 19],
    CF: [50, 16], "CF-L": [37, 17], "CF-R": [63, 17], F: [50, 16], ST: [50, 16], LCF: [37, 17], RCF: [63, 17],
    D: [50, 73], M: [50, 58], MF: [50, 50]
  };
  var GENERIC = { G: 0, GK: 0, ARQ: 0, D: 1, DF: 1, DEF: 1, M: 2, MF: 2, MED: 2, F: 3, FW: 3, DEL: 3 };
  // ESPN nombra los puestos según el dibujo, así que el mismo código va en lugares distintos según la formación.
  // `ajustesEspn` reconoce los dibujos donde los lugares de siempre quedan mal (relevado en las 30 campañas):
  // - "M" junto a "CF-R" (4-1-2-1-2: Pratto, Benedetto, Villa…) y "F" junto a "RCF": son el otro delantero.
  // - "SW" con otros 3 o 4 defensores: es el volante central (Kranevitter, Varela, Redondo, Zuculini…).
  // - 4-2-3-1 (LM y RM + AM-L, AM y AM-R, sin volante central): LM y RM son el doble cinco y AM-L/AM-R los
  //   extremos (Santa Fe-River 2018: Perlaza y Roa quedaban abiertos sobre la banda).
  // - 4-3-3 (CM + LM y RM + LF y RF): LM y RM son los interiores, no van pegados a la banda, y LF/RF los extremos.
  // - Rombo (AM + LM y RM + un solo volante central + dos delanteros): LM y RM son los interiores.
  // - 4-2-2-2 (CM-L/CM-R + AM-L/AM-R + CF-L/CF-R, el River de Gallardo): con los lugares de siempre los tres
  //   pares quedaban encolumnados; el doble cinco se cierra y los dos de arriba se abren hacia las bandas.
  var DIBUJOS = [
    { nombre: "4-2-3-1", tiene: ["LM", "RM", "AM-L", "AM-R", "AM"], sin: /^(CM|DM)/,
      xy: { LM: [37, 57], RM: [63, 57], "AM-L": [21, 35], "AM-R": [79, 35] } },
    { nombre: "4-3-3", tiene: ["CM", "LM", "RM", "LF", "RF"], sin: /^(CM-|DM|AM)/,
      xy: { CM: [50, 57], LM: [30, 49], RM: [70, 49], LF: [18, 22], RF: [82, 22] } },
    { nombre: "rombo", tiene: ["AM", "LM", "RM", "CF-L", "CF-R"], sin: /^(CM-|DM-|AM-)/, uno: /^(CM|DM)$/,
      xy: { LM: [28, 48], RM: [72, 48], CM: [50, 59], DM: [50, 59] } },
    { nombre: "4-2-2-2", tiene: ["CM-L", "CM-R", "AM-L", "AM-R", "CF-L", "CF-R"], sin: /^(DM|AM|CM|LM|RM|F)$/,
      xy: { "CM-L": [38, 56], "CM-R": [62, 56], "AM-L": [23, 35], "AM-R": [77, 35] } }
  ];
  function ajustesEspn(codes) {
    var has = function (c) { return codes.includes(c); };
    var defensores = codes.filter(function (c) { return /^(CD|CD-L|CD-R|LB|RB)$/.test(c); }).length;
    var cambio = {};
    if (has("M") && has("CF-R") && !has("CF-L") && !has("F")) cambio.M = "CF-L";
    if (has("F") && has("RCF") && !has("LCF") && !has("CF-L")) cambio.F = "CF-L";
    if (has("SW") && defensores >= 3 && !has("DM")) cambio.SW = "DM";
    var finales = codes.map(function (c) { return cambio[c] || c; });
    var dibujo = DIBUJOS.find(function (d) {
      return d.tiene.every(function (c) { return finales.includes(c); }) &&
        !finales.some(function (c) { return d.sin.test(c); }) &&
        (!d.uno || finales.filter(function (c) { return d.uno.test(c); }).length === 1);
    });
    var xy = dibujo ? Object.assign({}, dibujo.xy) : {};
    // Tres centrales sin laterales: se abren un poco y el del medio queda apenas atrás. Con los lugares de siempre
    // los nombres se pisaban en el celular (Loeschbor, Maciel y Úbeda en el Racing 2001).
    if (["CD-L", "CD", "CD-R"].every(has) && !finales.some(function (c) { return /^(LB|RB|SW)$/.test(c); }))
      Object.assign(xy, { "CD-L": [28, 76], CD: [50, 81], "CD-R": [72, 76] });
    return { codes: finales, xy: xy, dibujo: dibujo ? dibujo.nombre : "" };
  }
  // Líneas parejas de arriba abajo. Cada puesto tiene una altura fija y en algunos dibujos (un 5-3-2 sin
  // enganche) los volantes quedaban pegados a los defensores, la defensa pegada al arquero y los delanteros
  // descolgados. Las líneas (alturas a menos de 7,5 % entre sí) se acercan a un reparto parejo entre los
  // delanteros y la defensa, que no pasa de 72 % (el arquero queda en 90). Dentro de una línea se respetan
  // los escalones de la fuente (el lateral un poco más adelante que el central, el extremo que el 9).
  var LINE_GAP = 7.5, BALANCE = 0.7, DEEPEST = 72, STACK_X = 15, STACK_Y = 14.5, KIT_HALF = 5.5;
  function balanceLines(spots) {
    var field = spots.filter(function (s) { return s.y < 85; }).sort(function (a, b) { return a.y - b.y; });
    var lines = [];
    field.forEach(function (s, i) {
      if (i && s.y - field[i - 1].y <= LINE_GAP) lines[lines.length - 1].push(s); else lines.push([s]);
    });
    if (lines.length < 2) return;
    var mean = lines.map(function (line) { return line.reduce(function (sum, s) { return sum + s.y; }, 0) / line.length; });
    var first = mean[0], last = mean[lines.length - 1], top = first, bottom = Math.min(last, DEEPEST);
    if (last - first < 1) return;
    lines.forEach(function (line, k) {
      var scaled = top + (mean[k] - first) * (bottom - top) / (last - first), even = top + k * (bottom - top) / (lines.length - 1);
      var shift = scaled + (even - scaled) * BALANCE - mean[k];
      line.forEach(function (s) { s.y += shift; });
    });
  }
  // En las campañas el cinco va en el semicírculo del campo propio. Se fija después
  // de equilibrar las líneas para que los carrileros de un 5-3-2 no lo empujen hacia el área rival.
  function ubicarCinco(spots, espn) {
    var codes = espn.codes;
    var centro = codes.includes("DM") ? "DM" : "CM";
    if (codes.includes(centro)) {
      spots.forEach(function (s) {
        var c = codes[s.index];
        if (c === centro) s.y = 56;
        // Si hay un cinco, los volantes a sus costados son interiores.
        if (c === "CM-L" || c === "CM-R") s.y = Math.min(s.y, 46);
      });
      return;
    }
    // En el 4-2-3-1 ESPN llama LM/RM al doble cinco.
    var par = espn.dibujo === "4-2-3-1" ? ["LM", "RM"] : ["CM-L", "CM-R"];
    if (!par.every(function (c) { return codes.includes(c); })) return;
    spots.forEach(function (s) {
      var lado = par.indexOf(codes[s.index]);
      if (lado < 0) return;
      s.x = lado === 0 ? 40 : 60;
      s.y = 54;
    });
  }
  function pitchLayout(players, historica) {
    // `slot`: el puesto aproximado (scripts/campanas-puestos.cjs) de los onces que la fuente da solo por líneas.
    var approx = players.length > 0 && players.every(function (p) { return p.slot && POS_XY[String(p.slot).toUpperCase()]; });
    var codes = players.map(function (p) { return String((approx ? p.slot : p.pos) || "").toUpperCase(); });
    if (codes.some(function (c) { return positionRank(c) < 0; })) return { mode: "unknown", spots: [] };
    var detailed = codes.some(function (c) { return GENERIC[c] === undefined; });
    var spots;
    if (!detailed) {
      // Solo G/D/M/F: cada línea repartida a lo ancho, en el orden de la fuente.
      var rows = [[], [], [], []], ys = [90, 72, 48, 20];
      codes.forEach(function (c, i) { rows[GENERIC[c]].push(i); });
      spots = [];
      rows.forEach(function (row, r) {
        row.forEach(function (index, k) {
          var span = Math.min(historica && row.length >= 6 ? 82 : 74, (row.length - 1) * 26), x = row.length === 1 ? 50 : 50 - span / 2 + k * span / (row.length - 1);
          spots.push({ index: index, x: x, y: ys[r] });
        });
      });
    } else {
      var espn = approx ? { codes: codes, xy: {} } : ajustesEspn(codes);
      spots = espn.codes.map(function (c, i) {
        var xy = espn.xy[c] || POS_XY[c] || POS_XY[["G", "D", "M", "F"][positionRank(c)]];
        return { index: i, x: xy[0], y: xy[1] };
      });
      // Dos en el mismo lugar ("CM" y "M", o dos "CD"): se abren a los costados.
      var groups = new Map();
      spots.forEach(function (s) { var k = s.x + "|" + s.y; groups.set(k, (groups.get(k) || []).concat(s)); });
      groups.forEach(function (group) {
        if (group.length < 2) return;
        group.forEach(function (s, k) { s.x = Math.max(9, Math.min(91, s.x + (k - (group.length - 1) / 2) * 20)); });
      });
      balanceLines(spots);
      if (historica) ubicarCinco(spots, espn);
    }
    // Fila apretada (tres centrales, tres volantes juntos): se abre a un mínimo de 20 % entre vecinos.
    // `room` = distancia al vecino más cercano de la misma fila, para que los nombres no se pisen.
    var sameRow = function (a, b) { return a !== b && Math.abs(a.y - b.y) < 3.5; };
    spots.forEach(function (s) {
      var row = spots.filter(function (o) { return o === s || sameRow(o, s); }).sort(function (a, b) { return a.x - b.x; });
      if (row.length < 3 || row[0] !== s) return;
      var gap = Math.min.apply(null, row.slice(1).map(function (o, k) { return o.x - row[k].x; }));
      if (gap >= 20 || (row.length - 1) * 20 > 82) return;
      var mid = Math.max(9 + (row.length - 1) * 10, Math.min(91 - (row.length - 1) * 10, (row[0].x + row[row.length - 1].x) / 2));
      row.forEach(function (o, k) { o.x = mid + (k - (row.length - 1) / 2) * 20; });
    });
    // Uno justo delante de otro (misma franja de la cancha) y muy cerca: el de adelante sube hasta que su nombre
    // no tape la camiseta del de atrás. Se recorre de atrás hacia adelante; el arquero no se mueve.
    // Dejar lugar para el dorsal y dos renglones de apellido en las canchas históricas.
    var distancia = historica ? 16 : STACK_Y;
    spots.slice().sort(function (a, b) { return b.y - a.y; }).forEach(function (low) {
      spots.forEach(function (up) {
        var dy = low.y - up.y;
        if (dy >= 3.5 && dy < distancia && Math.abs(up.x - low.x) < STACK_X) up.y = Math.max(12, low.y - distancia);
      });
    });
    // También cuenta el que está un poco más abajo y al costado (rombo: un interior y el cinco): el nombre,
    // que va debajo de la camiseta, se corta antes de llegar a la suya (media camiseta ≈ KIT_HALF % del ancho).
    spots.forEach(function (s) {
      s.room = spots.reduce(function (min, o) {
        if (sameRow(o, s) || (historica && o !== s && Math.abs(o.y - s.y) < 5.5)) return Math.min(min, Math.abs(o.x - s.x));
        var dy = o.y - s.y;
        return dy >= 3.5 && dy < distancia ? Math.min(min, 2 * (Math.abs(o.x - s.x) - KIT_HALF)) : min;
      }, 100);
      // Los nombres van centrados. Sobre las bandas también limita el borde de la cancha,
      // aunque el volante central haya pasado a otra línea.
      if (historica) s.room = Math.min(s.room, 2 * s.x, 2 * (100 - s.x));
    });
    return { mode: approx ? "approx" : detailed ? "detailed" : "lines", spots: spots.sort(function (a, b) { return a.index - b.index; }) };
  }
  // Instancia en castellano a partir de la "zone" de ESPN ("2007 Copa Libertadores, Final").
  function phaseName(zone) {
    var z = String(zone || "").toLowerCase();
    if (/group|grupo/.test(z)) return "Fase de grupos";
    if (/round of 16|octavos/.test(z)) return "Octavos de final";
    if (/quarter|cuartos/.test(z)) return "Cuartos de final";
    if (/semi/.test(z)) return "Semifinal";
    if (/third|tercer/.test(z)) return "Tercer puesto";
    if (/final/.test(z)) return "Final";
    if (/round of 32|dieciseisavos/.test(z)) return "Dieciseisavos de final";
    var fecha = z.match(/(?:fecha|round|jornada|matchday)\s*(\d+)/);
    return fecha ? "Fecha " + fecha[1] : "";
  }
  function orderedLineup(players) {
    // Keep source indices: hints, answers and drafts must still address the same player.
    var rows = players.map(function (player, index) { return { player: player, index: index }; });
    var known = rows.filter(function (row) { return positionRank(row.player.pos) >= 0; })
      .sort(function (a, b) { return positionRank(a.player.pos) - positionRank(b.player.pos) || a.index - b.index; });
    // The legacy tournament already follows its source's pitch order, but omits roles.
    // Preserve those slots instead of guessing positions from shirt numbers or a 4-4-2.
    var next = 0;
    return rows.map(function (row) { return positionRank(row.player.pos) < 0 ? row : known[next++]; });
  }
  function routeStatus(matches, entries, collectionId) {
    var allowed = new Map(matches.map(function (match) { return [match.id, matchModes(match)]; }));
    var relevant = bestEntries(entries.filter(function (entry) {
      return entry.collectionId === collectionId && allowed.get(entry.matchId)?.includes(entry.mode);
    }));
    var completed = new Set(relevant.filter(function (entry) { return entry.mode === "formation"; }).map(function (entry) { return entry.matchId; }));
    return { total: matches.length, done: completed.size, complete: matches.length > 0 && completed.size === matches.length,
      score: relevant.reduce(function (sum, entry) { return sum + Math.max(0, entry.bestScore); }, 0),
      remaining: matches.filter(function (match) { return !completed.has(match.id); }) };
  }
  function formationSides(match, club) {
    var sides = ["home", "away"];
    return !club || club === "all" ? sides : sides.filter(function (side) { return match[side + "Slug"] === club; });
  }
  function bestEntries(entries) {
    var unique = new Map();
    entries.forEach(function (entry) {
      var key = JSON.stringify([entry.collectionId, entry.matchId, entry.mode]), previous = unique.get(key);
      if (!previous || entry.bestScore > previous.bestScore || (entry.bestScore === previous.bestScore && entry.updatedAt > previous.updatedAt)) unique.set(key, entry);
    });
    return [...unique.values()];
  }
  function progressForClub(entries, club) {
    return bestEntries(entries.filter(function (entry) {
      return entry.mode !== "formation" || !entry.formationClub || entry.formationClub === "all" || entry.formationClub === club;
    }));
  }
  function personalCampaigns(collections, activity, entries) {
    var played = new Map();
    function add(item, club, date) {
      club = item.clubSlug || club || "all";
      if (club !== "all" && !item.matches.some(function (m) { return m.homeSlug === club || m.awaySlug === club; })) return;
      var key = item.id + "|" + club, previous = played.get(key);
      if (!previous || date > previous.lastPlayedAt) played.set(key, { item: item, club: club, lastPlayedAt: date });
    }
    activity.forEach(function (record) {
      var item = collections.find(function (c) { return c.id === record.collectionId; });
      if (item) add(item, record.club, record.startedAt);
    });
    entries.forEach(function (entry) {
      var item = collections.find(function (c) { return c.id === entry.collectionId && c.matches.some(function (m) { return m.id === entry.matchId; }); });
      if (item) add(item, entry.playClub || entry.formationClub, entry.updatedAt);
    });
    return [...played.values()].sort(function (a, b) { return b.lastPlayedAt.localeCompare(a.lastPlayedAt); });
  }
  return {
    resultRevealed: resultRevealed,
    positionRank: positionRank,
    orderedLineup: orderedLineup,
    formationSides: formationSides,
    bestEntries: bestEntries,
    progressForClub: progressForClub,
    personalCampaigns: personalCampaigns,
    routeMatches: routeMatches,
    routeStatus: routeStatus,
    matchModes: matchModes,
    normalize: normalize,
    acceptedAnswer: acceptedAnswer,
    pointsForPlayer: pointsForPlayer,
    hintMask: hintMask,
    letterCount: letterCount,
    surnameTokens: surnameTokens,
    levenshtein: levenshtein,
    matchGuess: matchGuess,
    scoreResult: scoreResult,
    scorerMax: scorerMax,
    matchMax: matchMax,
    pitchLayout: pitchLayout,
    phaseName: phaseName,
    pendingModes: pendingModes,
    scorerHintPlan: scorerHintPlan,
    scorerCandidates: scorerCandidates,
    actualScorers: actualScorers,
    scoreScorers: scoreScorers,
    eligible: eligible,
  };
});
