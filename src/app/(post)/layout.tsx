// The home page uses 16px text and fills the column. Posts use smaller text,
// so a narrower measure keeps their lines readable.
export default function PostLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="max-w-2xl">{children}</div>;
}
