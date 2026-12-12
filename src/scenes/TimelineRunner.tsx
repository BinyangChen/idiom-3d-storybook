import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import type { Shot, AnimStep, Vec3 } from '../data/types';
import { getObject } from './objectRegistry';

// 把 AnimStep 逐个解释执行。返回用于清场的 timeline 引用由调用方管理。
export function useTimelineRunner(shot: Shot | undefined, shotEpoch: number, onShotDone: () => void) {
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const doneRef = useRef(onShotDone);
  doneRef.current = onShotDone;

  useEffect(() => {
    tlRef.current?.kill();
    if (!shot) return;
    const tl = gsap.timeline();
    tlRef.current = tl;

    shot.timeline.forEach((step: AnimStep) => {
      const obj = getObject(step.target);
      if (!obj) return;
      const ease = step.easing ?? 'power2.inOut';
      const at = step.delay ?? 0;

      if (step.action === 'show') {
        tl.call(() => { obj.visible = true; }, undefined, at);
        return;
      }
      if (step.action === 'hide') {
        tl.call(() => { obj.visible = false; }, undefined, at);
        return;
      }
      if (step.action === 'move' && step.to) {
        tl.to(obj.position, {
          x: step.to[0], y: step.to[1], z: step.to[2],
          duration: step.duration, ease, repeat: step.repeat ?? 0,
        }, at);
      } else if (step.action === 'rotate' && step.to) {
        tl.to(obj.rotation, {
          x: step.to[0], y: step.to[1], z: step.to[2],
          duration: step.duration, ease, repeat: step.repeat ?? 0,
        }, at);
      } else if (step.action === 'scale' && step.to) {
        tl.to(obj.scale, {
          x: step.to[0], y: step.to[1], z: step.to[2],
          duration: step.duration, ease, repeat: step.repeat ?? 0,
        }, at);
      } else if (step.action === 'jump') {
        const baseY = step.to ? step.to[1] : obj.position.y;
        tl.to(obj.position, { y: baseY + 1.2, duration: step.duration * 0.45, ease: 'power2.out', repeat: step.repeat ?? 0 }, at)
          .to(obj.position, { y: baseY, duration: step.duration * 0.55, ease: 'bounce.out', repeat: step.repeat ?? 0 }, at + step.duration * 0.45);
      } else if (step.action === 'shake') {
        tl.to(obj.rotation, { z: 0.22, duration: 0.08, yoyo: true, repeat: 7, ease: 'sine.inOut' }, at);
      } else if (step.action === 'path' && step.path && step.path.length >= 2) {
        const curve = new THREE.CatmullRomCurve3(step.path.map((p: Vec3) => new THREE.Vector3(p[0], p[1], p[2])));
        const proxy = { t: 0 };
        tl.to(proxy, {
          t: 1,
          duration: step.duration,
          ease,
          repeat: step.repeat ?? 0,
          onUpdate: () => {
            const pt = curve.getPoint(Math.min(1, Math.max(0, proxy.t)));
            obj.position.copy(pt);
          },
        }, at);
      }
    });

    // 翻页不再由此处按估算时间触发，改由 Overlay 的朗读完成回调驱动，
    // 确保每一句旁白都真正念完才进入下一幕（见 Overlay.tsx）。
    void doneRef;

    return () => { tl.kill(); };
  }, [shot, shotEpoch]);
}
