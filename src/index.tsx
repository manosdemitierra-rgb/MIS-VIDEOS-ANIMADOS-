import React, { useMemo } from 'react';
import {
  registerRoot,
  Composition,
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  Audio,
  staticFile,
} from 'remotion';

// Generador de audio WAV sintetizado con base rítmica de cumbia (Llamador, Alegre y Maracas)
function generarCumbiaWavDataUri(duracionSegundos: number, sampleRate = 22050): string {
  const numSamples = Math.floor(duracionSegundos * sampleRate);
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + numSamples * 2, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(36, 'data');
  view.setUint32(40, numSamples * 2, true);

  const bpm = 96; // Tempo tradicional de cumbia
  const beatDur = 60 / bpm;

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const beatPos = (t % (beatDur * 2)) / beatDur; // Ciclo de 2 tiempos
    const subBeat = (t % (beatDur / 2)) / (beatDur / 2);

    // 1. Llamador (golpe seco agudo en el contratiempo: beat 0.5 y 1.5)
    let llamador = 0;
    const offBeatDist = Math.min(Math.abs(beatPos - 0.5), Math.abs(beatPos - 1.5));
    if (offBeatDist < 0.08) {
      const env = Math.exp(-offBeatDist * 65);
      llamador = Math.sin(2 * Math.PI * 260 * t) * env * 0.45;
    }

    // 2. Tambor Alegre (bajos profundos y fondeos sincopados de cumbia)
    let alegre = 0;
    const golpesAlegre = [0.0, 0.75, 1.0, 1.25, 1.75];
    for (const g of golpesAlegre) {
      const d = Math.abs(beatPos - g);
      if (d < 0.14) {
        const env = Math.exp(-d * 32);
        const pitch = g === 0.0 || g === 1.0 ? 115 : 175;
        alegre += Math.sin(2 * Math.PI * (pitch - d * 120) * t) * env * 0.55;
      }
    }

    // 3. Maracas (semicorcheas constantes con acento)
    const maracaEnv = Math.exp(-subBeat * 14);
    const ruido = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    const maraca = ruido * maracaEnv * 0.18;

    // Entrada suave del audio en los primeros 2 segundos
    const masterFade = Math.min(1, t / 2.0);
    const sample = Math.max(-1, Math.min(1, (llamador + alegre + maraca) * masterFade));
    view.setInt16(44 + i * 2, sample * 32767, true);
  }

  let binary = '';
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return 'data:audio/wav;base64,' + btoa(binary);
}

