import PageInfo from "../PageInfo";
import MainServices from "./MainServices";
import AdditionalServices from "./AdditionalServices";

const Services = () => {
  return (
    <div className="services-container">
      <PageInfo
        title="What We Do"
        description="Electrical build outs, high voltage and low voltage work, from distribution panels and generators to fire alarms, fiber optics and security systems."
      />
      <MainServices />
      <AdditionalServices />
    </div>
  );
};

export default Services;
