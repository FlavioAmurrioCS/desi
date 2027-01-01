import projects from "./ProjectData";
import ProjectTile from "./ProjectTile";
import constants from "../constants";

export default function Projects() {
  return (
    <section>
      <h2>Completed Projects</h2>
      <p className="projects__intro">{constants.PASTWORK_INTRO}</p>
      <div className="project-gallery">
        {projects.map(({ locationTitle, images }) => (
          <ProjectTile key={locationTitle} image={images[0]} label={locationTitle} showLabel />
        ))}
      </div>
    </section>
  );
}
