import Feather from '@expo/vector-icons/Feather';
import { useEffect, useMemo, useRef, useState, type ComponentProps, type ComponentRef, type Ref } from 'react';
import { Animated, Easing, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WhiteboardCanvas } from '@/home/whiteboard-canvas';
import { canvasCenter, drawingLayers } from '@/home/whiteboard-model';
import { useWhiteboard } from '@/home/whiteboard-state';
import { useReducedMotion } from '@/ui/board-hooks';
import { useDisplayStyles } from '@/ui/display-provider';
import { colors, fonts } from '@/ui/theme';

const palette = [
  ['Ink', '#283448'], ['Red', '#D14045'], ['Orange', '#DC852E'], ['Green', '#398355'],
  ['Teal', '#1B909A'], ['Blue', '#2962A8'], ['Purple', '#8754A7'],
] as const;
const brushWidths = [5, 11, 22];
type IconName = ComponentProps<typeof Feather>['name'];
type ViewRef = ComponentRef<typeof View>;
type Frame = { x: number; y: number; width: number; height: number };
type Transition = { phase: 'opening' | 'open' | 'closing'; origin: Frame };

function ToolButton({ icon, label, onPress, disabled, selected, showLabel }: {
  icon: IconName; label: string; onPress: () => void; disabled?: boolean; selected?: boolean; showLabel?: boolean;
}) {
  const { styles, control } = useDisplayStyles(baseStyles);
  return (
    <Pressable
      accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled, selected }}
      disabled={disabled} onPress={onPress}
      style={({ pressed }) => [
        styles.toolButton, selected && styles.selectedTool, pressed && styles.pressed, disabled && styles.disabled,
      ]}
    >
      <Feather name={icon} size={control(18)} color={colors.ink} />
      {showLabel && <Text style={styles.toolText}>{label}</Text>}
    </Pressable>
  );
}

function WhiteboardPanel({ panelRef, color, width, erasing, expanded, active, concealed, onColor, onWidth, onErase,
  onToggleSize, onInteractionChange }: {
  panelRef?: Ref<ViewRef>;
  color: string;
  width: number;
  erasing: boolean;
  expanded: boolean;
  active: boolean;
  concealed?: boolean;
  onColor: (color: string) => void;
  onWidth: (width: number) => void;
  onErase: () => void;
  onToggleSize: () => void;
  onInteractionChange: (interacting: boolean) => void;
}) {
  const { styles, control } = useDisplayStyles(baseStyles);
  const { history, dispatch, center, setCenter } = useWhiteboard();
  const canClear = useMemo(() => drawingLayers(history).length > 0, [history]);

  return (
    <View
      ref={panelRef} collapsable={false} style={[styles.panel, concealed && styles.concealed]}
      pointerEvents={active ? 'auto' : 'none'} aria-hidden={!active}
      accessibilityElementsHidden={!active}
      importantForAccessibility={active ? 'auto' : 'no-hide-descendants'}
    >
      <View style={styles.panelHeader}>
        <View style={styles.panelTitle}>
          <Feather name="edit-3" size={control(16)} color={colors.accent} />
          <Text accessibilityRole="header" style={styles.title}>Whiteboard</Text>
        </View>
        <View style={styles.actions}>
          <ToolButton icon="corner-up-left" label="Undo" disabled={history.cursor === 0} onPress={() => dispatch({ type: 'undo' })} />
          <ToolButton icon="corner-up-right" label="Redo" disabled={history.cursor === history.commands.length} onPress={() => dispatch({ type: 'redo' })} />
          <ToolButton icon="trash-2" label="Clear" disabled={!canClear} showLabel onPress={() => dispatch({ type: 'clear' })} />
          <ToolButton icon="crosshair" label="Return to center" disabled={center.x === 0 && center.y === 0} onPress={() => setCenter(canvasCenter)} />
          <ToolButton icon={expanded ? 'minimize-2' : 'maximize-2'} label={expanded ? 'Exit full screen' : 'Full screen'} onPress={onToggleSize} />
        </View>
      </View>
      <WhiteboardCanvas color={color} width={width} erasing={erasing} active={active} onInteractionChange={onInteractionChange} />
      <View style={styles.palette}>
        <View style={styles.toolGroup} accessibilityRole="radiogroup" accessibilityLabel="Brush color">
          {palette.map(([name, tint]) => {
            const checked = !erasing && color === tint;
            return (
              <Pressable
                key={name} accessibilityRole="radio" accessibilityLabel={name + ' ink'}
                aria-checked={checked} accessibilityState={{ checked }} onPress={() => onColor(tint)}
                style={({ pressed }) => [styles.swatch, checked && styles.selectedColor, pressed && styles.pressed]}
              >
                <View style={[styles.colorDot, { backgroundColor: tint }]} />
              </Pressable>
            );
          })}
        </View>
        <View style={styles.toolGroup} accessibilityRole="radiogroup" accessibilityLabel="Brush width">
          {brushWidths.map((size, index) => (
            <Pressable
              key={size} accessibilityRole="radio" accessibilityLabel={['Thin brush', 'Medium brush', 'Thick brush'][index]}
              aria-checked={width === size} accessibilityState={{ checked: width === size }}
              onPress={() => onWidth(size)}
              style={({ pressed }) => [styles.size, width === size && styles.selectedTool, pressed && styles.pressed]}
            >
              <View style={[styles.sizeDot, { width: 5 + index * 4, height: 5 + index * 4 }]} />
            </Pressable>
          ))}
        </View>
        <ToolButton icon="delete" label="Eraser" selected={erasing} onPress={onErase} />
      </View>
    </View>
  );
}

