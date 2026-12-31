// Job data lives in the browser, so every job page is the same static shell.
// Prebuilding the ids the demo hands out keeps navigation instant; others are built on first visit.
export function generateStaticParams() {
  const ids = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => ({ id: `j${from + i}` }));
  return [...ids(1, 11), ...ids(100, 180)];
}
export default function JobLayout({ children }: { children: React.ReactNode }) {
  return children;
}
