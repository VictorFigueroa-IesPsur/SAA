import type {
  AdaptacionDraft,
  GlosaTraducida,
  LineaTranscripcion,
  ResultadoSimplificacion,
  Signo,
  TerminoGlosario,
} from "@/lib/types";

const REPLACEMENTS: Array<[string, string]> = [
  ["El mecanismo de autoatención escalada por producto punto calcula pesos de relevancia entre todos los tokens de una secuencia de entrada", "La forma de elegir palabras importantes compara todas las palabras de la frase"],
  ["segmentación mediante redes de área local virtuales", "división de la red en grupos pequeños"],
  ["permitiendo capturar dependencias a larga distancia en paralelo", "y encuentra relaciones lejanas al mismo tiempo"],
  ["todos los tokens de una secuencia de entrada", "todas las palabras de la frase"],
  ["mediante matrices Query, Key y Value", "con tres listas de números"],
  ["mecanismo de autoatención escalada por producto punto", "forma de elegir las palabras importantes"],
  ["permite aislar dominios de difusión", "deja separar grupos"],
  ["dominios de difusión en conmutadores de capa 2", "grupos en conmutadores"],
  ["reduciendo la superficie de ataque lateral", "bajando el riesgo"],
  ["obligando a que el tráfico inter-VLAN atraviese", "haciendo que los datos pasen por"],
  ["dominios de difusión", "grupos"],
  ["superficie de ataque lateral", "riesgo"],
  ["tráfico inter-VLAN", "datos"],
  ["cortafuegos perimetral", "cortafuegos"],
  ["conmutadores de capa 2", "conmutadores"],
  ["dependencias a larga distancia", "relaciones lejanas"],
  ["matrices Query, Key y Value", "tres listas de números"],
  ["tokens de una secuencia de entrada", "palabras de la frase"],
  ["cálculo paralelo", "cálculo al mismo tiempo"],
  ["inteligencia artificial", "IA"],
  ["transformer", "modelo que lee frases completas"],
  [" IEEE 802.1Q", ""],
  [" a nivel de ", " en "],
  [" con el fin de ", " para "],
  [" con objeto de ", " para "],
  [" por medio de ", " con "],
  [" debido a que ", " porque "],
  [" en caso de que ", " si "],
  [" para poder ", " para "],
  [" llevar a cabo ", " hacer "],
  [" algoritmo ", " pasos "],
  [" implementar ", " poner en marcha "],
  [" optimizar ", " mejorar "],
  [" utilizar ", " usar "],
  [" permite ", " deja "],
  [" obligando a que ", " haciendo que "],
  [" atravesar ", " pasar por "],
  [" reduciendo ", " bajando "],
  [" capturar ", " encontrar "],
  [" mediante ", " con "],
  [" realizar ", " hacer "],
  [" adicionalmente ", " además "],
  [" posteriormente ", " después "],
  [" aproximadamente ", " cerca de "],
  [" considerablemente ", " mucho "],
  [" especialmente ", " sobre todo "],
  [" fundamentalmente ", " sobre todo "],
  [" complejidad ", " dificultad "],
  [" arquitectura ", " diseño "],
  [" configuración ", " ajustes "],
  [" autenticación ", " comprobación de identidad "],
  [" almacenamiento ", " guardado "],
  [" procesamiento ", " trabajo "],
  [" interacción ", " contacto "],
  [" información ", " datos "],
  [" documento ", " texto "],
  [" estudiante ", " alumno "],
  [" docente ", " profesor "],
];

const GLOSSARY: TerminoGlosario[] = [
  { termino: "VLAN", explicacion: "Una red pequeña dentro de una red más grande." },
  { termino: "cortafuegos", explicacion: "Un programa que revisa y protege los datos que entran y salen." },
  { termino: "dominios de difusión", explicacion: "Grupos de ordenadores que reciben el mismo mensaje." },
  { termino: "conmutadores", explicacion: "Aparatos que unen ordenadores dentro de una red." },
  { termino: "Transformer", explicacion: "Un modelo de IA que lee todas las palabras de una frase a la vez." },
  { termino: "autoatención", explicacion: "La forma en que el modelo decide qué palabras se relacionan entre sí." },
  { termino: "tokens", explicacion: "Pequeñas partes de texto, normalmente palabras o trozos de palabras." },
  { termino: "matrices", explicacion: "Tablas de números que el modelo usa para hacer cálculos." },
  { termino: "segmentación", explicacion: "Acción de dividir algo en partes más pequeñas." },
  { termino: "perimetral", explicacion: "Que está en el borde o en la entrada." },
];

