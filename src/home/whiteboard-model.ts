export type Point = { x: number; y: number };
export type Size = { width: number; height: number };
export type CanvasContact = Point & { id: string | number };
export type Ink = { kind: 'ink'; color: string; width: number; path: string };
export type Erase = { kind: 'erase'; width: number; path: string };
export type Mark = Ink | Erase;
type Command = Mark | { kind: 'clear' };
export type History = { commands: Command[]; cursor: number };
export type HistoryAction = { type: 'commit'; mark: Mark } | { type: 'undo' | 'redo' | 'clear' };

export const initialHistory: History = { commands: [], cursor: 0 };
export const canvasCenter: Point = { x: 0, y: 0 };
// Keep brush sizes in the same range on the docked board at a fixed drawing scale.
const unitsPerPixel = 2;

export function canvasBounds(center: Point, viewport: Size) {
  const width = viewport.width * unitsPerPixel;
  const height = viewport.height * unitsPerPixel;
  return { x: center.x - width / 2, y: center.y - height / 2, width, height };
}

export function canvasPoint(point: Point, bounds: Point): Point {
  return { x: bounds.x + point.x * unitsPerPixel, y: bounds.y + point.y * unitsPerPixel };
}

export type PanAnchor = { ids: CanvasContact['id'][]; point: Point; center: Point };

export function panCanvas(previous: PanAnchor | null, contacts: readonly CanvasContact[], center: Point, middleMouse: boolean) {
  if (contacts.length < (middleMouse ? 1 : 2)) return { anchor: null, center };

  const centroid = contacts.reduce((sum, contact) => ({ x: sum.x + contact.x, y: sum.y + contact.y }), canvasCenter);
  const point = { x: centroid.x / contacts.length, y: centroid.y / contacts.length };
  if (!previous || previous.ids.length !== contacts.length || !previous.ids.every((id) => contacts.some((contact) => contact.id === id))) {
    // A pointer joining or leaving starts a new anchor at the current camera position.
    return { anchor: { ids: contacts.map(({ id }) => id), point, center }, center };
  }
  return {
    anchor: previous,
    center: {
      x: previous.center.x - (point.x - previous.point.x) * unitsPerPixel,
      y: previous.center.y - (point.y - previous.point.y) * unitsPerPixel,
    },
  };
}

export function updateHistory(history: History, action: HistoryAction): History {
  if (action.type === 'undo') {
    return history.cursor ? { ...history, cursor: history.cursor - 1 } : history;
  }
  if (action.type === 'redo') {
    return history.cursor < history.commands.length ? { ...history, cursor: history.cursor + 1 } : history;
  }
  const commands = history.commands.slice(0, history.cursor);
  commands.push(action.type === 'commit' ? action.mark : { kind: 'clear' });
  return { commands, cursor: commands.length };
}

export function drawingLayers(history: History) {
  const layers: { ink: Ink[]; erasers: Erase[] }[] = [];
  const erasers: Erase[] = [];
  let ink: Ink[] = [];
  // An eraser cuts existing ink only. Later marks can draw across the erased area.
  for (let index = history.cursor - 1; index >= 0; index--) {
    const command = history.commands[index];
    if (command.kind === 'clear') break;
    if (command.kind === 'ink') {
      ink.push(command);
    } else {
      if (ink.length) layers.push({ ink: ink.reverse(), erasers: [...erasers] });
      ink = [];
      erasers.push(command);
    }
  }
  if (ink.length) layers.push({ ink: ink.reverse(), erasers });
  return layers.reverse();
}

function coordinates({ x, y }: Point) {
  return `${Math.round(x * 10) / 10} ${Math.round(y * 10) / 10}`;
}

export function strokePath(points: Point[]) {
  const first = points[0];
  const last = points[points.length - 1];
  if (points.length === 1) return `M ${coordinates(first)} l 0.05 0`;

  let path = `M ${coordinates(first)}`;
  for (let index = 1; index < points.length - 1; index++) {
    const current = points[index];
    const next = points[index + 1];
    const middle = { x: (current.x + next.x) / 2, y: (current.y + next.y) / 2 };
    path += ` Q ${coordinates(current)} ${coordinates(middle)}`;
  }
  return `${path} L ${coordinates(last)}`;
}

