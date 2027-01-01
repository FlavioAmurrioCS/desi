import floorPlan from "../../img/floor-plan.webp";

export default function MainServices() {
  return (
    <section className="services-intro">
      <div>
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
      <img src={floorPlan} width={1037} height={480} alt="A hand with a pen over a floor plan" />
    </section>
  );
}
