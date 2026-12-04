import { useEffect, useLayoutEffect, useRef, type ComponentRef, type RefObject } from 'react';
import type { View } from 'react-native';
import type { CanvasInput } from '@/home/whiteboard-input';
import type { CanvasContact } from '@/home/whiteboard-model';

export function useCanvasInput(surface: RefObject<ComponentRef<typeof View> | null>, input: CanvasInput) {
  const latest = useRef(input);
  useLayoutEffect(() => { latest.current = input; }, [input]);

  useEffect(() => {
    const view = surface.current;
    if (!view || !input.enabled) return;
    const element = view as unknown as HTMLElement;
    element.style.cursor = 'crosshair';
    const pointers = new Map<number, CanvasContact>();
    let pointerType: string | null = null;
    let middleMouse = false;

    function position(event: PointerEvent) {
      const { left, top } = element.getBoundingClientRect();
      return { id: event.pointerId, x: event.clientX - left, y: event.clientY - top };
    }

    function publish() {
      latest.current.update([...pointers.values()], middleMouse);
    }

    function down(event: PointerEvent) {
      const touch = event.pointerType === 'touch';
      if (pointerType && (pointerType !== event.pointerType || !touch)) return;
      const middle = event.pointerType === 'mouse' && event.button === 1;
      if (!touch && event.button !== 0 && !middle) return;
      event.preventDefault();
      pointerType = event.pointerType;
      middleMouse = middle;
      pointers.set(event.pointerId, position(event));
      element.setPointerCapture(event.pointerId);
      if (middleMouse) element.style.cursor = 'grabbing';
      publish();
    }

    function move(event: PointerEvent) {
      if (!pointers.has(event.pointerId)) return;
      const buttonMask = middleMouse ? 4 : 1;
      if (event.pointerType === 'mouse' && !(event.buttons & buttonMask)) {
        end(event, false);
        return;
      }
      pointers.set(event.pointerId, position(event));
      publish();
    }

    function end(event: PointerEvent, commit: boolean) {
      if (!pointers.has(event.pointerId)) return;
      if (commit) {
        pointers.set(event.pointerId, position(event));
        publish();
      }
      pointers.delete(event.pointerId);
      if (pointers.size) {
        publish();
      } else {
        pointerType = null;
        middleMouse = false;
        element.style.cursor = 'crosshair';
        latest.current.finish(commit);
      }
      if (element.hasPointerCapture(event.pointerId)) element.releasePointerCapture(event.pointerId);
    }

    function up(event: PointerEvent) { end(event, true); }
    function cancel(event: PointerEvent) { end(event, false); }
    function preventMiddleScroll(event: MouseEvent) {
      if (event.button === 1) event.preventDefault();
    }

    element.addEventListener('pointerdown', down);
    element.addEventListener('pointermove', move);
    element.addEventListener('pointerup', up);
    element.addEventListener('pointercancel', cancel);
    element.addEventListener('lostpointercapture', cancel);
    element.addEventListener('mousedown', preventMiddleScroll);
    element.addEventListener('auxclick', preventMiddleScroll);
    return () => {
      element.removeEventListener('pointerdown', down);
      element.removeEventListener('pointermove', move);
      element.removeEventListener('pointerup', up);
      element.removeEventListener('pointercancel', cancel);
      element.removeEventListener('lostpointercapture', cancel);
      element.removeEventListener('mousedown', preventMiddleScroll);
      element.removeEventListener('auxclick', preventMiddleScroll);
      for (const id of pointers.keys()) {
        if (element.hasPointerCapture(id)) element.releasePointerCapture(id);
      }
      element.style.cursor = '';
    };
  }, [input.enabled, surface]);

  return {};
}
