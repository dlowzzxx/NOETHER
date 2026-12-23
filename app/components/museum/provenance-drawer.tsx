import type { Ref } from "react";

export type ProvenanceItem = Readonly<{
  label: string;
  detail: string;
}>;

export function ProvenanceDrawer({
  open,
  onClose,
  roomName,
  items,
  closeButtonRef,
}: Readonly<{
  open: boolean;
  onClose(): void;
  roomName: string;
  items: readonly ProvenanceItem[];
  closeButtonRef?: Ref<HTMLButtonElement>;
}>) {
  if (!open) return null;

  return (
    <aside
      id="museum-provenance-drawer"
      className="museum-drawer museum-drawer--provenance"
      role="dialog"
      aria-modal="true"
      aria-labelledby="provenance-title"
    >
      <button ref={closeButtonRef} type="button" className="museum-drawer-close" onClick={onClose}>Close</button>
      <span className="museum-drawer-kicker">PROVENANCE / {roomName}</span>
      <h2 id="provenance-title">What existed before this result?</h2>
      <dl>
        {items.map((item) => (
          <div key={item.label}>
            <dt>{item.label}</dt>
            <dd>{item.detail}</dd>
          </div>
        ))}
      </dl>
      <p className="museum-drawer-boundary">
        A proposal is not a verdict. A model is not evidence. Every claim stays inside its named domain.
      </p>
    </aside>
  );
}
