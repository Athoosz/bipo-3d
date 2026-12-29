/**
 * Portuguese and English.
 *
 * The HTML is written in English. Elements carry a key in `data-i18n` (text), `data-i18n-label`
 * (aria-label), `data-i18n-alt` or `data-i18n-content`, and this file holds the Portuguese for it.
 * Robot part names come from `robot/` in English and are translated with `name()`.
 */
import { $$ } from "./dom";

export type Language = "pt" | "en";

const STORAGE_KEY = "bipo-language";

const readStored = (): string | null => {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
};

const stored = readStored();
export let language: Language =
  stored === "pt" || stored === "en" ? stored : navigator.language.startsWith("pt") ? "pt" : "en";

/** Texts that only exist in code: [Portuguese, English]. */
const TEXTS = {
  playFilm: ["Tocar o filme", "Play the film"],
  pauseFilm: ["Pausar o filme", "Pause the film"],
  previousPart: ["peça anterior", "previous part"],
  nextPart: ["próxima peça", "next part"],
  showPanel: ["Personalizar", "Customize"],
  hidePanel: ["Esconder painel", "Hide panel"],
  darkBackdrop: ["Fundo escuro", "Dark backdrop"],
  lightBackdrop: ["Fundo claro", "Light backdrop"],
  none: ["Nada", "None"],
  partsOf: ["Peças do", "Parts of"],
  noWebGL: [
    "O editor precisa de WebGL, que não está disponível neste navegador.",
    "The editor needs WebGL, which is not available in this browser.",
  ],
  backToPage: ["Voltar à página", "Back to the page"],
} satisfies Record<string, [string, string]>;

export const t = (key: keyof typeof TEXTS): string => TEXTS[key][language === "pt" ? 0 : 1];

/** Portuguese for the English names used by the robot and the page data. */
const NAMES: Record<string, string> = {
  // models
  Pirate: "Pirata",
  Workshop: "Oficina",
  Explorer: "Explorador",
  Rocket: "Foguete",
  "My colours": "Minhas cores",
  Face: "Rosto",
  // palettes and themes
  Night: "Noite",
  White: "Branco",
  Honey: "Mel",
  Cherry: "Cereja",
  Ember: "Brasa",
  Graphite: "Grafite",
  Mint: "Menta",
  Ocean: "Oceano",
  Bubblegum: "Chiclete",
  // slots and paintable parts
  Body: "Corpo",
  Screen: "Tela",
  Head: "Cabeça",
  Hands: "Mãos",
  Arms: "Braços",
  Legs: "Pernas",
  Back: "Costas",
  Helmet: "Capacete",
  Belly: "Barriga",
  Soles: "Solas",
  Antennas: "Antenas",
  Trim: "Detalhes",
  Metal: "Metal",
  Joints: "Juntas",
  Light: "Luz",
  // options
  Egg: "Ovo",
  Square: "Quadrado",
  Sphere: "Bola",
  Tall: "Alto",
  Visor: "Visor",
  Wavy: "Ondulada",
  "Single eye": "Um olho",
  "Ear antennas": "Antenas laterais",
  "Light beacon": "Antena de luz",
  "Satellite dish": "Parabólica",
  Headphones: "Fones",
  Propeller: "Hélice",
  Round: "Redonda",
  Hook: "Gancho",
  Claw: "Garra",
  Pincer: "Pinça",
  Fingers: "Com dedos",
  Smooth: "Liso",
  Bellows: "Sanfonado",
  Jointed: "Com juntas",
  Wheels: "Rodas",
  Tracks: "Esteira",
  Hover: "Flutuar",
  None: "Nada",
  Backpack: "Mochila",
  Jetpack: "Jato",
  // parts listed on the landing page
  "Round body": "Corpo redondo",
  "Square body": "Corpo quadrado",
  "Tall body": "Corpo alto",
  "TV screen": "Tela de TV",
  "Fingered hands": "Mãos com dedos",
  "Bellows arms": "Braços sanfonados",
  "Jointed arms": "Braços com juntas",
  Hovers: "Flutua",
  // gestures and props
  Idle: "Parado",
  Wave: "Acenar",
  Talk: "Conversar",
  Listen: "Ouvir",
  Think: "Pensar",
  "Thumbs up": "Joia",
  Sleep: "Dormir",
  Wrench: "Chave inglesa",
  Magnifier: "Lupa",
  Tablet: "Tablet",
  Coffee: "Café",
  // faces
  Normal: "Normal",
  Happy: "Feliz",
  Wink: "Piscadinha",
  Surprised: "Surpreso",
  Sad: "Triste",
  Angry: "Bravo",
  "In love": "Apaixonado",
  Listening: "Ouvindo",
  Thinking: "Pensando",
  Talking: "Falando",
  Signal: "Sinais",
  Loading: "Carregando",
  Done: "Concluído",
  Warning: "Alerta",
  Error: "Erro",
  Sleeping: "Dormindo",
  // film chapters
  "The body egg": "O ovo do corpo",
  "The screen outline": "O contorno da tela",
  "Helmet and belly": "Capacete e barriga",
  "The glass screen": "A tela de vidro",
  "Legs and soles": "Pernas e solas",
  "The arms": "Os braços",
  "The hands": "As mãos",
  "The antennas": "As antenas",
  "The chest light": "A luz do peito",
  "The face": "O rosto",
  Ready: "Pronto",
};

