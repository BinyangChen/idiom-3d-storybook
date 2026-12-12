import { useEffect } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import type { IdiomStory } from '../data/types';
import { useStoryStore } from '../store/useStoryStore';
import { SceneObjectNode } from './SceneObjectNode';
import { CameraRig } from './CameraRig';
import { useTimelineRunner } from './TimelineRunner';

// 同步相机/视口到全局 store（气泡投影需要）
function StoreSync() {
  const { camera, size } = useThree();
  const setCamera = useStoryStore((s) => s.setCamera);
  const setViewportSize = useStoryStore((s) => s.setViewportSize);
  useEffect(() => {
    setCamera(camera);
    setViewportSize({ width: size.width, height: size.height });
  }, [camera, size, setCamera, setViewportSize]);
  return null;
}

interface StageProps {
  story: IdiomStory;
  shotIndex: number;
  shotEpoch: number;
}

function Stage({ story, shotIndex, shotEpoch }: StageProps) {
  const shot = story.shots[shotIndex];
  const nextShot = useStoryStore((s) => s.nextShot);
  useTimelineRunner(shot, shotEpoch, nextShot);
  const t = story.theme;

  return (
    <>
      <color attach="background" args={[t.skyColor]} />
      <fog attach="fog" args={[t.fogColor ?? t.skyColor, t.fogNear ?? 18, t.fogFar ?? 45]} />
      <hemisphereLight args={[t.skyColor, t.groundColor, t.ambientIntensity ?? 1.1]} />
      <directionalLight
        color={t.sunColor}
        intensity={1.5}
        position={t.sunPosition}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-bias={-0.0015}
        shadow-normalBias={0.02}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
      />
      <CameraRig shot={shot} shotEpoch={shotEpoch} />
      <StoreSync />
      {(shot?.objects ?? []).map((obj) => (
        <SceneObjectNode key={`${shotEpoch}-${obj.id}`} data={obj} shotKey={`${shotEpoch}-${obj.id}`} />
      ))}
      <ContactShadows position={[0, 0.045, 0]} opacity={0.22} scale={16} blur={3.5} far={5} resolution={512} />
      <OrbitControls
        enablePan={false}
        enableZoom={false}
        minPolarAngle={Math.PI / 4}
        maxPolarAngle={Math.PI / 2.05}
        makeDefault
      />
    </>
  );
}

interface Props {
  story: IdiomStory | null;
  shotIndex: number;
  shotEpoch: number;
}

export function SceneCanvas({ story, shotIndex, shotEpoch }: Props) {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      camera={{ fov: 42, position: [0, 6, 12], near: 0.1, far: 100 }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.15;
      }}
    >
      {story ? (
        <Stage story={story} shotIndex={shotIndex} shotEpoch={shotEpoch} />
      ) : (
        <color attach="background" args={['#1a2440']} />
      )}
    </Canvas>
  );
}
