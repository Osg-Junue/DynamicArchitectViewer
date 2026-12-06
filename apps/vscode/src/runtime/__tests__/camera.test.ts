import { describe, expect, it } from 'vitest';
import { Camera } from '../camera';

/** A camera over a canvas of 800 × 600, and the transforms it gives the diagram. */
function cameraOver(reducedMotion: boolean) {
  const transforms: string[] = [];
  const canvas = {
    getBoundingClientRect: () => ({ width: 800, height: 600 }),
  } as unknown as SVGSVGElement;
  const world = {
    setAttribute: (_name: string, value: string) => transforms.push(value),
  } as unknown as SVGGElement;
  const camera = new Camera(
    canvas,
    world,
    reducedMotion,
    () => {},
    () => {},
  );
  return { camera, transforms };
}

describe('Camera', () => {
  it('eases to a point of the diagram', () => {
    const { camera } = cameraOver(false);
    camera.centerOn(1000, 1000);
    expect(camera.isEasing).toBe(true);
  });

  it('goes to a point at once when motion is reduced', () => {
    const { camera, transforms } = cameraOver(true);
    camera.centerOn(1000, 1000);
    expect(camera.isEasing).toBe(false);
    expect(transforms.at(-1)).toBe('translate(-600.0 -700.0) scale(1.0000)');
  });

  it('stays where it is for a frame timed below zero, and then goes on', () => {
    const { camera } = cameraOver(false);
    camera.centerOn(1000, 1000);
    const before = camera.visibleWorld();
    camera.advance(-8);
    expect(camera.visibleWorld()).toEqual(before);
    camera.advance(16);
    expect(camera.visibleWorld()?.x).toBeGreaterThan(before?.x ?? 0);
  });
});
