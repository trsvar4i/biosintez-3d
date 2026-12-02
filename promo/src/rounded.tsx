import React, { useMemo } from 'react';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const RoundedBox: React.FC<{ size: [number, number, number]; color: string; opacity?: number; emissive?: number }> = ({ size, color, opacity = 1, emissive = 0.25 }) => {
  const geo = useMemo(() => new RoundedBoxGeometry(size[0], size[1], size[2], 3, Math.min(...size) * 0.22), [size[0], size[1], size[2]]);
  return (
    <mesh geometry={geo}>
      <meshStandardMaterial color={color} roughness={0.4} metalness={0.05} emissive={color} emissiveIntensity={emissive} transparent={opacity < 1} opacity={opacity} />
    </mesh>
  );
};
