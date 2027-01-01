type ProjectTileProps = {
  image: string;
  label: string;
  showLabel?: boolean;
};

export default function ProjectTile({ image, label, showLabel = false }: ProjectTileProps) {
  return (
    <figure className="project-tile">
      <img loading="lazy" src={image} alt={showLabel ? "" : label} />
      {showLabel && <figcaption>{label}</figcaption>}
    </figure>
  );
}
