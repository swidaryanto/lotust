export default function MedusaeBackground({ isDark }: { isDark: boolean }) {
  return (
    <div
      className={`medusae-background${isDark ? ' medusae-background--dark' : ''}`}
      aria-hidden="true"
    />
  );
}
