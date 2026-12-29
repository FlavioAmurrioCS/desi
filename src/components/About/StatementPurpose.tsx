import ContactUsModal from "../ContactUsModal";
import constants from "../constants";
import LongText from "../LongText";
import lamp from "../../img/hanging-lamp.webp";

export default function StatementPurpose() {
  return (
    <>
      <div className="plan-title">
        <div className="plan-title__inner">
          <h1>
            We are <br />
            Diversified Electric
          </h1>
          {/* Lazy, so phones don't download a lamp that they don't show. */}
          <img
            loading="lazy"
            className="plan-title__lamp"
            src={lamp}
            width={900}
            height={980}
            alt=""
          />
        </div>
      </div>
      <div className="statement">
        <LongText>{constants.STATMENT_PURPOSE}</LongText>
        <ContactUsModal className="gold-btn" />
      </div>
    </>
  );
}
