import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import Svg, { Defs, G, Mask, Path, Rect } from 'react-native-svg';
import { useCanvasInput } from '@/home/whiteboard-input';
import {
  canvasBounds, canvasPoint, drawingLayers, panCanvas, strokePath,
  type CanvasContact, type Mark, type PanAnchor, type Point, type Size,
} from '@/home/whiteboard-model';
import { useWhiteboard } from '@/home/whiteboard-state';
import { colors } from '@/ui/theme';

type Props = {
  color: string;
  width: number;
  erasing: boolean;
  active: boolean;
  onInteractionChange: (interacting: boolean) => void;
};

type Stroke = { kind: 'draw'; points: Point[]; color: string; width: number; erasing: boolean };
type Gesture = Stroke | { kind: 'pan'; anchor: PanAnchor | null };

const webInput: ViewStyle & { touchAction: 'none'; userSelect: 'none' } = {
  touchAction: 'none',
  userSelect: 'none',
};

function markFromStroke({ points, color, width, erasing }: Stroke): Mark {
  const path = strokePath(points);
  return erasing ? { kind: 'erase', width: Math.max(26, width * 2.8), path } : { kind: 'ink', color, width, path };
}

function StrokePath({ mark }: { mark: Mark }) {
  return (
    <Path
      d={mark.path} fill="none" stroke={mark.kind === 'ink' ? mark.color : '#000000'}
      strokeWidth={mark.width} strokeLinecap="round" strokeLinejoin="round"
    />
  );
}

export function WhiteboardCanvas({ color, width, erasing, active, onInteractionChange }: Props) {
  const { history, dispatch, center, setCenter } = useWhiteboard();
  const [viewport, setViewport] = useState<Size>({ width: 0, height: 0 });
  const [draft, setDraft] = useState<Mark | null>(null);
  const surface = useRef<ComponentRef<typeof View>>(null);
  const gesture = useRef<Gesture | null>(null);
  const camera = useRef(center);
  const frame = useRef<number | null>(null);
  const maskId = 'board-' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const layers = useMemo(() => drawingLayers(history), [history]);
  const bounds = canvasBounds(center, viewport);
  const ready = viewport.width > 0 && viewport.height > 0;
  const enabled = active && ready;

  useLayoutEffect(() => {
    if (gesture.current?.kind !== 'pan') camera.current = center;
  }, [center]);

  const finish = useCallback((commit: boolean) => {
    const current = gesture.current;
    if (!current) return;
    gesture.current = null;
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
    if (current.kind === 'pan') setCenter(camera.current);
    else if (commit) dispatch({ type: 'commit', mark: markFromStroke(current) });
    setDraft(null);
    onInteractionChange(false);
  }, [dispatch, setCenter, onInteractionChange]);

  useEffect(() => {
    if (!enabled) finish(false);
  }, [enabled, finish]);

  useEffect(() => () => {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    if (gesture.current?.kind === 'pan') setCenter(camera.current);
    if (gesture.current) onInteractionChange(false);
  }, [setCenter, onInteractionChange]);

  function update(contacts: readonly CanvasContact[], middleMouse = false) {
    if (!enabled || contacts.length === 0 || contacts.some(({ x, y }) => !Number.isFinite(x) || !Number.isFinite(y))) return;
    const current = gesture.current;
    if (!current) onInteractionChange(true);
    if (middleMouse || contacts.length > 1 || current?.kind === 'pan') {
      const move = panCanvas(current?.kind === 'pan' ? current.anchor : null, contacts, camera.current, middleMouse);
      gesture.current = { kind: 'pan', anchor: move.anchor };
      camera.current = move.center;
    } else {
      const point = canvasPoint(contacts[0], canvasBounds(camera.current, viewport));
      if (current) {
        const last = current.points[current.points.length - 1];
        if (Math.hypot(point.x - last.x, point.y - last.y) < 1) return;
        current.points.push(point);
      } else {
        gesture.current = { kind: 'draw', points: [point], color, width, erasing };
      }
    }

    if (frame.current !== null) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = null;
      const latest = gesture.current;
      if (latest?.kind === 'pan') {
        setCenter(camera.current);
        setDraft(null);
      } else if (latest) {
        setDraft(markFromStroke(latest));
      }
    });
  }

  const input = useCanvasInput(surface, { enabled, update, finish });

  const liveErase = draft?.kind === 'erase' ? draft : null;

  return (
    <View style={styles.viewport}>
      <View
        ref={surface}
        collapsable={false}
        accessibilityLabel="Whiteboard drawing area"
        style={[styles.paper, process.env.EXPO_OS === 'web' && webInput]}
        onLayout={({ nativeEvent: { layout } }) => {
          const size = { width: layout.width, height: layout.height };
          setViewport((previous) => previous.width === size.width && previous.height === size.height ? previous : size);
        }}
        {...input}
      >
        {ready && (
          <View style={StyleSheet.absoluteFill} pointerEvents="none" aria-hidden>
            <Svg width="100%" height="100%" viewBox={`${bounds.x} ${bounds.y} ${bounds.width} ${bounds.height}`}>
              <Defs>
                {layers.map(({ erasers }, index) => erasers.length > 0 && (
                  <Mask key={index} id={`${maskId}-${index}`} {...bounds}
                    maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse" maskType="luminance">
                    <Rect {...bounds} fill="#FFFFFF" />
                    {erasers.map((mark, eraserIndex) => <StrokePath key={eraserIndex} mark={mark} />)}
                  </Mask>
                ))}
                {liveErase && (
                  <Mask id={`${maskId}-live`} {...bounds}
                    maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse" maskType="luminance">
                    <Rect {...bounds} fill="#FFFFFF" />
                    <StrokePath mark={liveErase} />
                  </Mask>
                )}
              </Defs>
              <G mask={liveErase ? `url(#${maskId}-live)` : undefined}>
                {layers.map(({ ink, erasers }, index) => (
                  <G key={index} mask={erasers.length ? `url(#${maskId}-${index})` : undefined}>
                    {ink.map((mark, inkIndex) => <StrokePath key={inkIndex} mark={mark} />)}
                  </G>
                ))}
              </G>
              {draft?.kind === 'ink' && <StrokePath mark={draft} />}
            </Svg>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  viewport: {
    flex: 1, minHeight: 0,
    overflow: 'hidden', borderWidth: 1, borderColor: colors.line, borderRadius: 13, backgroundColor: colors.paper,
  },
  paper: { flex: 1, backgroundColor: '#FFFFFF' },
});
