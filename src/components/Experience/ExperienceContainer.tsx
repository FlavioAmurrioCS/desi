import { Link } from "react-router-dom";
import constants from "../constants";
import LongText from "../LongText";
import PageInfo from "../PageInfo";
import PageTitle from "../PageTitle";
import Projects from "./Projects";
import FundedWork from "./FundedWork";

export default function Experience() {
  return (
    <>
      <PageInfo
        title="Our Experience"
        description="See the office buildings in Washington, DC where DESI provides electrical services, on Connecticut Avenue, K Street, Rhode Island Avenue and more."
      />
      <PageTitle>
        <h1>Past Work Projects</h1>
      </PageTitle>
      <div className="page">
        <section>
          <LongText>{constants.OUR_PARTNERS}</LongText>
          <p className="long-text__more">
            Learn more about{" "}
            <Link className="text-link" to="/services">
              Our Services
            </Link>
          </p>
        </section>
        <Projects />
        <FundedWork />
      </div>
    </>
  );
}
