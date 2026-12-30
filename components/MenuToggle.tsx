export default function MenuToggle({
  open,
  onToggle,
}: {
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={open ? "Close menu" : "Open menu"}
      aria-expanded={open}
      className="relative flex size-[8.97436vw] items-center justify-center md:size-[max(36px,2.5vw)]"
    >
      {/* = → - → + → one full turn → X, in 1.5s. The timing of each part lives
          in globals.css (.menu-icon). */}
      <span className="menu-icon" data-open={open || undefined}>
        <span />
        <span />
      </span>
    </button>
  );
}
