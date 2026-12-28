import ProjectTile from "./ProjectTile";
import fundedWork from "./FundedData";

export default function FundedWork() {
  return (
    <div className="project-container">
      <h2>Funded Projects</h2>
      <div className="project-gallery fundedWork-gallery">
        {fundedWork.map((project, i) => (
          <ProjectTile
            key={i}
            className="fundedWorkIcon"
            image={project.images[0]}
            label={project.projectTitle}
          />
        ))}
      </div>
    </div>
  );
}
