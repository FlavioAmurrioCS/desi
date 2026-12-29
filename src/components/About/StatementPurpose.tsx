import constants from "../constants";
import LongText from "../LongText";

import lamp from "../../img/hanging-lamp.webp";

export default function StatementPurpose() {
  return (
    <div className="statement-container">
      <div className="header">
        {/* Lazy, so phones don't download a lamp that they don't show. */}
        <img
          loading="lazy"
          className="lamp d-none d-lg-block"
          src={lamp}
          width={900}
          height={980}
          alt="hanging lamp"
        />
        <h1>
          We Are
          <br />
          Diversified Electric
        </h1>
      </div>
      <div className="body">
        <LongText>{constants.STATMENT_PURPOSE}</LongText>
      </div>
    </div>
  );
}
