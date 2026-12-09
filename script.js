/* ==========================================================================
   CONFIGURACIÓN EDITABLE
   Cambia aquí el número de WhatsApp o cualquier texto sin tocar la lógica.
   ========================================================================== */

const CONFIG = {
  // Reemplaza por tu número con código de país (sin +, espacios ni guiones). Ej: "573001234567"
  whatsappNumber: '57xxxxxxxxx',
  whatsappMessage: 'Trato hecho, Postre de Maracuyá. Acepto esa segunda salida',

  phases: [
    {
      title: 'Luna Nueva',
      illumination: 0.05,
      illumLabel: '5%',
      text: 'Sobreviviste al semestre, a los parciales eternos y al grupo de trabajo.'
    },
    {
      title: 'Cuarto Creciente',
      illumination: 0.40,
      illumLabel: '40%',
      text: 'Mientras llega el día de ver flores de lycoris en persona, al menos aquí ya te creció un pequeño jardín.'
    },
    {
      title: 'Gibosa Creciente',
      illumination: 0.75,
      illumLabel: '75%',
      text: 'Eso y muchos logros más has logrado. Da mucho gusto ver todo lo que has ido sacando adelante.'
    },
    {
      title: 'Luna Llena',
      illumination: 1.0,
      illumLabel: '100%',
      text: 'Antes de que diciembre pase volando y se acabe el año, quería invitarte a volver a salir. Me la paso muy bien contigo y, aunque sé que estas fechas son complicadas, nos acomodamos cuando puedas. ¿Te animas?'
    }
  ],

  evasiveTexts: [
    '¿Segura, Josefina?',
    'Snow ya aprobó el plan',
    'Opción bloqueada para espías',
    'Bueno, sí'
  ],

  finalLetter: {
    title: '¡Trato hecho, Pandebono!',
    body: '¿Qué día te queda más fácil y cuadramos? Prometo llevar mejor pulso esta vez (y confío en que vuelvas a dejar el cortador de panela en la casa).',
    signature: '— Postre de Maracuyá'
  }
};

