import PageInfo from "../PageInfo";
import PageTitle from "../PageTitle";
import MainServices from "./MainServices";
import AdditionalServices from "./AdditionalServices";

const Services = () => {
  return (
    <>
      <PageInfo
        title="What We Do"
        description="Electrical build outs, high voltage and low voltage work, from distribution panels and generators to fire alarms, fiber optics and security systems."
      />
      <PageTitle>
        <h1>What We Do</h1>
        <p>DMV's Most Reliable Electricians</p>
      </PageTitle>
      <div className="page">
        <MainServices />
        <AdditionalServices />
      </div>
    </>
  );
};

export default Services;
