// Screen flow. Same order and numbers as section 4 of the prompt.
// type: A instructions | B timer | B2 step | C phase complete | D move the cup
//       E stop sign | F phase title | G reminder and timer | H end of game
// min: length of the timer in minutes. auto: the timer starts after the recording.
const C = { roles: "#7a7300", crea: "#ae431e", cafetal: "#7a7300", alto: "#ae431e",
  posc: "#186049", tost: "#d98327", cafe: "#4a943e", cata: "#953f10" };

const SCREENS = [
  { n: 1,  type: "home" },
  { n: 2,  type: "A", img: "mision", audio: "mision" },
  { n: 3,  type: "D", img: "mover_fase1", audio: "mover_fase1", color: C.roles },
  // Fase 1
  { n: 4,  type: "A", img: "fase1", audio: "fase1", color: C.roles },
  { n: 5,  type: "C" },
  { n: 6,  type: "D", img: "mover_fase2", audio: "mover_fase2", color: C.crea },
  // Fase 2
  { n: 7,  type: "A", img: "fase2", audio: "fase2", color: C.crea },
  { n: 8,  type: "C" },
  { n: 9,  type: "D", img: "mover_fase3", audio: "mover_fase3", color: C.cafetal },
  // Fase 3
  { n: 10, type: "F", img: "fase3_titulo", color: C.cafetal },
  { n: 11, type: "A", img: "fase3", audio: "fase3", color: C.cafetal },
  { n: 12, type: "A", img: "fase3.1", audio: "fase3.1", color: C.cafetal },
  { n: 13, type: "B", img: "fase3.1", min: 10, color: C.cafetal },
  { n: 14, type: "C" },
  { n: 15, type: "D", img: "mover_alto1", audio: "mover_alto1", color: C.alto },
  // Señal de Alto 1
  { n: 16, type: "E", img: "alto1", audio: "alto1", color: C.alto },
  { n: 17, type: "D", img: "mover_fase4", audio: "mover_fase4", color: C.posc },
  // Fase 4
  { n: 18, type: "F", img: "fase4_titulo", color: C.posc },
  { n: 19, type: "A", img: "fase4", audio: "fase4", color: C.posc },
  { n: 20, type: "A", img: "fase4.1", audio: "fase4.1", color: C.posc },
  { n: 21, type: "B", img: "fase4.1", min: 10, color: C.posc },
  { n: 22, type: "C" },
  { n: 23, type: "D", img: "mover_fase5", audio: "mover_fase5", color: C.tost },
  // Fase 5
  { n: 24, type: "F", img: "fase5_titulo", color: C.tost },
  { n: 25, type: "A", img: "fase5", audio: "fase5", color: C.tost },
  // Screen 26 (fase5.1.png) is left out: no such image or recording was supplied. To add it:
  // { n: 26, type: "A", img: "fase5.1", audio: "fase5.1", color: C.tost },
  { n: 27, type: "B2", img: "fase5_paso1", audio: "fase5_paso1", min: 5, auto: true, color: C.tost, circle: [1199.5, 1300, 668] },
  { n: 28, type: "B2", img: "fase5_paso2", audio: "fase5_paso2", min: 3, auto: true, color: C.tost, circle: [1185, 1270, 716] },
  { n: 29, type: "B2", img: "fase5_paso3", audio: "fase5_paso3", min: 5, auto: true, color: C.tost, circle: [1199.5, 1300, 668] },
  { n: 30, type: "B2", img: "fase5_paso4", audio: "fase5_paso4", min: 3, auto: true, color: C.tost, circle: [1199.5, 1270, 716] },
  { n: 31, type: "B2", img: "fase5_paso5", audio: "fase5_paso5", min: 3, auto: true, color: C.tost, circle: [1199.5, 1300, 668] },
  { n: 32, type: "C" },
  { n: 33, type: "D", img: "fase5_paso6", audio: "mover_alto2", color: C.alto },
  // Señal de Alto 2 (same recording as the first: both cards say "Lean la Señal de Alto")
  { n: 34, type: "E", img: "alto2", audio: "alto1", color: C.alto },
  { n: 35, type: "D", img: "mover_fase6", audio: "mover_fase6", color: C.cafe },
  // Fase 6
  { n: 36, type: "F", img: "fase6_titulo", color: C.cafe },
  { n: 37, type: "A", img: "fase6", audio: "fase6", color: C.cafe },
  { n: 38, type: "G", img: "storyboard", min: 10, color: C.cafe, circle: [1196.5, 1288, 690] },
  { n: 39, type: "A", img: "fase6_foda", audio: "fase6_foda", color: C.cafe },
  { n: 40, type: "G", img: "swot", min: 5, color: C.cafe, circle: [1728, 1012, 760] },
  { n: 41, type: "C" },
  { n: 42, type: "D", img: "mover_fase7", audio: "mover_fase7", color: C.cata },
  // Fase 7
  { n: 43, type: "F", img: "fase7_titulo", color: C.cata },
  { n: 44, type: "A", img: "fase7_preparacion", audio: "fase7_preparacion", color: C.cata },
  { n: 45, type: "B", img: "fase7_preparacion", min: 3, color: C.cata },
  // fase7_presentacion.png/.mp3 were not supplied: preparation image and a soft bell are used.
  { n: 46, type: "B", img: "fase7_preparacion", min: 2, color: C.cata },
  { n: 47, type: "A", img: "fase7_evaluacion", audio: "fase7_evaluacion", color: C.cata },
  { n: 48, type: "C" },
  { n: 49, type: "H", img: "cierre", audio: "cierre", color: C.cata },
];

// Part of each 2360 x 1640 image to show, so the card sits on the shared background: x, y, w, h, corner.
const FULL = [0, 0, 2360, 1640, 34], CARD = [416, 101, 1500, 1449, 34];
const CROPS = {
  fase_completa: [401, 447, 1499, 746, 34], cierre: [438, 513, 1499, 745, 34], timer: [389, 153, 1499, 1413, 34],
  fase3_titulo: [400, 171, 1638, 1232, 44], fase4_titulo: [399, 184, 1644, 1198, 44],
  fase5_titulo: [390, 212, 1667, 1254, 44], fase6_titulo: [386, 194, 1664, 1252, 44], fase7_titulo: [387, 194, 1668, 1252, 44],
  alto1: CARD, alto2: CARD, mover_alto1: CARD, fase5_paso6: CARD,
  mover_fase1: CARD, mover_fase2: CARD, mover_fase3: CARD, mover_fase4: CARD, mover_fase5: CARD, mover_fase6: CARD, mover_fase7: CARD,
};
const CIRCLE = [903, 653, 536, 537]; // the timer circle inside timer.png

// Playback gain in dB, so that all recordings sound equally loud. The files are not changed.
const GAIN = {"alto1": 8.2, "cierre": 6.7, "fase1": 8.0, "fase2": 8.0, "fase3.1": 7.5, "fase3": 6.9, "fase4.1": 7.6, "fase4": 7.8, "fase5": 5.9, "fase5_paso1": 6.8, "fase5_paso2": 6.6, "fase5_paso3": 7.2, "fase5_paso4": 8.1, "fase5_paso5": 7.0, "fase6": 5.6, "fase6_foda": 12.9, "fase7_evaluacion": 8.6, "fase7_preparacion": 6.2, "mision": 7.1, "mover_alto1": 8.4, "mover_alto2": 11.0, "mover_fase1": 10.5, "mover_fase2": 10.9, "mover_fase3": 11.3, "mover_fase4": 6.7, "mover_fase5": 6.2, "mover_fase6": 5.2, "mover_fase7": 10.8};
