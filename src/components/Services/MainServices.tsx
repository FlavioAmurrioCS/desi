import floorPlan from "../../img/floor-plan.webp";

export default function MainServices() {
  return (
    <section className="services-intro">
      <div className="services-intro__text">
        <h1>What We Do</h1>
        <p className="services-intro__tagline">DMV's Most Reliable Electricians</p>
        <p>
          As a commercially focused enterprise, DESI Electric specializes in the following three
          areas:
        </p>
        <ul>
          <li>Electrical Build Outs</li>
          <li>High Voltage Installs</li>
          <li>Heavy Panel Upgrades</li>
        </ul>
        <p>For a complete and comprehensive list of our abilities, see below:</p>
      </div>
      <img
        src={floorPlan}
        width={1037}
        height={480}
        className="services-intro__photo"
        alt="A hand with a pen over a floor plan"
      />
    </section>
  );
}
