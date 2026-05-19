import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

function MedusaeParticles({ isDark }: { isDark: boolean }) {
  const meshRef = useRef<THREE.InstancedMesh | null>(null);
  const { viewport } = useThree();

  const countX = 100;
  const countY = 55;
  const count = countX * countY;

  const geometry = useMemo(() => new THREE.PlaneGeometry(1, 1), []);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
      uTheme: { value: isDark ? 1 : 0 },
    }),
    [isDark],
  );

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms,
        vertexShader: `
          uniform float uTime;
          uniform vec2 uMouse;
          varying vec2 vUv;
          varying float vSize;
          varying vec2 vPos;
          
          attribute vec3 aOffset;
          attribute float aRandom;

          float hash(vec2 p) {
            return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
          }

          float noise(vec2 p) {
            vec2 i = floor(p);
            vec2 f = fract(p);
            f = f * f * (3.0 - 2.0 * f);
            float a = hash(i);
            float b = hash(i + vec2(1.0, 0.0));
            float c = hash(i + vec2(0.0, 1.0));
            float d = hash(i + vec2(1.0, 1.0));
            return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
          }

          mat2 rotate2d(float a) {
            return mat2(cos(a), sin(a), -sin(a), cos(a));
          }

          void main() {
            vUv = uv;
            vec3 pos = aOffset;

            float driftSpeed = uTime * 0.15;
            float dx = sin(driftSpeed + pos.y * 0.5) + sin(driftSpeed * 0.5 + pos.y * 2.0);
            float dy = cos(driftSpeed + pos.x * 0.5) + cos(driftSpeed * 0.5 + pos.x * 2.0);
            pos.x += dx * 0.25;
            pos.y += dy * 0.25;

            vec2 relToMouse = pos.xy - uMouse;
            float distFromMouse = length(relToMouse);
            float angleToMouse = atan(relToMouse.y, relToMouse.x);

            float shapeFactor = noise(vec2(angleToMouse * 2.0, uTime * 0.1));
            float breathCycle = sin(uTime * 0.8);
            float currentRadius = 1.15 + breathCycle * 0.22 + (shapeFactor * 0.3);

            float rimWidth = 2.35;
            float rimInfluence = smoothstep(rimWidth, 0.0, abs(distFromMouse - currentRadius));
            float coreInfluence = smoothstep(3.1, 0.0, distFromMouse) * 0.42;
            rimInfluence = max(rimInfluence, coreInfluence);

            vec2 pushDir = normalize(relToMouse + vec2(0.0001, 0.0));
            float pushAmt = (breathCycle * 0.5 + 0.5) * 0.5;
            pos.xy += pushDir * pushAmt * rimInfluence;
            pos.z += rimInfluence * 0.3 * sin(uTime);

            float baseSize = 0.008 + (sin(uTime + pos.x) * 0.0022);
            float activeSize = 0.022;
            float currentScale = baseSize + (rimInfluence * activeSize);
            float stretch = rimInfluence * 0.012;

            vec3 transformed = position;
            transformed.x *= (currentScale + stretch);
            transformed.y *= currentScale * 0.85;

            vSize = rimInfluence;
            vPos = pos.xy;

            float finalAngle = angleToMouse;
            transformed.xy = rotate2d(finalAngle) * transformed.xy;

            gl_Position = projectionMatrix * modelViewMatrix * vec4(pos + transformed, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform float uTheme;
          varying vec2 vUv;
          varying float vSize;
          varying vec2 vPos;

          void main() {
            vec2 center = vec2(0.5);
            vec2 pos = abs(vUv - center) * 2.0;
            float d = pow(pow(pos.x, 2.6) + pow(pos.y, 2.6), 1.0 / 2.6);
            float alpha = 1.0 - smoothstep(0.8, 1.0, d);
            if (alpha < 0.01) discard;

            vec3 lightIdle = vec3(0.133, 0.157, 0.192);
            vec3 darkIdle = vec3(0.75, 0.78, 0.86);
            vec3 idle = mix(lightIdle, darkIdle, uTheme);

            vec3 lightBlue = vec3(0.224, 0.243, 0.275);
            vec3 lightRed = vec3(0.0, 0.678, 0.71);
            vec3 lightYellow = vec3(0.933, 0.933, 0.933);

            vec3 darkBlue = vec3(0.45, 0.62, 1.0);
            vec3 darkRed = vec3(1.0, 0.48, 0.42);
            vec3 darkYellow = vec3(1.0, 0.82, 0.32);

            float t = uTime * 1.2;
            float p1 = sin(vPos.x * 0.8 + t);
            float p2 = sin(vPos.y * 0.8 + t * 0.8 + p1);

            vec3 activeLight = mix(lightBlue, lightRed, p1 * 0.5 + 0.5);
            activeLight = mix(activeLight, lightYellow, p2 * 0.5 + 0.5);

            vec3 activeDark = mix(darkBlue, darkRed, p1 * 0.5 + 0.5);
            activeDark = mix(activeDark, darkYellow, p2 * 0.5 + 0.5);

            vec3 activeColor = mix(activeLight, activeDark, uTheme);

            vec3 finalColor = mix(idle, activeColor, smoothstep(0.1, 0.8, vSize));
            float finalAlpha = alpha * mix(0.4, 0.95, vSize);
            gl_FragColor = vec4(finalColor, finalAlpha);
          }
        `,
        transparent: true,
        depthWrite: false,
      }),
    [uniforms],
  );

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const offsets = new Float32Array(count * 3);
    const randoms = new Float32Array(count);
    const angles = new Float32Array(count);

    const gridWidth = 40;
    const gridHeight = 22;
    const jitter = 0.25;

    let i = 0;
    for (let y = 0; y < countY; y += 1) {
      for (let x = 0; x < countX; x += 1) {
        const u = x / (countX - 1);
        const v = y / (countY - 1);
        let px = (u - 0.5) * gridWidth;
        let py = (v - 0.5) * gridHeight;
        px += (Math.random() - 0.5) * jitter;
        py += (Math.random() - 0.5) * jitter;
        offsets[i * 3] = px;
        offsets[i * 3 + 1] = py;
        offsets[i * 3 + 2] = 0;
        randoms[i] = Math.random();
        angles[i] = Math.random() * Math.PI * 2;
        i += 1;
      }
    }

    mesh.geometry.setAttribute('aOffset', new THREE.InstancedBufferAttribute(offsets, 3));
    mesh.geometry.setAttribute('aRandom', new THREE.InstancedBufferAttribute(randoms, 1));
    mesh.geometry.setAttribute('aAngleOffset', new THREE.InstancedBufferAttribute(angles, 1));
  }, [count, countX, countY]);

  useFrame(({ clock }) => {
    const elapsed = clock.getElapsedTime();
    material.uniforms.uTime.value = elapsed;

    const orbitX = Math.cos(elapsed * 0.23) * viewport.width * 0.16;
    const orbitY = Math.sin(elapsed * 0.17) * viewport.height * 0.2;
    const rippleX = Math.sin(elapsed * 0.61) * viewport.width * 0.04;
    const rippleY = Math.cos(elapsed * 0.47) * viewport.height * 0.035;
    const targetX = orbitX + rippleX;
    const targetY = orbitY + rippleY;

    const current = material.uniforms.uMouse.value;
    const dragFactor = 0.045;
    current.x += (targetX - current.x) * dragFactor;
    current.y += (targetY - current.y) * dragFactor;
    material.uniforms.uTheme.value = isDark ? 1 : 0;
  });

  return <instancedMesh ref={meshRef} args={[geometry, material, count]} />;
}

export default function MedusaeBackground({ isDark }: { isDark: boolean }) {
  return (
    <div className="medusae-background" aria-hidden="true">
      <Canvas camera={{ position: [0, 0, 5] }} gl={{ alpha: true }}>
        <MedusaeParticles isDark={isDark} />
      </Canvas>
    </div>
  );
}
