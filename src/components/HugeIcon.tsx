type HugeIconProps = {
  name: string;
  className?: string;
  title?: string;
};

export function HugeIcon({ name, className = "", title }: HugeIconProps) {
  return (
    <i
      className={`hgi-stroke hgi-${name} inline-flex shrink-0 leading-none ${className}`}
      aria-hidden={title ? undefined : true}
      role={title ? "img" : undefined}
      title={title}
    />
  );
}
