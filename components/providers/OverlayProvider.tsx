"use client";

import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";

interface ToastAction {
  label: string;
  onClick: () => void;
}

interface ToastContextValue {
  showToast: (message: string, action?: ToastAction) => void;
}

interface SheetContextValue {
  openSheet: (content: ReactNode) => void;
  closeSheet: () => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);
const SheetContext = createContext<SheetContextValue | null>(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast debe usarse dentro de OverlayProvider");
  return ctx;
}

export function useSheet() {
  const ctx = useContext(SheetContext);
  if (!ctx) throw new Error("useSheet debe usarse dentro de OverlayProvider");
  return ctx;
}

export function OverlayProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{ message: string; action?: ToastAction } | null>(null);
  const [sheet, setSheet] = useState<ReactNode | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((message: string, action?: ToastAction) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setToast({ message, action });
    timerRef.current = setTimeout(() => setToast(null), action ? 7000 : 2300);
  }, []);

  const openSheet = useCallback((content: ReactNode) => {
    setDragOffset(0);
    setSheet(content);
  }, []);
  const closeSheet = useCallback(() => setSheet(null), []);

  const [dragOffset, setDragOffset] = useState(0);
  const [dragging, setDragging] = useState(false);
  const dragStartY = useRef<number | null>(null);

  function handleDragStart(event: React.PointerEvent) {
    dragStartY.current = event.clientY;
    setDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function handleDragMove(event: React.PointerEvent) {
    if (dragStartY.current === null) return;
    const delta = event.clientY - dragStartY.current;
    if (delta > 0) setDragOffset(delta);
  }
  function handleDragEnd() {
    if (dragStartY.current === null) return;
    dragStartY.current = null;
    setDragging(false);
    if (dragOffset > 110) {
      closeSheet();
    }
    setDragOffset(0);
  }

  return (
    <ToastContext.Provider value={{ showToast }}>
      <SheetContext.Provider value={{ openSheet, closeSheet }}>
        {children}

        {sheet && (
          <div
            className="fixed inset-0 z-40 flex items-end justify-center bg-[rgba(43,16,21,0.5)] [animation:fIn_.18s_ease-out]"
            onClick={closeSheet}
          >
            <div
              className="flex max-h-[calc(100%-76px)] w-full max-w-[430px] flex-col overflow-y-auto rounded-t-[22px] bg-paper px-[22px] pt-3 shadow-[0_-18px_44px_rgba(43,16,21,0.24)] [animation:upIn_.26s_cubic-bezier(.2,.8,.3,1)]"
              style={{
                paddingBottom: "calc(30px + env(safe-area-inset-bottom))",
                transform: dragOffset ? `translateY(${dragOffset}px)` : undefined,
                transition: dragging ? "none" : "transform .2s ease",
              }}
              onClick={(event) => event.stopPropagation()}
            >
              <div
                className="sticky -top-3 z-10 -mx-[22px] -mt-3 cursor-grab touch-none bg-paper px-[22px] pt-3 pb-4 active:cursor-grabbing"
                onPointerDown={handleDragStart}
                onPointerMove={handleDragMove}
                onPointerUp={handleDragEnd}
                onPointerCancel={handleDragEnd}
              >
                <div className="mx-auto h-1 w-10 rounded-full bg-line2" />
              </div>
              {sheet}
            </div>
          </div>
        )}

        {toast && (
          <div className="pointer-events-none fixed inset-x-0 bottom-[calc(61px+max(14px,env(safe-area-inset-bottom)))] z-50 flex justify-center">
            <div
              role="status"
              className="mx-4 flex w-full max-w-[398px] items-center justify-between gap-3 rounded-[28px] bg-ink py-1.5 pr-2 pl-4.5 text-[16px] font-medium text-paper [animation:upIn_.22s_ease-out]"
            >
              <span className="py-2.5">{toast.message}</span>
              {toast.action && (
                <button
                  type="button"
                  onClick={() => {
                    setToast(null);
                    toast.action?.onClick();
                  }}
                  className="pointer-events-auto min-h-11 flex-none cursor-pointer px-3.5 font-bold underline"
                >
                  {toast.action.label}
                </button>
              )}
            </div>
          </div>
        )}
      </SheetContext.Provider>
    </ToastContext.Provider>
  );
}