const EscenaCumbiambero: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const audioSrc = useMemo(() => generarCumbiaWavDataUri(15), []);

  // Cronología de 15 segundos (450 frames a 30fps)
  // 0s - 2s: Oscuridad nocturna, chispazo al encender la vela
  // 2s - 8s: La llama crece e ilumina progresivamente el rostro y el sombrero vueltiao
  // 8s - 15s: Iluminación cálida estable con suave parpadeo de llama y baile sutil
  const brilloVela = interpolate(frame, [20, 60, 220, 450], [0, 0.25, 1, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Parpadeo orgánico de la llama de la vela
  const parpadeo =
    frame > 25
      ? 1 + Math.sin(frame * 0.45) * 0.06 + Math.cos(frame * 0.8) * 0.04
      : 0;

  // Movimiento sutil del cumbiambero al ritmo de la cumbia
  const vaiven = Math.sin((frame / fps) * Math.PI * 1.6) * 6 * brilloVela;

  // Luz que descubre el rostro poco a poco
  const opacidadRostro = interpolate(frame, [45, 210], [0.04, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#04060c',
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
      }}
    >
      <Audio src={audioSrc} />

      {/* Estrellas tenues en el cielo nocturno del Caribe */}
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <defs>
          {/* Halo cálido de la vela */}
          <radialGradient id="luzVela" cx="50%" cy="62%" r="48%">
            <stop offset="0%" stopColor="#ffae34" stopOpacity={0.85 * brilloVela} />
            <stop offset="35%" stopColor="#d9531e" stopOpacity={0.42 * brilloVela} />
            <stop offset="75%" stopColor="#3b1409" stopOpacity={0.15 * brilloVela} />
            <stop offset="100%" stopColor="#04060c" stopOpacity="0" />
          </radialGradient>

          {/* Iluminación cálida sobre la piel */}
          <radialGradient id="luzPiel" cx="50%" cy="70%" r="60%">
            <stop offset="0%" stopColor="#e09a5c" />
            <stop offset="65%" stopColor="#9c5a2b" />
            <stop offset="100%" stopColor="#3d1e0d" />
          </radialGradient>
        </defs>

        {/* Fondo nocturno con estrellas */}
        <rect width="1080" height="1920" fill="#04060c" />
        <circle cx="180" cy="220" r="3" fill="#ffffff" opacity="0.35" />
        <circle cx="860" cy="180" r="2.5" fill="#ffffff" opacity="0.25" />
        <circle cx="740" cy="340" r="3.5" fill="#ffffff" opacity="0.3" />
        <circle cx="290" cy="410" r="2" fill="#ffffff" opacity="0.2" />
        <circle cx="920" cy="480" r="3" fill="#ffffff" opacity="0.25" />

        {/* Resplandor ambiental de la vela */}
        <circle
          cx="540"
          cy="1180"
          r={680 * parpadeo}
          fill="url(#luzVela)"
        />

        {/* Grupo del Cumbiambero (se revela poco a poco con la luz) */}
        <g
          transform={`translate(0, ${vaiven})`}
          opacity={opacidadRostro}
        >
          {/* Camisa blanca tradicional de cumbiambero */}
          <path
            d="M 250 1580 Q 280 1230 540 1230 Q 800 1230 830 1580 L 860 1920 L 220 1920 Z"
            fill="#e8dfd5"
          />
          {/* Sombras cálidas en los pliegues de la camisa */}
          <path
            d="M 340 1320 Q 420 1500 390 1920 L 220 1920 L 250 1580 Z"
            fill="#b89f8d"
            opacity="0.45"
          />
          <path
            d="M 740 1320 Q 660 1500 690 1920 L 860 1920 L 830 1580 Z"
            fill="#b89f8d"
            opacity="0.45"
          />

          {/* Pañuelo rojo (rabo e' gallo) anudado al cuello */}
          <path
            d="M 430 1220 Q 540 1310 650 1220 L 620 1280 Q 540 1350 460 1280 Z"
            fill="#c81d25"
          />
          <path d="M 520 1295 L 490 1440 L 545 1410 Z" fill="#a4161a" />
          <path d="M 560 1295 L 595 1450 L 540 1410 Z" fill="#ba181b" />

          {/* Cuello y Rostro del cumbiambero */}
          <rect x="485" y="1110" width="110" height="140" rx="30" fill="#8c4f24" />
          <path
            d="M 405 860 C 405 740, 675 740, 675 860 C 675 1040, 625 1165, 540 1165 C 455 1165, 405 1040, 405 860 Z"
            fill="url(#luzPiel)"
          />

          {/* Cejas, ojos mirando la vela y expresión serena */}
          <path d="M 445 895 Q 480 880 510 895" stroke="#241208" strokeWidth="9" fill="none" strokeLinecap="round" />
          <path d="M 570 895 Q 600 880 635 895" stroke="#241208" strokeWidth="9" fill="none" strokeLinecap="round" />

          <ellipse cx="480" cy="925" rx="18" ry="12" fill="#f5ebe0" />
          <circle cx="480" cy="927" r="8" fill="#1c0d06" />
          <circle cx="483" cy="924" r="3" fill="#ffbe55" /> {/* Reflejo de la vela en los ojos */}

          <ellipse cx="600" cy="925" rx="18" ry="12" fill="#f5ebe0" />
          <circle cx="600" cy="927" r="8" fill="#1c0d06" />
          <circle cx="603" cy="924" r="3" fill="#ffbe55" />

          {/* Nariz y sonrisa cálida */}
          <path d="M 540 925 L 528 1005 Q 540 1018 555 1005" stroke="#5e3013" strokeWidth="7" fill="none" strokeLinecap="round" />
          <path d="M 490 1065 Q 540 1100 590 1065" stroke="#4a210b" strokeWidth="8" fill="none" strokeLinecap="round" />

          {/* Sombrero Vueltiao (Ala trenzada blanca y negra) */}
          <ellipse cx="540" cy="790" rx="340" ry="95" fill="#dfd3c3" stroke="#1a1a1a" strokeWidth="14" />
          <ellipse cx="540" cy="790" rx="285" ry="74" fill="none" stroke="#1a1a1a" strokeWidth="16" strokeDasharray="26 18" />
          <ellipse cx="540" cy="790" rx="230" ry="56" fill="none" stroke="#1a1a1a" strokeWidth="12" />

          {/* Copa del Sombrero Vueltiao */}
          <path
            d="M 380 785 C 385 620, 695 620, 700 785 Z"
            fill="#e6dccf"
            stroke="#1a1a1a"
            strokeWidth="12"
          />
          {/* Pintas negras tradicionales en la copa */}
          <path d="M 392 735 Q 540 765 688 735" stroke="#1a1a1a" strokeWidth="18" fill="none" strokeDasharray="22 14" />
          <path d="M 415 685 Q 540 710 665 685" stroke="#1a1a1a" strokeWidth="16" fill="none" strokeDasharray="18 14" />
        </g>

        {/* Mano sosteniendo la vela en primer plano */}
        <g opacity={Math.max(0.15, brilloVela)}>
          {/* Cuerpo de la vela de cera */}
          <rect x="518" y="1360" width="44" height="230" rx="8" fill="#f7ede2" />
          <rect x="518" y="1360" width="16" height="230" rx="6" fill="#ffcf87" opacity="0.6" />
          {/* Mecha */}
          <line x1="540" y1="1360" x2="540" y2="1340" stroke="#1f130c" strokeWidth="5" />

          {/* Mano del cumbiambero rodeando la vela */}
          <ellipse cx="540" cy="1510" rx="52" ry="38" fill="#9c5a2b" />
          <rect x="495" y="1475" width="90" height="22" rx="11" fill="#b06936" />
          <rect x="495" y="1502" width="90" height="22" rx="11" fill="#9c5a2b" />
          <rect x="498" y="1529" width="84" height="20" rx="10" fill="#82481f" />
        </g>

