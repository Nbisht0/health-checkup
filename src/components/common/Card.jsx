export default function Card({
  children,
  className = '',
  padding = 'p-6',
  as: Component = 'div',
}) {
  return (
    <Component
      className={`bg-white border border-[#E5E2DC] rounded-2xl ${padding} ${className}`}
    >
      {children}
    </Component>
  );
}
