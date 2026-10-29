import { create } from "zustand";

type MobileNavigationState = {
  open: boolean;
  setOpen: (open: boolean) => void;
};

export const useMobileNavigationStore = create<MobileNavigationState>()(
  (set) => ({
    open: false,
    setOpen: (open) => set({ open }),
  }),
);

export type ContextBarKind =
  | "结论"
  | "证据"
  | "原始文档"
  | "配置"
  | "执行"
  | null;

type ContextBarState = {
  /** Breadcrumb path; the last item is the current location. */
  trail: { label: string; to?: string }[];
  /** Content-nature badge shown at the bar's right edge; null hides it. */
  kind: ContextBarKind;
  /** Pages register their trail/kind on mount and clear on unmount. */
  setContextBar: (
    trail: { label: string; to?: string }[],
    kind: ContextBarKind,
  ) => void;
  clearContextBar: () => void;
};

export const useContextBarStore = create<ContextBarState>()((set) => ({
  trail: [],
  kind: null,
  setContextBar: (trail, kind) => set({ trail, kind }),
  clearContextBar: () => set({ trail: [], kind: null }),
}));

type NoticeTone = "success" | "error" | "info";

export type Notice = {
  id: number;
  message: string;
  tone: NoticeTone;
};

type NoticeState = {
  notices: Notice[];
  notify: (message: string, tone?: NoticeTone) => void;
  dismiss: (id: number) => void;
};

let noticeId = 0;

export const useNoticeStore = create<NoticeState>()((set) => ({
  notices: [],
  notify: (message, tone = "info") => {
    const id = ++noticeId;
    set((state) => ({
      notices: [...state.notices.slice(-3), { id, message, tone }],
    }));
  },
  dismiss: (id: number) =>
    set((state) => ({
      notices: state.notices.filter((notice) => notice.id !== id),
    })),
}));
