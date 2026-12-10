/** Re-mounts on every admin navigation, so each page plays its entrance animation. */
export default function AdminTemplate({ children }: { children: React.ReactNode }) {
  return <div className="admin-enter">{children}</div>;
}
