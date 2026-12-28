import constants from "../constants";

import lamp from "../../img/hanging-lamp.png";

export default function StatementPurpose() {
  return (
    <div className="statement-container">
      <div className="header">
        <img className="lamp d-none d-lg-block" src={lamp} alt="hanging lamp" />
        <h1>
          We Are
          <br />
          Diversified Electric
        </h1>
      </div>
      <div className="body">
        <p className="line-break">{constants.STATMENT_PURPOSE}</p>
      </div>
    </div>
  );
}
