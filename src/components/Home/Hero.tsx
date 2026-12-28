import { Reveal } from "react-awesome-reveal";
import receptionUp from "../../img/receptionUP.png";
import receptionDown from "../../img/receptionDown.png";

export default function Hero() {
  return (
    <div className="hero__container">
      <div className="container__inner">
        <Reveal from={{ opacity: 0, y: "-100%" }} duration={1000}>
          <img
            src={receptionUp}
            width={1144}
            height={573}
            className="hero__prop-img"
            alt="Line art reception table"
          />
        </Reveal>

        <Reveal from={{ opacity: 0 }} duration={1000}>
          <div className="title-card">
            <h1 className="title">
              <strong>Desi</strong> Electric
            </h1>
            <hr className="title-divider"></hr>
            <p className="subtitle">DMV's Finest Electricians</p>
          </div>
        </Reveal>
        <Reveal from={{ opacity: 0, y: "100%" }} duration={1000}>
          <img
            src={receptionDown}
            width={1443}
            height={722}
            className="hero__prop-img"
            alt="Line art reception table"
          />
        </Reveal>
      </div>
    </div>
  );
}
