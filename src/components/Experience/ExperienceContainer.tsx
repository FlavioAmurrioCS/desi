import PageInfo from "../PageInfo";
import Header from "./Header";
import Projects from "./Projects";
import FundedWork from "./FundedWork";

export default function Experience() {
  return (
    <div className="experience-container">
      <PageInfo
        title="Our Experience"
        description="See the office buildings in Washington, DC where DESI provides electrical services, on Connecticut Avenue, K Street, Rhode Island Avenue and more."
      />
      <Header />
      <Projects />
      <FundedWork />
    </div>
  );
}
