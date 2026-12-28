import React from 'react';
import { registerRoot, Composition, AbsoluteFill, useCurrentFrame, interpolate } from 'remotion';

const EscenaAnimada: React.FC = () => {
  const frame = useCurrentFrame();
  const opacidad = interpolate(frame, [0, 30], [0, 1], { extrapolateRight: 'clamp' });
  const escala = interpolate(frame, [0, 30], [0.6, 1], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ backgroundColor: '#0F172A', justifyContent: 'center', alignItems: 'center', padding: 40 }}>
      <h1 style={{
        color: '#38BDF8',
        fontSize: 85,
        fontFamily: 'sans-serif',
        fontWeight: 'bold',
        textAlign: 'center',
        opacity: opacidad,
        transform: `scale(${escala})`
      }}>
        ¡Mi Primer Video Animado!
      </h1>
    </AbsoluteFill>
  );
};

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="MiVideo"
      component={EscenaAnimada}
      durationInFrames={150}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};

registerRoot(RemotionRoot);
