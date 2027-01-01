import { serviceData } from "./ServiceData";
import ContactUsModal from "../ContactUsModal";
import workTogether from "../../img/handshake.webp";

export default function AdditionalServices() {
  return (
    <section className="services-list">
      <div>
        <h2>A Comprehensive View of Our Services</h2>
        <p className="services-list__subtitle">Commercial Business Focus</p>
        <div className="services-list__columns">
          {serviceData.map(({ categoryTitle, services }) => (
            <div key={categoryTitle}>
              <h3>{categoryTitle}</h3>
              <ul>
                {services.map((name) => (
                  <li key={name}>{name}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <ContactUsModal />
      </div>
      <div className="services-list__photo d-none d-lg-block">
        <img loading="lazy" src={workTogether} alt="Two men shaking hands" />
      </div>
    </section>
  );
}
