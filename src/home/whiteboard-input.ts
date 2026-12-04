import { useLayoutEffect, useMemo, useRef, type ComponentRef, type RefObject } from 'react';
import { PanResponder, type GestureResponderEvent, type View } from 'react-native';
import type { CanvasContact } from '@/home/whiteboard-model';

export type CanvasInput = {
  enabled: boolean;
  update: (contacts: readonly CanvasContact[], middleMouse?: boolean) => void;
  finish: (commit: boolean) => void;
};

export function useCanvasInput(_surface: RefObject<ComponentRef<typeof View> | null>, input: CanvasInput) {
  const latest = useRef(input);
  useLayoutEffect(() => { latest.current = input; }, [input]);

  return useMemo(() => {
    let target: GestureResponderEvent['nativeEvent']['target'];

    function publish(touchesOnScreen: GestureResponderEvent['nativeEvent']['touches']) {
      const touches = touchesOnScreen.filter((touch) => touch.target === target);
      if (touches.length) {
        latest.current.update(touches.map((touch) => ({ id: touch.identifier, x: touch.locationX, y: touch.locationY })));
      }
    }

    function track({ nativeEvent }: GestureResponderEvent) { publish(nativeEvent.touches); }

    return PanResponder.create({
      onStartShouldSetPanResponder: () => latest.current.enabled,
      onPanResponderGrant: (event) => {
        target = event.nativeEvent.target;
        track(event);
      },
      onPanResponderStart: track,
      onPanResponderMove: track,
      onPanResponderEnd: track,
      onPanResponderRelease: ({ nativeEvent }) => {
        publish(nativeEvent.changedTouches);
        latest.current.finish(true);
      },
      onPanResponderTerminate: () => latest.current.finish(false),
      onPanResponderTerminationRequest: () => false,
    }).panHandlers;
  }, []);
}
