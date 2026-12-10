import type { SlotTheme } from "./types";

export const slotTheme: SlotTheme = {
  AuthForm: {
    error: "text-[12px] text-red-600",
    field: "flex flex-col gap-[4px]",
    form: "flex flex-col gap-[16px]",
    input:
      "h-[40px] w-full rounded-[6px] border border-[var(--brand-border)] bg-[var(--brand-bg)] px-[12px] text-[15px] text-[var(--brand-fg)] placeholder:text-[var(--brand-fg-muted)] transition-colors duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]",
    label: "text-[12px] font-medium text-[var(--brand-fg-muted)]",
    link: "text-[14px] text-[var(--brand-primary)] underline underline-offset-2 transition-colors duration-150 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none hover:text-[var(--brand-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]",
    notice:
      "mt-[12px] rounded-[6px] border border-[var(--brand-border)] bg-[var(--brand-bg)] p-[12px] text-[12px] text-[var(--brand-fg-muted)]",
    root: "mx-auto w-full max-w-[420px] rounded-[6px] border border-[var(--brand-border)] bg-[var(--brand-surface)] p-[16px] font-[family-name:var(--brand-font-body)] text-[var(--brand-fg)]",
    sso: "mt-[16px] flex flex-col gap-[12px] border-t border-[var(--brand-border)] pt-[16px]",
    ssoButton:
      "h-[40px] w-full rounded-full border border-[var(--brand-border)] bg-[var(--brand-surface)] px-[16px] text-[14px] text-[var(--brand-fg)] transition-colors duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none hover:bg-[var(--brand-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]",
    submit:
      "h-[40px] w-full rounded-full bg-[var(--brand-primary)] px-[16px] text-[15px] font-semibold text-[var(--brand-surface)] transition-colors duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none hover:bg-[var(--brand-hover)] hover:text-[var(--brand-fg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]",
    title:
      "mb-[16px] text-[18px] font-semibold text-[var(--brand-fg)] font-[family-name:var(--brand-font-heading)]",
  },
  DataForm: {
    actions:
      "flex items-center justify-end gap-[12px] border-t border-[var(--brand-border)] pt-[16px]",
    checkbox:
      "h-[16px] w-[16px] rounded-[4px] border border-[var(--brand-border)] bg-[var(--brand-bg)] accent-[var(--brand-primary)] transition-colors duration-150 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]",
    error: "text-[12px] text-red-600",
    field: "flex flex-col gap-[4px]",
    input:
      "h-[40px] w-full rounded-[6px] border border-[var(--brand-border)] bg-[var(--brand-bg)] px-[12px] text-[15px] text-[var(--brand-fg)] placeholder:text-[var(--brand-fg-muted)] transition-colors duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]",
    label: "text-[12px] font-medium text-[var(--brand-fg-muted)]",
    notice:
      "rounded-[6px] border border-[var(--brand-border)] bg-[var(--brand-bg)] p-[12px] text-[12px] text-[var(--brand-fg-muted)]",
    root: "w-full max-w-[1200px] rounded-[6px] border border-[var(--brand-border)] bg-[var(--brand-surface)] p-[16px] font-[family-name:var(--brand-font-body)] text-[var(--brand-fg)] flex flex-col gap-[16px]",
    select:
      "h-[40px] w-full rounded-[6px] border border-[var(--brand-border)] bg-[var(--brand-bg)] px-[12px] text-[15px] text-[var(--brand-fg)] transition-colors duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]",
    submit:
      "h-[40px] rounded-full bg-[var(--brand-primary)] px-[16px] text-[15px] font-semibold text-[var(--brand-surface)] transition-colors duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none hover:bg-[var(--brand-hover)] hover:text-[var(--brand-fg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]",
    textarea:
      "min-h-[96px] w-full rounded-[6px] border border-[var(--brand-border)] bg-[var(--brand-bg)] p-[12px] text-[15px] text-[var(--brand-fg)] placeholder:text-[var(--brand-fg-muted)] transition-colors duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]",
  },
  DataList: {
    action:
      "h-[32px] rounded-full border border-[var(--brand-border)] bg-[var(--brand-surface)] px-[12px] text-[14px] text-[var(--brand-fg)] transition-colors duration-150 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none hover:bg-[var(--brand-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]",
    badge:
      "rounded-full border border-[var(--brand-border)] bg-[var(--brand-accent)] px-[12px] py-[2px] text-[10px] font-semibold uppercase text-[var(--brand-fg)]",
    empty: "p-[16px] text-center text-[14px] text-[var(--brand-fg-muted)]",
    error: "p-[16px] text-[14px] text-red-600",
    image: "h-[40px] w-[40px] rounded-[6px] border border-[var(--brand-border)] object-cover",
    item: "flex items-center gap-[12px] border-t border-[var(--brand-border)] p-[16px] transition-colors duration-150 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none hover:bg-[var(--brand-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]",
    itemMeta: "ml-auto text-[12px] text-[var(--brand-fg-muted)]",
    itemSubtitle: "text-[14px] text-[var(--brand-fg-muted)]",
    itemTitle:
      "text-[15px] font-semibold text-[var(--brand-fg)] font-[family-name:var(--brand-font-heading)]",
    list: "flex flex-col",
    root: "w-full max-w-[1200px] rounded-[6px] border border-[var(--brand-border)] bg-[var(--brand-surface)] font-[family-name:var(--brand-font-body)] text-[var(--brand-fg)]",
    search:
      "m-[16px] h-[40px] w-[calc(100%-32px)] rounded-[6px] border border-[var(--brand-border)] bg-[var(--brand-bg)] px-[12px] text-[15px] text-[var(--brand-fg)] placeholder:text-[var(--brand-fg-muted)] transition-colors duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]",
    skeleton:
      "m-[16px] h-[16px] rounded-[4px] bg-[var(--brand-hover)] animate-pulse motion-reduce:animate-none",
  },
  DataTable: {
    cell: "px-[16px] py-[12px] text-[15px] text-[var(--brand-fg)] align-middle",
    empty: "px-[16px] py-[16px] text-center text-[14px] text-[var(--brand-fg-muted)]",
    error: "px-[16px] py-[12px] text-[14px] text-red-600",
    filter:
      "h-[40px] rounded-[6px] border border-[var(--brand-border)] bg-[var(--brand-surface)] px-[12px] text-[14px] text-[var(--brand-fg)] transition-colors duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none hover:bg-[var(--brand-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]",
    head: "border-b border-[var(--brand-border)] bg-[var(--brand-bg)]",
    headCell:
      "px-[16px] py-[12px] text-[12px] font-semibold uppercase tracking-wide text-[var(--brand-fg-muted)] font-[family-name:var(--brand-font-heading)]",
    pageButton:
      "h-[32px] min-w-[32px] rounded-full border border-[var(--brand-border)] bg-[var(--brand-surface)] px-[12px] text-[14px] text-[var(--brand-fg)] transition-colors duration-150 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none hover:bg-[var(--brand-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]",
    pagination:
      "flex items-center justify-end gap-[4px] border-t border-[var(--brand-border)] p-[12px]",
    root: "w-full max-w-[1200px] rounded-[6px] border border-[var(--brand-border)] bg-[var(--brand-surface)] text-[15px] text-[var(--brand-fg)] font-[family-name:var(--brand-font-body)]",
    row: "border-b border-[var(--brand-border)] transition-colors duration-150 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none hover:bg-[var(--brand-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]",
    search:
      "h-[40px] w-full max-w-[280px] rounded-[6px] border border-[var(--brand-border)] bg-[var(--brand-bg)] px-[12px] text-[15px] text-[var(--brand-fg)] placeholder:text-[var(--brand-fg-muted)] transition-colors duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]",
    skeleton:
      "mx-[16px] my-[12px] h-[16px] rounded-[4px] bg-[var(--brand-hover)] animate-pulse motion-reduce:animate-none",
    table: "w-full border-collapse text-left text-[15px]",
    toolbar:
      "flex flex-wrap items-center justify-between gap-[12px] border-b border-[var(--brand-border)] p-[16px]",
  },
};
