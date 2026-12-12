import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import type { SceneObject } from '../data/types';
import { registerObject, unregisterObject } from './objectRegistry';
import { emitSound, popBubble } from '../audio/audio';

// ---------- 几何体工厂：type + geometryParams -> BufferGeometry ----------
function makeGeometry(type: SceneObject['type'], p: Record<string, number> = {}): THREE.BufferGeometry {
  switch (type) {
    case 'box':
      return new THREE.BoxGeometry(p.width ?? 1, p.height ?? 1, p.depth ?? 1);
    case 'sphere':
      return new THREE.SphereGeometry(p.radius ?? 0.5, p.widthSegments ?? 10, p.heightSegments ?? 8);
    case 'cylinder':
      return new THREE.CylinderGeometry(
        p.radiusTop ?? 0.5,
        p.radiusBottom ?? 0.5,
        p.height ?? 1,
        p.radialSegments ?? 8,
      );
    case 'cone':
      return new THREE.ConeGeometry(p.radius ?? 0.5, p.height ?? 1, p.radialSegments ?? 8);
    case 'capsule':
      return new THREE.CapsuleGeometry(
        p.radius ?? 0.25,
        p.length ?? 0.5,
        p.capSegments ?? 4,
        p.radialSegments ?? 8,
      );
    case 'torus':
      return new THREE.TorusGeometry(p.radius ?? 0.5, p.tube ?? 0.15, p.radialSegments ?? 8, p.tubularSegments ?? 16);
    default:
      return new THREE.BoxGeometry(1, 1, 1);
  }
}

// ---------- 点击互动效果 ----------
function playClickEffect(obj: THREE.Object3D, animation: string) {
  gsap.killTweensOf(obj.position);
  gsap.killTweensOf(obj.rotation);
  gsap.killTweensOf(obj.scale);
  const pos = obj.position.clone();
  const rot = obj.rotation.clone();
  const scl = obj.scale.clone();
  switch (animation) {
    case 'wobble':
      gsap.to(obj.rotation, { z: rot.z + 0.28, duration: 0.12, yoyo: true, repeat: 5, ease: 'sine.inOut', onComplete: () => obj.rotation.copy(rot) });
      break;
    case 'bounce':
      gsap.to(obj.position, { y: pos.y + 0.7, duration: 0.22, yoyo: true, repeat: 1, ease: 'power2.out', onComplete: () => obj.position.copy(pos) });
      break;
    case 'spin':
      gsap.to(obj.rotation, { y: rot.y + Math.PI * 2, duration: 0.7, ease: 'power2.inOut', onComplete: () => obj.rotation.copy(rot) });
      break;
    case 'jump':
      gsap.timeline({ onComplete: () => obj.position.copy(pos) })
        .to(obj.position, { y: pos.y + 1.1, duration: 0.25, ease: 'power2.out' })
        .to(obj.position, { y: pos.y, duration: 0.28, ease: 'bounce.out' });
      break;
    case 'scalePop':
      gsap.timeline({ onComplete: () => obj.scale.copy(scl) })
        .to(obj.scale, { x: scl.x * 1.28, y: scl.y * 1.28, z: scl.z * 1.28, duration: 0.16, ease: 'power2.out' })
        .to(obj.scale, { x: scl.x, y: scl.y, z: scl.z, duration: 0.24, ease: 'back.out(2)' });
      break;
  }
}

