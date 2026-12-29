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
    <div className={`project-tile ${className}`}>
      <img loading="lazy" src={image} alt={showLabel ? "" : label} />
      {showLabel && (
        <div className="overlay">
          <p>{label}</p>
        </div>
      )}
    </div>
  );
}
