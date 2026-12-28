import ProjectTile from "./ProjectTile";
import fundedWork from "./FundedData";

export default function FundedWork() {
  return (
    <div className="project-container">
      <h3>Funded Projects</h3>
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