/* ==========================================================================
   INICIALIZACIÓN Y ESTADO
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const body = document.body;

  // Capas de fondo
  const starsLayer = document.getElementById('starsLayer');
  const lanternsLayer = document.getElementById('lanternsLayer');
  const petalsLayer = document.getElementById('petalsLayer');
  const lycorisLeft = document.getElementById('lycorisLeft');
  const lycorisRight = document.getElementById('lycorisRight');
  const lycorisGarden = document.getElementById('lycorisGarden');

  // Etapa 1: Sobre
  const stageEnvelope = document.getElementById('stageEnvelope');
  const envelopeTrigger = document.getElementById('envelopeTrigger');
  const waxSeal = document.getElementById('waxSeal');
  const envelopeHint = document.getElementById('envelopeHint');

  // Etapa 2: Luna y selector
  const stageMoon = document.getElementById('stageMoon');
  const moonPhasePath = document.getElementById('moonPhasePath');
  const phaseCard = document.getElementById('phaseCard');
  const phaseTitle = document.getElementById('phaseTitle');
  const phaseText = document.getElementById('phaseText');
  const phaseSlider = document.getElementById('phaseSlider');
  const sliderFill = document.getElementById('sliderFill');
  const phaseButtons = Array.from(document.querySelectorAll('.phase-btn'));

  // Etapa 3: Respuesta y carta final
  const responseSection = document.getElementById('responseSection');
  const responseArena = document.getElementById('responseArena');
  const btnAccept = document.getElementById('btnAccept');
  const btnDecline = document.getElementById('btnDecline');
  const btnDeclineLabel = btnDecline.querySelector('span');
  const snowCameo = document.getElementById('snowCameo');

  const stageFinal = document.getElementById('stageFinal');
  const finalTitle = document.getElementById('finalTitle');
  const finalBody = document.getElementById('finalBody');
  const finalSignature = document.getElementById('finalSignature');
  const whatsappLink = document.getElementById('whatsappLink');

  // Estado de la aplicación
  let envelopeOpened = false;
  let currentPhaseIndex = 0;
  let renderedIllum = CONFIG.phases[0].illumination;
  let moonAnimFrame = null;
  let textSwitchTimeout = null;

  // Estado de la brisa nocturna para Lycoris radiata (suave y sin cortes al retroceder)
  let breezeAmp = 0;
  let breezeTarget = 0;
  let breezePhase = 0;
  let breezeFrame = null;
  let breezeLastTime = 0;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Estado del botón esquivo
  let evadeCount = 0;
  let isSurrendered = false;
  let currentTx = 0;
  let currentTy = 0;
  let lastEvadeTimestamp = 0;

  /* ------------------------------------------------------------------------
     1. Fondo estrellado y faroles chinos (SVG ligero)
     ------------------------------------------------------------------------ */

  function createStars() {
    const fragment = document.createDocumentFragment();
    const count = 52;

    for (let i = 0; i < count; i++) {
      const star = document.createElement('span');
      star.className = 'star';

      const x = ((i * 37.3 + 11) % 98) + 1;
      const y = ((i * 23.7 + 5) % 74) + 2;
      const size = i % 7 === 0 ? 2.4 : i % 3 === 0 ? 1.7 : 1.2;
      const minOpacity = (0.14 + (i % 4) * 0.05).toFixed(2);
      const maxOpacity = (0.55 + (i % 5) * 0.09).toFixed(2);
      const dur = (3.4 + (i % 6) * 0.95).toFixed(2);
      const delay = ((i * 0.63) % 5.5).toFixed(2);

      star.style.left = `${x}%`;
      star.style.top = `${y}%`;
      star.style.width = `${size}px`;
      star.style.height = `${size}px`;
      star.style.setProperty('--star-min', minOpacity);
      star.style.setProperty('--star-max', maxOpacity);
      star.style.setProperty('--star-dur', `${dur}s`);
      star.style.setProperty('--star-delay', `${delay}s`);

      fragment.appendChild(star);
    }

    starsLayer.appendChild(fragment);
  }

  function createLanternSvg(index) {
    const gradId = `lanternGlow${index}`;
    return `
      <svg viewBox="0 0 44 62" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <radialGradient id="${gradId}" cx="50%" cy="62%" r="60%">
            <stop offset="0%" stop-color="#FFF4C9" stop-opacity="0.98"/>
            <stop offset="48%" stop-color="#F2A94B" stop-opacity="0.9"/>
            <stop offset="85%" stop-color="#C84B28" stop-opacity="0.82"/>
            <stop offset="100%" stop-color="#8F221F" stop-opacity="0.72"/>
          </radialGradient>
        </defs>
        <path d="M12 6C12 4.5 16.5 3.2 22 3.2C27.5 3.2 32 4.5 32 6L38 22C40 28 38.5 38 34 48C32.2 51.5 28 53.5 22 53.5C16 53.5 11.8 51.5 10 48C5.5 38 4 28 6 22L12 6Z" fill="url(#${gradId})"/>
        <path d="M16 5.2C14.8 18 14.8 36 16.5 52.5" stroke="rgba(110, 26, 20, 0.34)" stroke-width="0.8"/>
        <path d="M28 5.2C29.2 18 29.2 36 27.5 52.5" stroke="rgba(110, 26, 20, 0.34)" stroke-width="0.8"/>
        <ellipse cx="22" cy="53.3" rx="8.8" ry="2.2" fill="#5A1C19" opacity="0.85"/>
        <circle cx="22" cy="49.5" r="3.4" fill="#FFF7D6" opacity="0.92"/>
      </svg>
    `;
  }

  function createLanterns() {
    const configs = [
      // 8 faroles base (visibles suavemente en el sobre inicial, en Luna Llena y en pantalla final)
      { x: 10, size: 28, dur: 20, delay: -3, drift: 18, opacity: 0.72, base: true },
      { x: 24, size: 36, dur: 17, delay: -10, drift: -16, opacity: 0.84, base: true },
      { x: 42, size: 22, dur: 24, delay: -6, drift: 12, opacity: 0.56, base: true },
      { x: 64, size: 32, dur: 19, delay: -14, drift: -20, opacity: 0.78, base: true },
      { x: 78, size: 26, dur: 22, delay: -2, drift: 14, opacity: 0.68, base: true },
      { x: 89, size: 34, dur: 18, delay: -12, drift: -14, opacity: 0.8, base: true },
      { x: 16, size: 20, dur: 26, delay: -16, drift: 22, opacity: 0.5, base: true },
      { x: 52, size: 25, dur: 23, delay: -8, drift: -12, opacity: 0.62, base: true },
      // 10 faroles extra para la celebración al aceptar
      { x: 6, size: 38, dur: 16, delay: -1, drift: 20, opacity: 0.88, base: false },
      { x: 32, size: 30, dur: 18, delay: -5, drift: -18, opacity: 0.8, base: false },
      { x: 48, size: 40, dur: 15, delay: -11, drift: 16, opacity: 0.9, base: false },
      { x: 70, size: 24, dur: 21, delay: -7, drift: -14, opacity: 0.68, base: false },
      { x: 84, size: 42, dur: 16, delay: -4, drift: -22, opacity: 0.9, base: false },
      { x: 20, size: 33, dur: 19, delay: -13, drift: 15, opacity: 0.82, base: false },
      { x: 58, size: 27, dur: 20, delay: -2, drift: -10, opacity: 0.72, base: false },
      { x: 93, size: 23, dur: 23, delay: -9, drift: -16, opacity: 0.64, base: false },
      { x: 36, size: 21, dur: 25, delay: -15, drift: 12, opacity: 0.58, base: false },
      { x: 74, size: 35, dur: 17, delay: -6, drift: 18, opacity: 0.84, base: false }
    ];

    const fragment = document.createDocumentFragment();

    configs.forEach((item, idx) => {
      const el = document.createElement('div');
      el.className = `lantern ${item.base ? 'lantern--base' : 'lantern--extra'}`;
      el.style.setProperty('--x', `${item.x}%`);
      el.style.setProperty('--size', `${item.size}px`);
      el.style.setProperty('--dur', `${item.dur}s`);
      el.style.setProperty('--delay', `${item.delay}s`);
      el.style.setProperty('--drift-x', `${item.drift}px`);
      el.style.setProperty('--max-opacity', `${item.opacity}`);
      el.style.setProperty('--sway-dur', `${(3.8 + (idx % 4) * 0.7).toFixed(1)}s`);
      el.style.setProperty('--sway-delay', `${(-idx * 0.5).toFixed(1)}s`);
      el.innerHTML = createLanternSvg(idx);
      fragment.appendChild(el);
    });

    lanternsLayer.appendChild(fragment);
    body.setAttribute('data-lanterns', 'gentle');
  }

  /* ------------------------------------------------------------------------
     1b. Jardín botánico de Lycoris radiata (SVG) y pétalos flotantes
     ------------------------------------------------------------------------ */

  const SVG_NS = 'http://www.w3.org/2000/svg';

  function svgEl(tag, attrs = {}) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [key, val] of Object.entries(attrs)) {
      node.setAttribute(key, String(val));
    }
    return node;
  }

  function addLycorisDefs(svg, prefix) {
    const defs = svgEl('defs');

    const aura = svgEl('radialGradient', { id: `${prefix}-aura`, cx: '50%', cy: '50%', r: '50%' });
    aura.appendChild(svgEl('stop', { offset: '0%', 'stop-color': '#E9C46A', 'stop-opacity': '0.32' }));
    aura.appendChild(svgEl('stop', { offset: '44%', 'stop-color': '#E63946', 'stop-opacity': '0.2' }));
    aura.appendChild(svgEl('stop', { offset: '100%', 'stop-color': '#B8252A', 'stop-opacity': '0' }));

    const petalFront = svgEl('linearGradient', { id: `${prefix}-petal-front`, x1: '0%', y1: '50%', x2: '100%', y2: '50%' });
    petalFront.appendChild(svgEl('stop', { offset: '0%', 'stop-color': '#9E1D23' }));
    petalFront.appendChild(svgEl('stop', { offset: '48%', 'stop-color': '#D62D35' }));
    petalFront.appendChild(svgEl('stop', { offset: '100%', 'stop-color': '#E63946' }));

    const petalBack = svgEl('linearGradient', { id: `${prefix}-petal-back`, x1: '0%', y1: '50%', x2: '100%', y2: '50%' });
    petalBack.appendChild(svgEl('stop', { offset: '0%', 'stop-color': '#7A161C' }));
    petalBack.appendChild(svgEl('stop', { offset: '55%', 'stop-color': '#B8252A' }));
    petalBack.appendChild(svgEl('stop', { offset: '100%', 'stop-color': '#CF2B33' }));

    const stemGrad = svgEl('linearGradient', { id: `${prefix}-stem`, x1: '0%', y1: '100%', x2: '0%', y2: '0%' });
    stemGrad.appendChild(svgEl('stop', { offset: '0%', 'stop-color': '#1F3A3D' }));
    stemGrad.appendChild(svgEl('stop', { offset: '100%', 'stop-color': '#2A4D46' }));

    defs.append(aura, petalFront, petalBack, stemGrad);
    svg.appendChild(defs);
  }

  function buildRecurvedTepalPath(length, curlDir) {
    const l = length;
    const c = curlDir;
    return [
      'M 0 0',
      `C ${(l * 0.22).toFixed(1)} ${(-2.1 * c).toFixed(1)}, ${(l * 0.48).toFixed(1)} ${(-4.0 * c).toFixed(1)}, ${(l * 0.74).toFixed(1)} ${(-1.5 * c).toFixed(1)}`,
      `C ${(l * 0.92).toFixed(1)} ${(0.8 * c).toFixed(1)}, ${(l * 1.04).toFixed(1)} ${(4.6 * c).toFixed(1)}, ${(l * 0.85).toFixed(1)} ${(8.6 * c).toFixed(1)}`,
      `C ${(l * 0.90).toFixed(1)} ${(5.0 * c).toFixed(1)}, ${(l * 0.76).toFixed(1)} ${(2.2 * c).toFixed(1)}, ${(l * 0.54).toFixed(1)} ${(1.1 * c).toFixed(1)}`,
      `C ${(l * 0.30).toFixed(1)} ${(0.1 * c).toFixed(1)}, ${(l * 0.14).toFixed(1)} ${(0.9 * c).toFixed(1)}, 0 0 Z`
    ].join(' ');
  }

  function buildMidribPath(length, curlDir) {
    const l = length;
    const c = curlDir;
    return `M 1 0 C ${(l * 0.36).toFixed(1)} ${(-1.5 * c).toFixed(1)}, ${(l * 0.70).toFixed(1)} ${(0.2 * c).toFixed(1)}, ${(l * 0.84).toFixed(1)} ${(5.2 * c).toFixed(1)}`;
  }

  function buildLycorisBud() {
    const g = svgEl('g', { class: 'lycoris-bud' });
    g.appendChild(svgEl('path', {
      d: 'M -3.5 2 C -4.5 -4, -2 -9, 0 -11 C 2 -9, 4.5 -4, 3.5 2 Z',
      fill: '#2A4D46'
    }));

    [
      { rot: -24, len: 16, fill: '#B8252A' },
      { rot: 2, len: 19, fill: '#D42D35' },
      { rot: 26, len: 15, fill: '#B8252A' }
    ].forEach((b) => {
      const bg = svgEl('g', { transform: `rotate(${b.rot})` });
      bg.appendChild(svgEl('path', {
        d: `M 0 0 C -3.2 ${-b.len * 0.35}, -2.4 ${-b.len * 0.78}, 0 ${-b.len} C 2.4 ${-b.len * 0.78}, 3.2 ${-b.len * 0.35}, 0 0 Z`,
        fill: b.fill
      }));
      bg.appendChild(svgEl('path', {
        d: `M 0 -2 L 0 ${(-b.len * 0.82).toFixed(1)}`,
        stroke: 'rgba(233, 196, 106, 0.35)',
        'stroke-width': '0.6',
        'stroke-linecap': 'round'
      }));
      g.appendChild(bg);
    });

    return g;
  }

  function buildLycorisBloom(prefix, headScale, tiltDeg) {
    const bloom = svgEl('g', { class: 'lycoris-bloom' });
    const inner = svgEl('g', { transform: `rotate(${tiltDeg}) scale(${headScale})` });

    inner.appendChild(svgEl('circle', {
      class: 'lycoris-aura',
      cx: '0',
      cy: '-6',
      r: '52',
      fill: `url(#${prefix}-aura)`
    }));

    const backTepals = [
      { angle: -172, len: 31, curl: -1 },
      { angle: -146, len: 33, curl: -1 },
      { angle: -118, len: 35, curl: -1 },
      { angle: -88, len: 34, curl: 1 },
      { angle: -56, len: 35, curl: 1 },
      { angle: -28, len: 32, curl: 1 },
      { angle: -4, len: 30, curl: 1 }
    ];

    const frontTepals = [
      { angle: -158, len: 29, curl: 1 },
      { angle: -130, len: 32, curl: -1 },
      { angle: -102, len: 33, curl: 1 },
      { angle: -72, len: 32, curl: -1 },
      { angle: -42, len: 31, curl: 1 },
      { angle: -16, len: 28, curl: -1 },
      { angle: 16, len: 25, curl: 1 },
      { angle: 164, len: 24, curl: -1 }
    ];

    backTepals.forEach((t) => {
      const tg = svgEl('g', { transform: `rotate(${t.angle})` });
      tg.appendChild(svgEl('path', {
        d: buildRecurvedTepalPath(t.len, t.curl),
        fill: `url(#${prefix}-petal-back)`,
        opacity: '0.88'
      }));
      inner.appendChild(tg);
    });

    frontTepals.forEach((t) => {
      const tg = svgEl('g', { transform: `rotate(${t.angle})` });
      tg.appendChild(svgEl('path', {
        d: buildRecurvedTepalPath(t.len, t.curl),
        fill: `url(#${prefix}-petal-front)`,
        opacity: '0.96'
      }));
      tg.appendChild(svgEl('path', {
        d: buildMidribPath(t.len, t.curl),
        stroke: 'rgba(92, 14, 20, 0.42)',
        'stroke-width': '0.55',
        fill: 'none',
        'stroke-linecap': 'round'
      }));
      inner.appendChild(tg);
    });

    const stamens = [
      { angle: -164, len: 48, arch: -9 },
      { angle: -148, len: 55, arch: -10 },
      { angle: -134, len: 60, arch: -8 },
      { angle: -120, len: 62, arch: -6 },
      { angle: -106, len: 64, arch: -4 },
      { angle: -92, len: 63, arch: 4 },
      { angle: -78, len: 64, arch: 6 },
      { angle: -64, len: 60, arch: 8 },
      { angle: -50, len: 57, arch: 9 },
      { angle: -36, len: 52, arch: 10 },
      { angle: -20, len: 47, arch: 9 },
      { angle: -4, len: 43, arch: 7 },
      { angle: 12, len: 39, arch: 6 },
      { angle: 174, len: 41, arch: -7 }
    ];

    stamens.forEach((s, idx) => {
      const sg = svgEl('g', { transform: `rotate(${s.angle})` });
      const endX = s.len;
      const endY = s.arch * 0.45;
      const ctrlX = s.len * 0.56;
      const ctrlY = s.arch;

      const filament = svgEl('path', {
        class: 'lycoris-stamen',
        pathLength: '100',
        d: `M 0 0 Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${endX.toFixed(1)} ${endY.toFixed(1)}`,
        stroke: idx % 2 === 0 ? '#E63946' : '#D43038',
        'stroke-width': '0.88',
        'stroke-linecap': 'round',
        fill: 'none'
      });
      filament.style.setProperty('--stamen-delay', `${(0.08 + idx * 0.025).toFixed(2)}s`);

      const anther = svgEl('ellipse', {
        class: 'lycoris-anther',
        cx: endX.toFixed(1),
        cy: endY.toFixed(1),
        rx: '1.6',
        ry: '0.95',
        fill: '#E9C46A'
      });
      anther.style.setProperty('--anther-delay', `${(0.38 + idx * 0.025).toFixed(2)}s`);

      sg.append(filament, anther);
      inner.appendChild(sg);
    });

    inner.appendChild(svgEl('path', {
      d: 'M -3.5 3.2 Q 0 -1.5 3.5 3.2 L 1.6 6.2 L -1.6 6.2 Z',
      fill: '#2A4D46'
    }));

    bloom.appendChild(inner);
    return bloom;
  }

  function buildLycorisPlant(spec, prefix) {
    const {
      tier, rootX, rootY, ctrlX, ctrlY, tipX, tipY,
      stemWidth, headScale, tiltDeg, swayWeight, gardenDelay
    } = spec;

    const plant = svgEl('g', { class: `lycoris-plant lycoris-plant--${tier}` });
    if (gardenDelay !== undefined) {
      plant.style.setProperty('--garden-delay', `${gardenDelay}s`);
    }

    const sway = svgEl('g', { class: 'lycoris-sway' });
    sway.style.transformOrigin = `${rootX}px ${rootY}px`;
    sway.style.setProperty('--sway-weight', String(swayWeight));

    sway.appendChild(svgEl('path', {
      class: 'lycoris-stem',
      pathLength: '100',
      d: `M ${rootX} ${rootY} Q ${ctrlX} ${ctrlY} ${tipX} ${tipY}`,
      stroke: `url(#${prefix}-stem)`,
      'stroke-width': String(stemWidth),
      'stroke-linecap': 'round',
      fill: 'none'
    }));

    const tipGroup = svgEl('g', { transform: `translate(${tipX} ${tipY})` });
    if (tier !== 'final') {
      tipGroup.appendChild(buildLycorisBud());
    }
    tipGroup.appendChild(buildLycorisBloom(prefix, headScale, tiltDeg));

    sway.appendChild(tipGroup);
    plant.appendChild(sway);
    return plant;
  }

  function addBasalLeaves(svg, leaves, leafClass, gardenDelayBase) {
    leaves.forEach((leaf, idx) => {
      const path = svgEl('path', {
        class: `lycoris-leaf ${leafClass}`,
        pathLength: '100',
        d: leaf.d,
        stroke: idx % 2 === 0 ? '#1F3A3D' : '#2A4D46',
        'stroke-width': String(leaf.w),
        'stroke-linecap': 'round',
        fill: 'none'
      });
      if (gardenDelayBase !== undefined) {
        path.style.setProperty('--garden-delay', `${(gardenDelayBase + idx * 0.08).toFixed(2)}s`);
      }
      svg.appendChild(path);
    });
  }

  function createLycorisGardens() {
    addLycorisDefs(lycorisLeft, 'lyc-l');
    addBasalLeaves(lycorisLeft, [
      { d: 'M 26 342 Q 16 292 4 252', w: 1.7 },
      { d: 'M 48 342 Q 66 300 94 268', w: 1.5 },
      { d: 'M 72 342 Q 96 312 126 292', w: 1.35 }
    ], 'lycoris-leaf--corner');

    [
      {
        tier: 'secondary',
        rootX: 18, rootY: 342, ctrlX: 38, ctrlY: 266, tipX: 46, tipY: 214,
        stemWidth: 1.55, headScale: 0.72, tiltDeg: -10, swayWeight: 0.85
      },
      {
        tier: 'secondary',
        rootX: 66, rootY: 342, ctrlX: 90, ctrlY: 264, tipX: 118, tipY: 196,
        stemWidth: 1.65, headScale: 0.8, tiltDeg: 14, swayWeight: 1.1
      },
      {
        tier: 'primary',
        rootX: 40, rootY: 342, ctrlX: 48, ctrlY: 222, tipX: 78, tipY: 122,
        stemWidth: 2.05, headScale: 0.96, tiltDeg: 6, swayWeight: 1
      }
    ].forEach((spec) => lycorisLeft.appendChild(buildLycorisPlant(spec, 'lyc-l')));

    addLycorisDefs(lycorisRight, 'lyc-r');
    addBasalLeaves(lycorisRight, [
      { d: 'M 214 342 Q 224 294 236 256', w: 1.7 },
      { d: 'M 190 342 Q 170 302 142 272', w: 1.5 },
      { d: 'M 164 342 Q 140 314 114 296', w: 1.35 }
    ], 'lycoris-leaf--corner');

    [
      {
        tier: 'secondary',
        rootX: 222, rootY: 342, ctrlX: 202, ctrlY: 270, tipX: 194, tipY: 220,
        stemWidth: 1.55, headScale: 0.72, tiltDeg: 10, swayWeight: -0.82
      },
      {
        tier: 'secondary',
        rootX: 174, rootY: 342, ctrlX: 150, ctrlY: 270, tipX: 124, tipY: 204,
        stemWidth: 1.65, headScale: 0.78, tiltDeg: -14, swayWeight: -1.08
      },
      {
        tier: 'primary',
        rootX: 200, rootY: 342, ctrlX: 190, ctrlY: 228, tipX: 162, tipY: 134,
        stemWidth: 2.05, headScale: 0.95, tiltDeg: -8, swayWeight: -0.96
      }
    ].forEach((spec) => lycorisRight.appendChild(buildLycorisPlant(spec, 'lyc-r')));

    addLycorisDefs(lycorisGarden, 'lyc-g');
    addBasalLeaves(lycorisGarden, [
      { d: 'M 142 204 Q 124 176 102 158', w: 1.4 },
      { d: 'M 238 204 Q 252 174 274 156', w: 1.35 },
      { d: 'M 366 204 Q 348 176 326 160', w: 1.35 },
      { d: 'M 464 204 Q 486 178 506 160', w: 1.4 }
    ], 'lycoris-leaf--garden', 0.16);

    [
      {
        tier: 'final',
        rootX: 132, rootY: 204, ctrlX: 126, ctrlY: 146, tipX: 116, tipY: 94,
        stemWidth: 1.65, headScale: 0.74, tiltDeg: -8, swayWeight: 0.75, gardenDelay: 0.18
      },
      {
        tier: 'final',
        rootX: 224, rootY: 204, ctrlX: 230, ctrlY: 156, tipX: 238, tipY: 112,
        stemWidth: 1.55, headScale: 0.68, tiltDeg: 6, swayWeight: -0.68, gardenDelay: 0.34
      },
      {
        tier: 'final',
        rootX: 306, rootY: 204, ctrlX: 302, ctrlY: 164, tipX: 298, tipY: 126,
        stemWidth: 1.5, headScale: 0.62, tiltDeg: -4, swayWeight: 0.62, gardenDelay: 0.48
      },
      {
        tier: 'final',
        rootX: 386, rootY: 204, ctrlX: 380, ctrlY: 154, tipX: 372, tipY: 110,
        stemWidth: 1.55, headScale: 0.69, tiltDeg: -7, swayWeight: -0.72, gardenDelay: 0.3
      },
      {
        tier: 'final',
        rootX: 472, rootY: 204, ctrlX: 478, ctrlY: 146, tipX: 488, tipY: 96,
        stemWidth: 1.65, headScale: 0.75, tiltDeg: 9, swayWeight: 0.78, gardenDelay: 0.22
      }
    ].forEach((spec) => lycorisGarden.appendChild(buildLycorisPlant(spec, 'lyc-g')));
  }

  function createFloatingPetals() {
    const petals = [
      { x: 8, size: 17, dur: 15, delay: -2, drift: 48, rotS: -22, rotE: 74, op: 0.76 },
      { x: 18, size: 14, dur: 18, delay: -9, drift: -36, rotS: 14, rotE: -68, op: 0.64 },
      { x: 28, size: 19, dur: 14, delay: -5, drift: 52, rotS: -16, rotE: 88, op: 0.8 },
      { x: 38, size: 13, dur: 19, delay: -12, drift: -42, rotS: 20, rotE: -60, op: 0.58 },
      { x: 48, size: 16, dur: 16, delay: -3, drift: 38, rotS: -28, rotE: 64, op: 0.72 },
      { x: 58, size: 18, dur: 15, delay: -11, drift: -46, rotS: 10, rotE: -82, op: 0.76 },
      { x: 68, size: 14, dur: 17, delay: -6, drift: 44, rotS: -12, rotE: 72, op: 0.66 },
      { x: 78, size: 19, dur: 14, delay: -1, drift: -52, rotS: 24, rotE: -74, op: 0.8 },
      { x: 86, size: 15, dur: 18, delay: -8, drift: 36, rotS: -18, rotE: 66, op: 0.7 },
      { x: 93, size: 16, dur: 16, delay: -14, drift: -40, rotS: 16, rotE: -70, op: 0.72 },
      { x: 22, size: 15, dur: 17, delay: -13, drift: 40, rotS: -8, rotE: 84, op: 0.68 },
      { x: 64, size: 17, dur: 15, delay: -4, drift: -34, rotS: 18, rotE: -64, op: 0.74 },
      { x: 42, size: 14, dur: 19, delay: -7, drift: 46, rotS: -20, rotE: 78, op: 0.62 },
      { x: 82, size: 13, dur: 20, delay: -10, drift: -38, rotS: 12, rotE: -58, op: 0.6 }
    ];

    const fragment = document.createDocumentFragment();
    petals.forEach((p, idx) => {
      const el = document.createElement('div');
      el.className = 'floating-petal';
      el.style.setProperty('--px', `${p.x}%`);
      el.style.setProperty('--psize', `${p.size}px`);
      el.style.setProperty('--pdur', `${p.dur}s`);
      el.style.setProperty('--pdelay', `${p.delay}s`);
      el.style.setProperty('--pdrift', `${p.drift}px`);
      el.style.setProperty('--prot-start', `${p.rotS}deg`);
      el.style.setProperty('--prot-end', `${p.rotE}deg`);
      el.style.setProperty('--pmax-op', `${p.op}`);
      el.style.setProperty('--pflutter', `${(3.6 + (idx % 4) * 0.7).toFixed(1)}s`);
      el.style.setProperty('--pflutter-delay', `${(-idx * 0.45).toFixed(2)}s`);

      const fill = idx % 2 === 0 ? '#E63946' : '#B8252A';
      el.innerHTML = `
        <svg viewBox="0 0 36 14" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path d="M1 8 C 8 2, 18 1, 27 5 C 31 7, 34 10, 31 12 C 30 9, 25 7, 19 7 C 12 7, 6 9, 1 8 Z" fill="${fill}" opacity="0.92"/>
        </svg>
      `;
      fragment.appendChild(el);
    });

    petalsLayer.appendChild(fragment);
  }

  function setBreezeTarget(target) {
    if (prefersReducedMotion) return;
    breezeTarget = target;
    if (breezeFrame === null && (breezeTarget > 0 || breezeAmp > 0.002)) {
      breezeLastTime = performance.now();
      breezeFrame = requestAnimationFrame(stepBreeze);
    }
  }

  function stepBreeze(now) {
    const dt = Math.min(0.05, (now - breezeLastTime) / 1000);
    breezeLastTime = now;

    breezeAmp += (breezeTarget - breezeAmp) * Math.min(1, dt * 2.4);
    breezePhase += dt * 1.18;

    const angle = Math.sin(breezePhase) * 1.85 * breezeAmp;
    document.documentElement.style.setProperty('--breeze-deg', `${angle.toFixed(3)}deg`);

    if (breezeTarget === 0 && breezeAmp < 0.004) {
      breezeAmp = 0;
      document.documentElement.style.setProperty('--breeze-deg', '0deg');
      breezeFrame = null;
      return;
    }

    breezeFrame = requestAnimationFrame(stepBreeze);
  }

  /* ------------------------------------------------------------------------
     2. Etapa 1: Animación de apertura del sobre y balanceo sutil del nudo
     ------------------------------------------------------------------------ */

  if (!prefersReducedMotion) {
    window.addEventListener('mousemove', (event) => {
      if (envelopeOpened) return;
      const ratio = (event.clientX / window.innerWidth) * 2 - 1;
      const tilt = Math.max(-7, Math.min(7, -ratio * 6.5));
      document.documentElement.style.setProperty('--knot-tilt', `${tilt.toFixed(2)}deg`);
    }, { passive: true });

    window.addEventListener('deviceorientation', (event) => {
      if (envelopeOpened || typeof event.gamma !== 'number') return;
      const tilt = Math.max(-9, Math.min(9, -event.gamma * 0.25));
      document.documentElement.style.setProperty('--knot-tilt', `${tilt.toFixed(2)}deg`);
    }, { passive: true });
  }

  function openEnvelope() {
    if (envelopeOpened) return;
    envelopeOpened = true;

    envelopeTrigger.classList.add('is-opening');
    envelopeHint.classList.add('is-hidden');

    window.setTimeout(() => {
      envelopeTrigger.classList.add('is-fading');
      body.setAttribute('data-lanterns', currentPhaseIndex === 3 ? 'gentle' : 'none');
    }, 1020);

    window.setTimeout(() => {
      stageEnvelope.classList.remove('is-active');
      stageEnvelope.setAttribute('aria-hidden', 'true');

      stageMoon.classList.add('is-active');
      stageMoon.setAttribute('aria-hidden', 'false');
      body.setAttribute('data-stage', 'moon');

      requestAnimationFrame(() => {
        body.setAttribute('data-lycoris', String(currentPhaseIndex));
      });
    }, 1360);
  }

  envelopeTrigger.addEventListener('click', openEnvelope);
  waxSeal.addEventListener('click', (event) => {
    event.stopPropagation();
    openEnvelope();
  });
  envelopeTrigger.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openEnvelope();
    }
  });

  /* ------------------------------------------------------------------------
     3. Etapa 2: Renderizado suave de la luna y selector sincronizado
     ------------------------------------------------------------------------ */

  function buildWaxingMoonPath(illumination) {
    const cx = 110;
    const cy = 110;
    const r = 86;

    if (illumination >= 0.995) {
      const fullR = 94;
      return `M ${cx} ${cy - fullR} A ${fullR} ${fullR} 0 1 1 ${cx} ${cy + fullR} A ${fullR} ${fullR} 0 1 1 ${cx} ${cy - fullR} Z`;
    }

    const clamped = Math.max(0.01, Math.min(0.995, illumination));
    const rx = Math.max(0.1, r * Math.abs(1 - 2 * clamped));
    const sweepTerminator = clamped < 0.5 ? 0 : 1;

    return [
      `M ${cx} ${cy - r}`,
      `A ${r} ${r} 0 0 1 ${cx} ${cy + r}`,
      `A ${rx.toFixed(2)} ${r} 0 0 ${sweepTerminator} ${cx} ${cy - r}`,
      'Z'
    ].join(' ');
  }

  function renderMoonVisual(illumination) {
    moonPhasePath.setAttribute('d', buildWaxingMoonPath(illumination));

    const glow = 0.14 + Math.pow(illumination, 1.35) * 0.86;
    const scale = 0.86 + illumination * 0.24;
    const skyWarmth = Math.max(0, (illumination - 0.5) * 2);

    document.documentElement.style.setProperty('--moon-glow', glow.toFixed(3));
    document.documentElement.style.setProperty('--moon-scale', scale.toFixed(3));
    document.documentElement.style.setProperty('--sky-warmth', skyWarmth.toFixed(3));
  }

  function animateMoonTo(targetIllum) {
    if (moonAnimFrame) {
      cancelAnimationFrame(moonAnimFrame);
    }

    const startIllum = renderedIllum;
    const delta = targetIllum - startIllum;

    if (Math.abs(delta) < 0.001) {
      renderedIllum = targetIllum;
      renderMoonVisual(targetIllum);
      return;
    }

    const duration = 540;
    const startTime = performance.now();

    function step(now) {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - t, 3);

      renderedIllum = startIllum + delta * eased;
      renderMoonVisual(renderedIllum);

      if (t < 1) {
        moonAnimFrame = requestAnimationFrame(step);
      } else {
        renderedIllum = targetIllum;
        renderMoonVisual(targetIllum);
        moonAnimFrame = null;
      }
    }

    moonAnimFrame = requestAnimationFrame(step);
  }

  function updatePhase(index, options = {}) {
    const safeIndex = Math.max(0, Math.min(CONFIG.phases.length - 1, Number(index)));
    const phase = CONFIG.phases[safeIndex];
    const isInitial = Boolean(options.immediate);

    currentPhaseIndex = safeIndex;
    body.setAttribute('data-phase', String(safeIndex));

    phaseSlider.value = String(safeIndex);
    phaseSlider.setAttribute('aria-valuenow', String(safeIndex));
    phaseSlider.setAttribute('aria-valuetext', phase.title);
    sliderFill.style.width = `${(safeIndex / (CONFIG.phases.length - 1)) * 100}%`;

    phaseButtons.forEach((btn, btnIdx) => {
      const active = btnIdx === safeIndex;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    if (isInitial) {
      renderedIllum = phase.illumination;
      renderMoonVisual(phase.illumination);
    } else {
      animateMoonTo(phase.illumination);
    }

    const stage = body.getAttribute('data-stage');
    if (stage !== 'final') {
      if (stage === 'envelope') {
        body.setAttribute('data-lanterns', 'gentle');
      } else {
        body.setAttribute('data-lanterns', safeIndex === 3 ? 'gentle' : 'none');
      }

      if (stage === 'moon') {
        body.setAttribute('data-lycoris', String(safeIndex));
        setBreezeTarget(safeIndex === 3 ? 1 : 0);
      }
    }

    const isFullMoon = safeIndex === CONFIG.phases.length - 1;
    responseSection.classList.toggle('is-visible', isFullMoon);
    responseSection.setAttribute('aria-hidden', String(!isFullMoon));

    // Ocultar a Snow si se sale de Luna Llena
    if (!isFullMoon) {
      setSnowVisible(false);
    } else if (!isSurrendered && evadeCount === 2) {
      setSnowVisible(true);
    }

    if (textSwitchTimeout) {
      clearTimeout(textSwitchTimeout);
    }

    if (isInitial) {
      phaseTitle.textContent = phase.title;
      phaseText.textContent = phase.text;
    } else {
      phaseCard.classList.add('is-switching');
      textSwitchTimeout = window.setTimeout(() => {
        phaseTitle.textContent = phase.title;
        phaseText.textContent = phase.text;
        phaseCard.classList.remove('is-switching');
      }, 160);
    }
  }

  phaseSlider.addEventListener('input', (event) => {
    const idx = Number(event.target.value);
    if (idx !== currentPhaseIndex) {
      updatePhase(idx);
    }
  });

  phaseButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.phase);
      if (idx !== currentPhaseIndex) {
        updatePhase(idx);
      }
    });
  });

  /* ------------------------------------------------------------------------
     4. Etapa 3: Botón esquivo juguetón (dentro de límites seguros) y aceptación
     ------------------------------------------------------------------------ */

  function moveEvasiveButtonSafely() {
    const arenaRect = responseArena.getBoundingClientRect();
    const acceptRect = btnAccept.getBoundingClientRect();
    const btnRect = btnDecline.getBoundingClientRect();

    const homeLeft = btnRect.left - currentTx;
    const homeRight = btnRect.right - currentTx;
    const homeTop = btnRect.top - currentTy;
    const homeBottom = btnRect.bottom - currentTy;

    const padX = 4;
    const padBottom = 4;
    const gapFromAccept = 8;

    let minTx = (arenaRect.left + padX) - homeLeft;
    let maxTx = (arenaRect.right - padX) - homeRight;
    if (minTx > maxTx) {
      minTx = 0;
      maxTx = 0;
    }

    let minTy = (acceptRect.bottom + gapFromAccept) - homeTop;
    let maxTy = (arenaRect.bottom - padBottom) - homeBottom;
    if (minTy > maxTy) {
      minTy = 0;
      maxTy = 0;
    }

    const candidates = [
      { x: minTx, y: minTy },
      { x: maxTx, y: minTy },
      { x: minTx, y: maxTy },
      { x: maxTx, y: maxTy },
      { x: minTx * 0.75, y: (minTy + maxTy) * 0.5 },
      { x: maxTx * 0.75, y: (minTy + maxTy) * 0.5 }
    ];

    let best = candidates[0];
    let maxDist = -1;

    for (const point of candidates) {
      const dx = point.x - currentTx;
      const dy = point.y - currentTy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxDist) {
        maxDist = dist;
        best = point;
      }
    }

    currentTx = Math.round(best.x);
    currentTy = Math.round(best.y);
    btnDecline.style.transform = `translate3d(${currentTx}px, ${currentTy}px, 0)`;
  }

  function setSnowVisible(visible) {
    if (!snowCameo) return;
    snowCameo.classList.toggle('is-visible', visible);
    snowCameo.setAttribute('aria-hidden', String(!visible));
  }

  function handleEvasiveAttempt(event) {
    if (isSurrendered) return;

    const now = performance.now();
    if (now - lastEvadeTimestamp < 260) {
      if (event && event.cancelable) {
        event.preventDefault();
      }
      return;
    }
    lastEvadeTimestamp = now;

    if (event && event.cancelable) {
      event.preventDefault();
    }

    const nextText = CONFIG.evasiveTexts[evadeCount];
    evadeCount += 1;

    if (nextText) {
      btnDeclineLabel.textContent = nextText;
    }

    // Mostrar a Snow únicamente mientras el botón dice "Snow ya aprobó el plan" (intento 2)
    setSnowVisible(evadeCount === 2);

    if (evadeCount >= CONFIG.evasiveTexts.length) {
      isSurrendered = true;
      setSnowVisible(false);
      currentTx = 0;
      currentTy = 0;
      btnDecline.style.transform = 'translate3d(0, 0, 0)';
      btnDecline.classList.add('is-surrendered');
      return;
    }

    moveEvasiveButtonSafely();
  }

  btnDecline.addEventListener('touchstart', (event) => {
    if (!isSurrendered) {
      handleEvasiveAttempt(event);
    }
  }, { passive: false });

  btnDecline.addEventListener('mouseenter', () => {
    if (!isSurrendered) {
      handleEvasiveAttempt();
    }
  });

  btnDecline.addEventListener('click', (event) => {
    if (!isSurrendered) {
      handleEvasiveAttempt(event);
      return;
    }

    if (performance.now() - lastEvadeTimestamp < 260) {
      return;
    }

    acceptInvitation();
  });

  window.addEventListener('resize', () => {
    if (!isSurrendered && (currentTx !== 0 || currentTy !== 0)) {
      currentTx = 0;
      currentTy = 0;
      btnDecline.style.transform = 'translate3d(0, 0, 0)';
    }
  });

  function acceptInvitation() {
    setSnowVisible(false);
    stageMoon.classList.remove('is-active');
    stageMoon.setAttribute('aria-hidden', 'true');

    body.setAttribute('data-stage', 'final');
    body.setAttribute('data-lanterns', 'celebration');
    body.setAttribute('data-lycoris', 'final');
    setBreezeTarget(1.15);
    document.documentElement.style.setProperty('--sky-warmth', '1');

    window.setTimeout(() => {
      stageFinal.classList.add('is-active');
      stageFinal.setAttribute('aria-hidden', 'false');
    }, 260);
  }

  btnAccept.addEventListener('click', acceptInvitation);

  /* ------------------------------------------------------------------------
     5. Poblar textos finales y enlace de WhatsApp
     ------------------------------------------------------------------------ */

  function initFinalLetter() {
    finalTitle.textContent = CONFIG.finalLetter.title;
    finalBody.textContent = CONFIG.finalLetter.body;
    finalSignature.textContent = CONFIG.finalLetter.signature;

    const encodedMessage = encodeURIComponent(CONFIG.whatsappMessage);
    whatsappLink.href = `https://wa.me/${CONFIG.whatsappNumber}?text=${encodedMessage}`;
  }

  // Arranque inicial
  createStars();
  createLanterns();
  createLycorisGardens();
  createFloatingPetals();
  initFinalLetter();
  updatePhase(0, { immediate: true });
});
