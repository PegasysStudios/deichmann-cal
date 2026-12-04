import { createContext, use, useReducer, useState, type Dispatch, type ReactNode } from 'react';
import { canvasCenter, initialHistory, updateHistory, type History, type HistoryAction, type Point } from '@/home/whiteboard-model';

const WhiteboardContext = createContext<{
  history: History;
  dispatch: Dispatch<HistoryAction>;
  center: Point;
  setCenter: (center: Point) => void;
} | null>(null);

export function WhiteboardProvider({ children }: { children: ReactNode }) {
  const [history, dispatch] = useReducer(updateHistory, initialHistory);
  const [center, setCenter] = useState(canvasCenter);
  return <WhiteboardContext value={{ history, dispatch, center, setCenter }}>{children}</WhiteboardContext>;
}

export function useWhiteboard() {
  const board = use(WhiteboardContext);
  if (!board) throw new Error('Whiteboard is unavailable outside the app layout.');
  return board;
}
