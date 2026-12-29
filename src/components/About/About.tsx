import PageInfo from "../PageInfo";
import StatementPurpose from "./StatementPurpose";

export default function About() {
  return (
    <section className="about-container ">
      <PageInfo
        title="Who We Are"
        description="DESI is a team of licensed electricians in Washington, DC. We do installations, upgrades, repairs and maintenance for homes and businesses."
      />
      <StatementPurpose />
    </section>
  );
}