export const name = (english: string): string =>
  language === "pt" ? (NAMES[english] ?? english) : english;

/** Portuguese for the texts written in the HTML. */
const PAGE: Record<string, string> = {
  title: "Bipo",
  description:
    "Bipo é um robô 3D feito inteiro com código. Ele troca de corpo, de rosto e de humor. Conheça os modelos e monte o seu.",
  skip: "Pular para a ficha",
  robotLabel: "Bipo em 3D, trocando de peças conforme a página rola",
  fallbackAlt:
    "Bipo, robô de capacete amarelo, faixa branca, calça grafite e olhos azuis acesos numa tela escura",
  homeLabel: "Bipo, voltar ao começo",
  sections: "Seções",
  models: "Modelos",
  faces: "Rostos",
  sheet: "Ficha",
  code: "Código",
  buildMine: "Montar o meu",
  heroLine: "Um robô que troca de corpo, de rosto e de humor. Feito inteiro com código.",
  seeHow: "Ver como foi feito",
  pirateLine: "Perdeu as mãos, ganhou dois ganchos. Achou ótimo.",
  workshopLine: "Esteira no lugar dos pés e uma chave sempre na pinça.",
  explorerLine: "Um olho só, e ele não perde nada.",
  djLine: "Fones na cabeça, rodas no chão. Só para quando a música para.",
  rocketLine: "Jato nas costas e nenhum plano de pouso.",
  bigFaceLabel: "O rosto do Bipo em tamanho grande",
  facesTitle: "Dezesseis rostos numa tela só.",
  pickFace: "Escolher um rosto",
  sheetTitle: "Ficha do Bipo",
  moodTerm: "Humor",
  mood: "Curioso. Segue com os olhos quem passa por perto.",
  holdsTerm: "Segura",
  holds: "Chave inglesa, lupa, tablet e café.",
  wearsTerm: "Veste",
  wears: "Doze partes que mudam de cor, uma por uma.",
  sleepsTerm: "Dorme",
  sleeps: "Em pé, sem reclamar.",
  front: "Frente",
  frontAlt: "Bipo visto de frente",
  side: "Lado",
  sideAlt: "Bipo visto de lado",
  back: "Costas",
  backAlt: "Bipo visto de costas",
  threeQuarters: "Três quartos",
  threeQuartersAlt: "Bipo visto em três quartos",
  whatItDoes: "O que ele faz",
  waves: "Acena",
  wavesAlt: "Bipo acenando, com os olhos sorrindo",
  talks: "Conversa",
  talksAlt: "Bipo conversando com os braços abertos",
  listens: "Escuta",
  listensAlt: "Bipo inclinado, com a mão perto da cabeça para ouvir",
  thinks: "Pensa",
  thinksAlt: "Bipo pensando, com a mão no queixo",
  approves: "Aprova",
  approvesAlt: "Bipo fazendo joia com o polegar",
  lovesCoffee: "Ama café",
  lovesCoffeeAlt: "Bipo apaixonado por uma caneca de café",
  inspects: "Investiga",
  inspectsAlt: "Bipo surpreso segurando uma lupa",
  sulks: "Emburra",
  sulksAlt: "Bipo bravo",
  sleepsPose: "Dorme",
  sleepsPoseAlt: "Bipo dormindo em pé",
  codeTitle: "Cada linha de código vira uma peça.",
  codeText:
    "Nenhum programa de modelagem, nenhum arquivo 3D. O corpo começa como uma lista de pontos e o resto cresce em volta dela. No filme, o código é escrito de um lado e o Bipo nasce do outro.",
  filmLabel: "O código sendo escrito à esquerda e o robô sendo montado à direita",
  buildSteps: "Etapas da construção",
  buildTitle: "Agora monte o seu.",
  tabModels: "Modelos",
  combinationsBefore: "São",
  combinationsAfter: "combinações de peças. Arraste para girar.",
  nameLabel: "Nome dele",
  colors: "Cores",
  presets: "Modelos prontos",
  shuffle: "Sortear",
  poster: "Baixar pôster",
  openEditor: "Abrir o editor completo",
  mainColor: "Capacete e detalhes",
  bodyColor: "Corpo",
  eyeColor: "Luz dos olhos",
  posterPreview: "Prévia do pôster. Arraste para virar o robô.",
  posterTitle: "Monte o pôster",
  format: "Formato",
  formatVertical: "Vertical",
  formatTop: "Nome em cima",
  formatWide: "Horizontal",
  close: "Fechar",
  pose: "Pose",
  turn: "Virar",
  faceLabel: "Rosto",
  posterWord: "Palavra atrás",
  posterBackdrop: "Fundo",
  otherColor: "Outra cor",
  downloadImage: "Baixar imagem",
  madeBy: "Bipo é um projeto de Athoosz.",
  authorLinks: "Links do autor",
  // editor
  editorTitle: "Bipo, editor completo",
  editorCanvas: "Robô em 3D. Arraste para girar.",
  editorPanel: "Personalizar o robô",
  editorDescription:
    "Mude todas as peças, cores, rostos e gestos do Bipo, um robô 3D feito inteiro com código.",
  randomParts: "Sortear peças",
  movement: "Movimento",
  followMouse: "Olhar para o mouse",
  inHand: "Na mão",
  frontView: "Ver de frente",
  savePhoto: "Salvar foto",
  backToPage: "Voltar à página",
  tabParts: "Peças",
  tabColors: "Cores",
  tabFace: "Rosto",
  tabGestures: "Gestos",
};

