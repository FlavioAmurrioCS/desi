type ProjectTileProps = {
  className: "project-btn" | "fundedWorkIcon";
  image: string;
  label: string;
  showLabel?: boolean;
};

export default function ProjectTile({
  className,
  image,
  label,
  showLabel = false,
}: ProjectTileProps) {
  return (
    <div
      className={`project-tile ${className}`}
      style={{ backgroundImage: `url(${image})` }}
      role="img"
      aria-label={label}
    >
      <div className="overlay">{showLabel && <p>{label}</p>}</div>
    </div>
  );
}
