import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Atmospheric depth for the hero: rising embers (gold / crimson / violet) in three depth
 * bands plus slow volumetric smoke sprites. Lazy-loaded; the render loop runs only while
 * the hero is on screen (frameloop "never" otherwise), and all GPU resources are disposed
 * on unmount.
 */

function makeSprite(soft: boolean) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d')!;
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  if (soft) { g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(.5, 'rgba(255,255,255,.15)'); g.addColorStop(1, 'rgba(255,255,255,0)'); }
  else { g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.7)'); g.addColorStop(1, 'rgba(255,255,255,0)'); }
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function Embers({ count }: { count: number }) {
  const ref = useRef<THREE.Points>(null);
  const { pointer } = useThree();
  const sprite = useMemo(() => makeSprite(false), []);
  const { geo, speed } = useMemo(() => {
    const pos = new Float32Array(count * 3), col = new Float32Array(count * 3), spd = new Float32Array(count);
    const palette = ['#F59E0B', '#F59E0B', '#F04438', '#8B5CF6', '#39D5FF'].map((h) => new THREE.Color(h));
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 22;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 14;
      pos[i * 3 + 2] = -Math.random() * 12;
      const c = palette[(Math.random() * palette.length) | 0];
      col.set([c.r, c.g, c.b], i * 3);
      spd[i] = 0.15 + Math.random() * 0.55;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return { geo: g, speed: spd };
  }, [count]);
  const mat = useMemo(() => new THREE.PointsMaterial({ size: 0.075, map: sprite, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), [sprite]);

  useEffect(() => () => { geo.dispose(); mat.dispose(); sprite.dispose(); }, [geo, mat, sprite]);

  useFrame((state, dt) => {
    const p = geo.attributes.position as THREE.BufferAttribute;
    const a = p.array as Float32Array;
    const t = state.clock.elapsedTime;
    for (let i = 0; i < count; i++) {
      a[i * 3 + 1] += speed[i] * dt;
      a[i * 3] += Math.sin(t * 0.6 + i) * 0.0025;
      if (a[i * 3 + 1] > 7) a[i * 3 + 1] = -7;
    }
    p.needsUpdate = true;
    if (ref.current) {
      ref.current.rotation.y = THREE.MathUtils.lerp(ref.current.rotation.y, pointer.x * 0.12, 0.04);
      ref.current.rotation.x = THREE.MathUtils.lerp(ref.current.rotation.x, -pointer.y * 0.06, 0.04);
    }
  });
  return <points ref={ref} geometry={geo} material={mat} />;
}

function Smoke({ count }: { count: number }) {
  const group = useRef<THREE.Group>(null);
  const sprite = useMemo(() => makeSprite(true), []);
  const items = useMemo(() => Array.from({ length: count }, (_, i) => ({
    x: (Math.random() - 0.5) * 18, y: -4 + Math.random() * 3, z: -2 - Math.random() * 6,
    s: 5 + Math.random() * 6, rot: Math.random() * Math.PI, v: 0.02 + Math.random() * 0.04,
    color: i % 3 === 0 ? '#8B5CF6' : i % 3 === 1 ? '#F04438' : '#17121E',
  })), [count]);
  const mats = useMemo(() => items.map((it) => new THREE.SpriteMaterial({ map: sprite, color: it.color, transparent: true, opacity: 0.32, depthWrite: false })), [items, sprite]);
  useEffect(() => () => { mats.forEach((m) => m.dispose()); sprite.dispose(); }, [mats, sprite]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    group.current?.children.forEach((c, i) => {
      const it = items[i];
      c.position.x = it.x + Math.sin(t * it.v * 4 + i) * 0.8;
      (c as THREE.Sprite).material.rotation = it.rot + t * it.v;
    });
  });
  return (
    <group ref={group}>
      {items.map((it, i) => <sprite key={i} material={mats[i]} position={[it.x, it.y, it.z]} scale={[it.s, it.s, 1]} />)}
    </group>
  );
}

export default function HeroScene({ active, mobile }: { active: boolean; mobile: boolean }) {
  return (
    <Canvas
      className="!absolute inset-0"
      frameloop={active ? 'always' : 'never'}
      dpr={[1, mobile ? 1.25 : 1.75]}
      camera={{ position: [0, 0, 6], fov: 60 }}
      gl={{ antialias: false, alpha: true, powerPreference: 'low-power' }}
      aria-hidden
    >
      <Smoke count={mobile ? 5 : 9} />
      <Embers count={mobile ? 260 : 700} />
    </Canvas>
  );
}