// ---------- 入场动画 ----------
function playEnterAnimation(obj: THREE.Object3D, type?: string) {
  if (!type) return;
  const materialTargets: THREE.Material[] = [];
  obj.traverse((c) => {
    const mesh = c as THREE.Mesh;
    if (mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      mats.forEach((m) => materialTargets.push(m));
    }
  });
  switch (type) {
    case 'fadeIn':
      materialTargets.forEach((m) => { m.transparent = true; m.opacity = 0; });
      gsap.to(materialTargets, {
        opacity: 1,
        duration: 0.6,
        ease: 'power2.out',
        onComplete: () => materialTargets.forEach((m) => { m.opacity = 1; }),
      });
      break;
    case 'dropIn': {
      const y = obj.position.y;
      obj.position.y = y + 6;
      gsap.to(obj.position, { y, duration: 0.7, ease: 'bounce.out' });
      break;
    }
    case 'popIn': {
      const s = obj.scale.clone();
      obj.scale.set(0.001, 0.001, 0.001);
      gsap.to(obj.scale, { x: s.x, y: s.y, z: s.z, duration: 0.55, ease: 'back.out(1.9)' });
      break;
    }
    case 'slideIn': {
      const x = obj.position.x;
      obj.position.x = x - 5;
      gsap.to(obj.position, { x, duration: 0.6, ease: 'power3.out' });
      break;
    }
  }
}

interface Props {
  data: SceneObject;
  shotKey: string;
}

export function SceneObjectNode({ data, shotKey }: Props) {
  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Mesh>(null);

  const geometry = useMemo(
    () => (data.type === 'group' ? null : makeGeometry(data.type, data.geometryParams)),
    [data.type, data.geometryParams],
  );
  const material = useMemo(() => {
    if (data.type === 'group') return null;
    const m = data.material;
    return new THREE.MeshStandardMaterial({
      color: new THREE.Color(m.color),
      roughness: m.roughness ?? 0.9,
      metalness: m.metalness ?? 0,
      flatShading: m.flatShading ?? true,
      transparent: m.transparent ?? false,
      opacity: m.opacity ?? 1,
      emissive: new THREE.Color(m.emissive ?? '#000000'),
      emissiveIntensity: m.emissiveIntensity ?? 0,
    });
  }, [data.material, data.type]);

  useEffect(() => () => {
    geometry?.dispose();
    material?.dispose();
  }, [geometry, material]);

  // 注册到全局注册表 + 入场动画（分镜切换时重新触发）
  useEffect(() => {
    const obj = (data.type === 'group' ? groupRef.current : meshRef.current) as THREE.Object3D | null;
    if (!obj) return;
    registerObject(data.id, obj);
    if (data.visible === false) obj.visible = false;
    playEnterAnimation(obj, data.enterAnimation);
    return () => unregisterObject(data.id);
    // shotKey 变化即重挂载入场动画
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data.id, shotKey]);

  const handleClick = (e: { stopPropagation: () => void }) => {
    if (!data.interactive) return;
    e.stopPropagation();
    const obj = (data.type === 'group' ? groupRef.current : meshRef.current) as THREE.Object3D | null;
    if (obj && data.onClickEffect) {
      playClickEffect(obj, data.onClickEffect.animation);
      if (data.onClickEffect.sound) emitSound(data.onClickEffect.sound);
      if (data.onClickEffect.bubbleText) popBubble(data.id, data.onClickEffect.bubbleText, obj);
    }
  };

  const position = data.position;
  const rotation = (data.rotation ?? [0, 0, 0]) as [number, number, number];
  const scale = (data.scale ?? [1, 1, 1]) as [number, number, number];

  if (data.type === 'group') {
    return (
      <group
        ref={groupRef}
        position={position}
        rotation={rotation}
        scale={scale}
        visible={data.visible !== false}
        onClick={handleClick}
      >
        {(data.children ?? []).map((c) => (
          <SceneObjectNode key={`${shotKey}-${c.id}`} data={c} shotKey={shotKey} />
        ))}
      </group>
    );
  }

  return (
    <mesh
      ref={meshRef}
      position={position}
      rotation={rotation}
      scale={scale}
      visible={data.visible !== false}
      geometry={geometry ?? undefined}
      material={material ?? undefined}
      castShadow
      receiveShadow
      onClick={handleClick}
      onPointerOver={data.interactive ? () => { document.body.style.cursor = 'pointer'; } : undefined}
      onPointerOut={data.interactive ? () => { document.body.style.cursor = 'auto'; } : undefined}
    />
  );
}
