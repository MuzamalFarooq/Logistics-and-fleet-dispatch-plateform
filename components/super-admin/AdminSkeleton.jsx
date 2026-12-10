export function AdminPageSkeleton({ label = "Loading platform administration" }) {
  return (
    <div className="admin-skeleton-wrap" role="status" aria-label={label}>
      <div className="admin-skeleton admin-skeleton--heading" />
      <div className="admin-skeleton-grid">
        <div className="admin-skeleton admin-skeleton--card" />
        <div className="admin-skeleton admin-skeleton--card" />
        <div className="admin-skeleton admin-skeleton--card" />
        <div className="admin-skeleton admin-skeleton--card" />
      </div>
      <div className="admin-skeleton admin-skeleton--table" />
    </div>
  );
}