export function WhiteboardWidget({ onInteractionChange }: { onInteractionChange: (interacting: boolean) => void }) {
  const widget = useRef<ViewRef>(null);
  const modal = useRef<ViewRef>(null);
  const measuring = useRef(false);
  const [color, setColor] = useState<string>(palette[0][1]);
  const [width, setWidth] = useState(brushWidths[1]);
  const [erasing, setErasing] = useState(false);
  const [transition, setTransition] = useState<Transition | null>(null);
  const [viewport, setViewport] = useState<Frame | null>(null);
  const [progress] = useState(() => new Animated.Value(0));
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const phase = transition?.phase;

  useEffect(() => {
    if (!viewport || phase !== 'opening' && phase !== 'closing') return;
    const motion = Animated.timing(progress, {
      toValue: phase === 'opening' ? 1 : 0,
      duration: reducedMotion ? 0 : phase === 'opening' ? 320 : 250,
      easing: Easing.bezier(0.22, 0.7, 0.22, 1),
      useNativeDriver: process.env.EXPO_OS !== 'web',
    });
    motion.start(({ finished }) => {
      if (!finished) return;
      if (phase === 'opening') {
        setTransition((current) => current && { ...current, phase: 'open' });
      } else {
        setTransition(null);
        setViewport(null);
      }
    });
    return () => motion.stop();
  }, [phase, viewport, progress, reducedMotion]);

  function expand() {
    const view = widget.current;
    if (!view || transition || measuring.current) return;
    measuring.current = true;
    view.measureInWindow((x, y, width, height) => {
      measuring.current = false;
      if (width < 1 || height < 1) return;
      progress.setValue(0);
      setTransition({ phase: 'opening', origin: { x, y, width, height } });
    });
  }

  function collapse() {
    const view = widget.current;
    if (!view || phase !== 'open' || measuring.current) return;
    measuring.current = true;
    view.measureInWindow((x, y, width, height) => {
      measuring.current = false;
      setTransition((current) => current && {
        phase: 'closing', origin: width > 0 && height > 0 ? { x, y, width, height } : current.origin,
      });
    });
  }

  function measureViewport() {
    modal.current?.measureInWindow((x, y, width, height) => {
      if (width < 1 || height < 1) return;
      setViewport((previous) =>
        previous && previous.x === x && previous.y === y && previous.width === width && previous.height === height
          ? previous : { x, y, width, height }
      );
    });
  }

  const panelProps = {
    color, width, erasing, onInteractionChange, onWidth: setWidth,
    onColor: (value: string) => { setColor(value); setErasing(false); },
    onErase: () => setErasing((previous) => !previous),
  };

  const gutter = 12;
  const destination = viewport && {
    x: insets.left + gutter,
    y: insets.top + gutter,
    width: Math.max(1, viewport.width - insets.left - insets.right - gutter * 2),
    height: Math.max(1, viewport.height - insets.top - insets.bottom - gutter * 2),
  };

  return (
    <>
      <WhiteboardPanel
        {...panelProps} panelRef={widget} expanded={false} active={!transition}
        concealed={Boolean(transition && viewport)} onToggleSize={expand}
      />
      {transition && (
        <Modal
          transparent visible animationType="none" presentationStyle="overFullScreen"
          supportedOrientations={['portrait', 'portrait-upside-down', 'landscape-left', 'landscape-right']}
          statusBarTranslucent navigationBarTranslucent onShow={measureViewport} onRequestClose={collapse}
        >
          <View ref={modal} collapsable={false} onLayout={measureViewport} style={baseStyles.modal} accessibilityViewIsModal>
            {viewport && destination && (
              <>
                <Animated.View style={[StyleSheet.absoluteFill, baseStyles.scrim, { opacity: progress }]} />
                <Animated.View style={{
                  position: 'absolute', left: destination.x, top: destination.y,
                  width: destination.width, height: destination.height,
                  transform: [
                    { translateX: progress.interpolate({
                      inputRange: [0, 1],
                      outputRange: [transition.origin.x - viewport.x - destination.x + (transition.origin.width - destination.width) / 2, 0],
                    }) },
                    { translateY: progress.interpolate({
                      inputRange: [0, 1],
                      outputRange: [transition.origin.y - viewport.y - destination.y + (transition.origin.height - destination.height) / 2, 0],
                    }) },
                    { scaleX: progress.interpolate({ inputRange: [0, 1], outputRange: [transition.origin.width / destination.width, 1] }) },
                    { scaleY: progress.interpolate({ inputRange: [0, 1], outputRange: [transition.origin.height / destination.height, 1] }) },
                  ],
                }}>
                  <WhiteboardPanel {...panelProps} expanded active={phase === 'open'} onToggleSize={collapse} />
                </Animated.View>
              </>
            )}
          </View>
        </Modal>
      )}
    </>
  );
}

