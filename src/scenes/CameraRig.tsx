import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import gsap from 'gsap';
import type { Shot } from '../data/types';

interface Props {
  shot: Shot | undefined;
  shotEpoch: number;
}

export function CameraRig({ shot, shotEpoch }: Props) {
  const { camera, size } = useThree();

  useEffect(() => {
    if (!shot) return;
    const c = shot.camera;

    // 竖屏适配：按宽高比把机位拉远，并加大 fov，保证整座浮岛完整入镜、角色不被裁切。
    const aspect = size.width / size.height;
    const portrait = aspect < 1;
    const pull = portrait ? Math.min(1.85, 1 + (1 / aspect - 1) * 0.78) : 1;
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = portrait ? 50 : 42;
      camera.updateProjectionMatrix();
    }
    const scalePos = (p: [number, number, number]): [number, number, number] =>
      portrait ? [p[0] * pull, p[1] * pull, p[2] * pull] : p;

    const from = scalePos(c.from);
    const to = scalePos(c.to);
    camera.position.set(...from);
    const look = new THREE.Vector3(...c.lookAtFrom);
    camera.lookAt(look);

    const proxy = {
      px: from[0], py: from[1], pz: from[2],
      lx: c.lookAtFrom[0], ly: c.lookAtFrom[1], lz: c.lookAtFrom[2],
      t: 0,
    };
    const tween = gsap.to(proxy, {
      px: to[0], py: to[1], pz: to[2],
      lx: c.lookAtTo[0], ly: c.lookAtTo[1], lz: c.lookAtTo[2],
      t: 1,
      duration: c.duration,
      ease: c.easing || 'power2.inOut',
      onUpdate: () => {
        camera.position.set(proxy.px, proxy.py, proxy.pz);
        look.set(proxy.lx, proxy.ly, proxy.lz);
        camera.lookAt(look);
      },
    });
    return () => { tween.kill(); };
  }, [shot, shotEpoch, camera, size.width, size.height]);

  return null;
}
