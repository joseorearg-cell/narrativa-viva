let mic;
let escena;
let sonido;
let gif;

let iniciado = false;
let energia = 0;
let reaccionando = false;

// 🎛️ AJUSTES (afinados para móviles)
const RUIDO_BASE = 0.012;   // ruido ambiente (ajustable)
const SENSIBILIDAD = 12;   // cuánto suma el sonido
const DECAY = 0.92;        // qué tan rápido baja
const UMBRAL_ON = 1.2;     // activa reacción
const UMBRAL_OFF = 0.3;    // vuelve a silencio

function setup() {
  noCanvas();

  escena = document.getElementById("escena");
  gif = document.getElementById("gif");

  // ocultar gif al inicio
  gif.style.display = "none";

  sonido = new p5.SoundFile(
    "reaccion.mp3",
    () => console.log("Audio cargado OK"),
    () => console.error("Error cargando audio")
  );

  // gesto obligatorio del usuario
  document.body.addEventListener("click", iniciar);
}

function iniciar() {
  if (iniciado) return;
  iniciado = true;

  // si tenés un botón de inicio
  let start = document.getElementById("start");
  if (start) start.style.display = "none";

  // activar audio web
  userStartAudio();

  // video
  escena.muted = false;
  escena.play();

  // micrófono
  mic = new p5.AudioIn();
  mic.start(() => {
    console.log("Micrófono activo");
  });

  console.log("Experiencia iniciada");
}

function draw() {
  if (!mic) return;

  let nivel = mic.getLevel();

  // 🚪 puerta de ruido (ignora ambiente)
  let nivelUtil = Math.max(0, nivel - RUIDO_BASE);

  // acumular intención
  energia += nivelUtil * SENSIBILIDAD;
  energia *= DECAY;

  console.log(
    "nivel:", nivel.toFixed(4),
    "util:", nivelUtil.toFixed(4),
    "energia:", energia.toFixed(2)
  );

  // activar reacción
  if (energia > UMBRAL_ON && !reaccionando) {
    activar();
  }

  // volver a calma
  if (energia < UMBRAL_OFF && reaccionando) {
    desactivar();
  }
}

function activar() {
  reaccionando = true;

  // efecto visual
  escena.style.filter = "contrast(1.4) saturate(1.3)";

  // mostrar GIF
  gif.style.display = "block";

  // sonido (reiniciable)
  if (sonido.isLoaded()) {
    sonido.stop();
    sonido.play();
  }

  console.log("REACCION");
}

function desactivar() {
  reaccionando = false;

  // volver a normal
  escena.style.filter = "contrast(1)";

  // ocultar GIF
  gif.style.display = "none";

  console.log("SILENCIO");
}
