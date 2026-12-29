import ProjectTile from "./ProjectTile";
import fundedWork from "./FundedData";

export default function FundedWork() {
  return (
    <section>
      <h2>Funded Projects</h2>
      <div className="project-gallery">
        {fundedWork.map(({ projectTitle, images }) => (
          <ProjectTile key={projectTitle} image={images[0]} label={projectTitle} />
        ))}
      </div>
    </section>
  );
}