const baseStyles = StyleSheet.create({
  panel: {
    flex: 1, minHeight: 0, minWidth: 0, backgroundColor: colors.canvas,
    borderWidth: 1, borderColor: colors.line, borderRadius: 21, padding: 10, gap: 8,
  },
  concealed: { opacity: 0 },
  panelHeader: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', columnGap: 5 },
  panelTitle: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingLeft: 4 },
  title: { fontFamily: fonts.bold, color: colors.ink, fontSize: 15 },
  actions: { flexDirection: 'row', gap: 1, marginLeft: 'auto', alignItems: 'center' },
  toolButton: {
    minHeight: 40, minWidth: 40, borderRadius: 11, flexDirection: 'row', gap: 5,
    paddingHorizontal: 6, alignItems: 'center', justifyContent: 'center',
  },
  toolText: { fontFamily: fonts.medium, color: colors.ink, fontSize: 13 },
  disabled: { opacity: 0.35 },
  pressed: { opacity: 0.65 },
  selectedTool: { backgroundColor: colors.railActive },
  palette: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', columnGap: 7, rowGap: 2 },
  toolGroup: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  swatch: { width: 30, height: 34, borderWidth: 1, borderColor: 'transparent', borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  selectedColor: { borderColor: colors.outline, backgroundColor: colors.paper },
  colorDot: { width: 19, height: 19, borderRadius: 10 },
  size: { width: 30, height: 34, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  sizeDot: { borderRadius: 9, backgroundColor: colors.accent },
  modal: { flex: 1 },
  scrim: { backgroundColor: 'rgba(28, 39, 54, 0.4)' },
});