const ATTRIBUTES: [string, string | null][] = [
  ["data-i18n", null],
  ["data-i18n-label", "aria-label"],
  ["data-i18n-alt", "alt"],
  ["data-i18n-content", "content"],
];

/** The English originals, remembered the first time each element is translated. */
const originals = new WeakMap<Element, Record<string, string>>();

function translatePage(): void {
  document.documentElement.lang = language === "pt" ? "pt-BR" : "en";
  for (const [marker, attribute] of ATTRIBUTES) {
    for (const element of $$(`[${marker}]`)) {
      const saved = originals.get(element) ?? {};
      originals.set(element, saved);
      saved[marker] ??= (attribute ? element.getAttribute(attribute) : element.textContent) ?? "";
      const key = element.getAttribute(marker)!;
      const text = language === "pt" ? (PAGE[key] ?? saved[marker]) : saved[marker];
      if (attribute) element.setAttribute(attribute, text);
      else element.textContent = text;
    }
  }
}

const listeners: (() => void)[] = [];

/** Runs `listener` now and again whenever the language changes. */
export function onLanguage(listener: () => void): void {
  listeners.push(listener);
  listener();
}

/** Translates the page and wires the language button, which shows the other language. */
export function setUpLanguage(button: HTMLButtonElement): void {
  const apply = () => {
    translatePage();
    button.textContent = language === "pt" ? "EN" : "PT";
    button.setAttribute("aria-label", language === "pt" ? "Read in English" : "Ler em português");
  };
  onLanguage(apply);
  button.addEventListener("click", () => {
    language = language === "pt" ? "en" : "pt";
    try {
      localStorage.setItem(STORAGE_KEY, language);
    } catch {
      // Without storage the choice lasts until the page closes.
    }
    for (const listener of listeners) listener();
  });
}