const STOP_WORDS = new Set([
  "el", "la", "los", "las", "un", "una", "unos", "unas", "de", "del", "al", "en", "y", "o",
  "con", "por", "para", "que", "se", "es", "son", "fue", "fueron", "este", "esta", "estos",
  "estas", "su", "sus", "nuestro", "nuestra", "como", "más", "menos", "muy", "todo", "toda",
  "todos", "todas", "del", "los", "las", "lo", "al", "si", "no", "ya", "porque", "cuando",
]);

const VERBOS = new Set([
  "aprender", "dividir", "separar", "proteger", "leer", "entender", "explicar", "usar", "ver",
  "crear", "conectar", "vigilar", "relacionar", "escribir", "mirar", "escuchar", "hablar",
  "ensenar", "estudiar", "hacer", "poner", "cambiar", "unir", "comparar", "dar",
]);

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function splitSentences(text: string): string[] {
  return (text.match(/[^.!?]+[.!?]?/g) ?? [])
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length > 0);
}




export function simplifyText(text: string): ResultadoSimplificacion {
  const original = text.trim();
  if (!original) {
    return { texto: "", ideasClave: [], pasos: [], glosario: [], palabrasOriginales: 0, palabrasSimplificadas: 0 };
  }

  let simplified = original
    .replace(/\u00A0/g, " ")
    .replace(/-\n(?=[a-záéíóúñü])/gi, "")
    .replace(/\r/g, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  const ordered = [...REPLACEMENTS].sort((a, b) => b[0].length - a[0].length);
  for (const [complexTerm, simpleTerm] of ordered) {
    simplified = simplified.replace(new RegExp(escapeRegExp(complexTerm), "gi"), simpleTerm);
  }
  simplified = simplified
    .replace(/\bno obstante\b/gi, "pero")
    .replace(/\basimismo\b/gi, "también")
    .replace(/\bpor consiguiente\b/gi, "por eso")
    .replace(/\bdebido a que\b/gi, "porque")
    .replace(/\bcon el fin de\b/gi, "para")
    .replace(/\ben consecuencia\b/gi, "por eso")
    .replace(/\s+([.,;:)])/g, "$1")
    .replace(/(\()\s+/g, "$1")
    .replace(/\s{2,}/g, " ")
    .trim();

  const rawSentences = splitSentences(simplified);
  const sentences = rawSentences.flatMap((s) => {
    const words = s.split(/\s+/).filter(Boolean);
    if (words.length <= 24) return [s];
    const parts = s.split(/,\s+|;\s+|\s+(?:pero|porque|aunque|y|o)\s+/i).map((p) => p.trim()).filter(Boolean);
    return parts.length > 1 ? parts : [s];
  }).filter(Boolean);

  const ideas = sentences.map((sentence) =>
    sentence
      .replace(/^\s*(además|por tanto|sin embargo|en consecuencia|finalmente|es decir|por eso|pero|también)\s*[,:-]?\s*/i, "")
      .replace(/\s+/g, " ")
      .trim()
      .replace(/[.;:]+$/g, "")
  ).filter((s) => s.length > 0);

  const texto = ideas.map((idea) => {
    const clean = idea.charAt(0).toUpperCase() + idea.slice(1);
    return /[.!?]$/.test(clean) ? clean : `${clean}.`;
  }).join("\n");

  const ideasClave = ideas.slice(0, 5);
  const pasos = ideas.slice(0, 8).map((idea, index) => `Paso ${index + 1}: ${idea.charAt(0).toUpperCase() + idea.slice(1)}.`);

  const lowerOriginal = original.toLocaleLowerCase("es");
  const glosarioBase = GLOSSARY.filter((item) => lowerOriginal.includes(item.termino.toLocaleLowerCase("es")));
  const acronimos = Array.from(new Set(original.match(/\b[A-ZÁÉÍÓÚÑ]{2,6}\b/g) ?? []))
    .filter((a) => !["PDF", "LSE", "IA"].includes(a))
    .slice(0, 4)
    .map((termino) => ({ termino, explicacion: `Sigla: revisa su significado en el contexto del tema (${termino}).` }));
  const glosario = [...glosarioBase, ...acronimos].slice(0, 8);

  return {
    texto,
    ideasClave,
    pasos,
    glosario,
    palabrasOriginales: original.split(/\s+/).filter(Boolean).length,
    palabrasSimplificadas: texto.split(/\s+/).filter(Boolean).length,
  };
}

export function normalizeWord(value: string): string {
  return value
    .toLocaleLowerCase("es")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function findSigno(phrase: string, signos: Signo[]): Signo | null {
  const normalizedPhrase = normalizeWord(phrase);
  if (!normalizedPhrase) return null;
  return (
    signos.find((signo) => normalizeWord(signo.palabra_clave) === normalizedPhrase) ??
    signos.find((signo) => {
      const key = normalizeWord(signo.palabra_clave);
      return key.length > 3 && normalizedPhrase.includes(key);
    }) ??
    null
  );
}

export function textToGlosses(text: string, signos: Signo[]): GlosaTraducida[] {
  const normalized = normalizeWord(text);
  if (!normalized) return [];

  const tokens = normalized
    .split(" ")
    .filter((token) => token.length > 1 && !STOP_WORDS.has(token));

  const phrases: string[] = [];
  for (let index = 0; index < tokens.length; ) {
    const triple = tokens.slice(index, index + 3).join(" ");
    const pair = tokens.slice(index, index + 2).join(" ");
    if (findSigno(triple, signos)) {
      phrases.push(triple);
      index += 3;
    } else if (findSigno(pair, signos)) {
      phrases.push(pair);
      index += 2;
    } else {
      phrases.push(tokens[index]);
      index += 1;
    }
  }

  const verbs: GlosaTraducida[] = [];
  const rest: GlosaTraducida[] = [];
  for (const phrase of phrases) {
    const signo = findSigno(phrase, signos);
    const glosa = signo?.glosa_lse ?? phrase.toLocaleUpperCase("es").replace(/\s+/g, "-");
    const item: GlosaTraducida = { glosa, signo };
    const firstWord = phrase.split(" ")[0];
    if (VERBOS.has(firstWord) || (signo && VERBOS.has(normalizeWord(signo.palabra_clave)))) {
      verbs.push(item);
    } else {
      rest.push(item);
    }
  }

  const result = [...rest, ...verbs].slice(0, 14);
  return result.length > 0 ? result : [{ glosa: "APRENDER", signo: findSigno("aprender", signos) }];
}

export function formatElapsed(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(rest).padStart(2, "0")}`;
}

export function buildTranscriptSummary(lines: LineaTranscripcion[]): string[] {
  const counts = new Map<string, number>();
  for (const line of lines) {
    for (const word of normalizeWord(line.texto).split(" ")) {
      if (word.length < 4 || STOP_WORDS.has(word)) continue;
      counts.set(word, (counts.get(word) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 5)
    .map(([word, count]) => `${word} (${count})`);
}

export const SIMULATED_CLASS_LINES: string[] = [
  "Bienvenidos a la clase de hoy. Vamos a ver cómo se organiza una red segura.",
  "Primero dividimos la red en grupos pequeños llamados VLAN.",
  "Después configuramos el conmutador para que cada grupo tenga su propio canal.",
  "Al final, el cortafuegos revisa los datos que pasan entre los grupos.",
  "Recuerden: separar, conectar y proteger son los tres pasos importantes.",
];

export const EXAMPLE_DRAFTS: Array<{ etiqueta: string; draft: AdaptacionDraft }> = [
  {
    etiqueta: "Redes y seguridad",
    draft: {
      asignatura: "Sistemas Informáticos y Redes",
      titulo: "Arquitectura de Redes Segmentadas con VLANs y Firewall",
      contenido:
        "La segmentación mediante redes de área local virtuales (VLAN IEEE 802.1Q) permite aislar dominios de difusión en conmutadores de capa 2, reduciendo la superficie de ataque lateral y obligando a que el tráfico inter-VLAN atraviese un cortafuegos perimetral.",
      descripcionGrafica:
        "Diagrama de topología en estrella: un cortafuegos central conectado a un switch gestionable con tres ramas de colores para Administración, Aulas y Servidores.",
    },
  },
  {
    etiqueta: "Inteligencia artificial",
    draft: {
      asignatura: "Inteligencia Artificial Aplicada",
      titulo: "Funcionamiento de la Atención en Modelos Transformer",
      contenido:
        "El mecanismo de autoatención escalada por producto punto calcula pesos de relevancia entre todos los tokens de una secuencia de entrada mediante matrices Query, Key y Value, permitiendo capturar dependencias a larga distancia en paralelo.",
      descripcionGrafica:
        "Gráfico de calor con palabras en ambos ejes; las celdas más brillantes unen cada pronombre con el sustantivo al que se refiere.",
    },
  },
];
