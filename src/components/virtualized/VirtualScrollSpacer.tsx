/**
 * Virtual scroll spacer component - creates space for off-screen items
 */

export function VirtualScrollSpacer({ height }: { height: number }) {
  if (height <= 0) return null;
  return <div style={{ height: `${height}px`, flexShrink: 0 }} />;
}
