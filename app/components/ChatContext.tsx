"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { usePathname } from "next/navigation";

export interface ExperimentContextState {
  title: string;
  theory: string;
  extraContext: string;
  liveTelemetry: string;
  path: string;
  updatedAt: number;
}

export interface ExperimentContextValue {
  experimentData: ExperimentContextState;
  setExperimentData: (next: {
    title?: string;
    theory?: string;
    extraContext?: unknown;
    liveTelemetry?: unknown;
  }) => void;
  updateTelemetry: (telemetry: unknown) => void;
}

export function serializeContextField(val: unknown, maxLen = 1500): string {
  if (val === undefined || val === null) return "";
  if (typeof val === "string") {
    return val.trim().slice(0, maxLen);
  }
  try {
    return JSON.stringify(val).slice(0, maxLen);
  } catch {
    return String(val).slice(0, maxLen);
  }
}

const ChatContext = createContext<ExperimentContextValue>({
  experimentData: {
    title: "",
    theory: "",
    extraContext: "",
    liveTelemetry: "",
    path: "",
    updatedAt: 0,
  },
  setExperimentData: () => {},
  updateTelemetry: () => {},
});

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const [experimentDataState, setExperimentDataState] =
    useState<ExperimentContextState>({
      title: "",
      theory: "",
      extraContext: "",
      liveTelemetry: "",
      path: "",
      updatedAt: 0,
    });

  // Prevent stale context when navigating between pages.
  useEffect(() => {
    setExperimentDataState((prev) => {
      if (prev.path === pathname) return prev;
      return {
        title: "",
        theory: "",
        extraContext: "",
        liveTelemetry: "",
        path: pathname,
        updatedAt: Date.now(),
      };
    });
  }, [pathname]);

  const setExperimentData = useCallback(
    (next: {
      title?: string;
      theory?: string;
      extraContext?: unknown;
      liveTelemetry?: unknown;
    }) => {
      const nextExtra = serializeContextField(next?.extraContext);
      const hasTelemetryProp = next && "liveTelemetry" in next;
      const nextTelemetry = hasTelemetryProp
        ? serializeContextField(next.liveTelemetry)
        : undefined;

      setExperimentDataState((prev) => {
        const preservedTelemetry =
          nextTelemetry !== undefined
            ? nextTelemetry
            : prev.path === pathname
            ? prev.liveTelemetry
            : "";

        return {
          title: next?.title ?? "",
          theory: next?.theory ?? "",
          extraContext: nextExtra,
          liveTelemetry: preservedTelemetry,
          path: pathname,
          updatedAt: Date.now(),
        };
      });
    },
    [pathname]
  );

  const updateTelemetry = useCallback(
    (telemetry: unknown) => {
      const serialized = serializeContextField(telemetry);
      setExperimentDataState((prev) => {
        if (prev.path === pathname && prev.liveTelemetry === serialized) {
          return prev;
        }
        return {
          title: prev.path === pathname ? prev.title : "",
          theory: prev.path === pathname ? prev.theory : "",
          extraContext: prev.path === pathname ? prev.extraContext : "",
          liveTelemetry: serialized,
          path: pathname,
          updatedAt: Date.now(),
        };
      });
    },
    [pathname]
  );

  const value = useMemo(
    () => ({
      experimentData: experimentDataState,
      setExperimentData,
      updateTelemetry,
    }),
    [experimentDataState, setExperimentData, updateTelemetry]
  );

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChat() {
  return useContext(ChatContext);
}
