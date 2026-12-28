import projects from "./ProjectData";
import ProjectTile from "./ProjectTile";
import constants from "../constants";

export default function Projects() {
  return (
    <div className="project-container">
      <h3>Completed Projects</h3>
      <p className="subtitle">{constants.PASTWORK_INTRO}</p>
      <div className="project-gallery">
        {projects.map((project, i) => (
          <ProjectTile
            key={i}
            className="project-btn"
            image={project.images[0]}
            label={project.locationTitle}
            showLabel
          />
        ))}
      </div>
    </div>
  );
}
