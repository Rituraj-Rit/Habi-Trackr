/**
 * Skeleton loaders for modern loading states
 */
export function SkeletonCard() {
  return (
    <div
      style={{
        background: "var(--bg-surface)",
        border: "1px solid var(--border-subtle)",
        borderRadius: "var(--radius-lg)",
        padding: "20px",
        display: "flex",
        flexDirection: "column",
        gap: "12px",
      }}
    >
      <div
        style={{
          width: "40%",
          height: "14px",
          borderRadius: "4px",
          background: "var(--bg-surface-elevated)",
          animation: "pulse 1.5s ease-in-out infinite",
        }}
      />
      <div
        style={{
          width: "70%",
          height: "24px",
          borderRadius: "6px",
          background: "var(--bg-surface-elevated)",
          animation: "pulse 1.5s ease-in-out infinite",
        }}
      />
      <div
        style={{
          width: "100%",
          height: "12px",
          borderRadius: "4px",
          background: "var(--bg-surface-elevated)",
          animation: "pulse 1.5s ease-in-out infinite",
        }}
      />
    </div>
  );
}

export function SkeletonRow() {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "14px",
        padding: "12px 14px",
        borderRadius: "var(--radius-md)",
        background: "var(--bg-surface-elevated)",
        animation: "pulse 1.5s ease-in-out infinite",
        marginBottom: "8px",
      }}
    >
      <div style={{ width: "24px", height: "24px", borderRadius: "6px", background: "var(--border-default)" }} />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "6px" }}>
        <div style={{ width: "40%", height: "14px", borderRadius: "4px", background: "var(--border-default)" }} />
        <div style={{ width: "20%", height: "10px", borderRadius: "3px", background: "var(--border-default)" }} />
      </div>
    </div>
  );
}
