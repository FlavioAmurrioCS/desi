import { Link } from "react-router-dom";
import constants from "../constants";
import LongText from "../LongText";

export default function Header() {
  return (
    <div className="header-container">
      <h1>Past Work Projects</h1>
      <div className="subtitle project-container">
        <LongText>{constants.OUR_PARTNERS}</LongText>
      </div>
      <div className="pretend-footer">
        <p>
          Learn more about <Link to="/services">Our Services</Link>{" "}
        </p>
      </div>
    </div>
  );
}
