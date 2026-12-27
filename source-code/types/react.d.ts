// Minimal React typings so `npm run typecheck` works without @types/react.
// Component props in this project are typed explicitly; DOM attributes are not checked.
declare module "react" {
  export type ReactNode = any;
  export function useState<T>(init: T | (() => T)): [T, (v: T | ((p: T) => T)) => void];
  export function useEffect(fn: () => void | (() => void), deps?: unknown[]): void;
  export function useRef<T>(v: T): { current: T };
  export function useMemo<T>(fn: () => T, deps: unknown[]): T;
  export function useCallback<T>(fn: T, deps: unknown[]): T;
  export function useId(): string;
  export function useContext<T>(c: Context<T>): T;
  export interface Context<T> { Provider: any; _t?: T }
  export function createContext<T>(v: T): Context<T>;
  export class Component<P = {}, S = {}> { constructor(p: P); props: P; state: S; setState(s: Partial<S>): void; render(): ReactNode }
}
declare module "react/jsx-runtime" { export const jsx: any, jsxs: any, Fragment: any; export namespace JSX { type Element = any; type ElementType = any; interface ElementClass { render(): any } interface IntrinsicElements { [k: string]: any } interface IntrinsicAttributes { key?: any } } }
declare module "react-dom/client" { export function createRoot(e: Element): { render(n: any): void } }
declare module "react-icons/lu" { export const LuLayoutDashboard: any, LuPause: any, LuGraduationCap: any, LuPlay: any, LuUsers: any, LuInbox: any, LuKanban: any, LuCalendarClock: any, LuShuffle: any, LuChartColumn: any, LuShieldCheck: any, LuScrollText: any, LuFileLock2: any, LuSlidersHorizontal: any, LuMenu: any, LuX: any, LuSearch: any, LuPlus: any, LuChevronRight: any, LuChevronDown: any, LuPhone: any, LuMessageCircle: any, LuMessageSquareText: any, LuMail: any, LuGlobe: any, LuMessagesSquare: any, LuVideo: any, LuFootprints: any, LuUserPlus: any, LuCheck: any, LuTriangleAlert: any, LuInfo: any, LuEye: any, LuLogOut: any, LuLaptop: any, LuSend: any, LuArrowDownLeft: any, LuArrowUpRight: any, LuRefreshCw: any, LuFlaskConical: any, LuClock: any, LuLock: any, LuKeyRound: any, LuStickyNote: any, LuListChecks: any; }
