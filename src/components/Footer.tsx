import { FaEnvelope, FaFax, FaPhone } from "react-icons/fa";
import { Link } from "react-router-dom";
import ContactUsModal from "./ContactUsModal";
import constants from "./constants";
import { toE164 } from "./phone";

// Set by the build. A year from the visitor's clock could differ from the one in
// the published HTML, and React would then draw the whole page again.
const year = import.meta.env.VITE_YEAR as string;

function Footer() {
  return (
    <footer className="footer">
      <div className="footer__main">
        <Link className="footer__home" to="/">
          <img
            loading="lazy"
            src={constants.COMPANY_SEAL}
            width={450}
            height={314}
            alt={constants.COMPANY_TITLE}
          />
        </Link>
        <p className="footer__name">{constants.COMPANY_TITLE}</p>
        <ul className="footer__links">
          <li>
            <Link to="/about">Who We Are</Link>
          </li>
          <li>
            <Link to="/services">What We Do</Link>
          </li>
          <li>
            <Link to="/experience">Our Experience</Link>
          </li>
          <li>
            <ContactUsModal className="footer__contact-btn" />
          </li>
        </ul>
        <address className="footer__contact">
          <p>
            1730 Rhode Island Ave NW - Suite 816 <br />
            Washington, DC, 20036
          </p>
          <a href={`tel:${toE164(constants.COMPANY_PHONE)}`}>
            <FaPhone aria-hidden />
            <span className="visually-hidden">Phone: </span>
            {constants.COMPANY_PHONE}
          </a>
          <a href={`fax:${toE164(constants.COMPANY_FAX)}`}>
            <FaFax aria-hidden />
            <span className="visually-hidden">Fax: </span>
            {constants.COMPANY_FAX}
          </a>
          <a href={`mailto:${constants.COMPANY_EMAIL}?subject=ClientQuestion`}>
            <FaEnvelope aria-hidden />
            {constants.COMPANY_EMAIL}
          </a>
        </address>
      </div>
      <p className="footer__copyright">
        © {year} {constants.COMPANY_TITLE}
      </p>
    </footer>
  );
}

export default Footer;
