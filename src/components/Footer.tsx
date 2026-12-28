import { Link } from "react-router-dom";
import ContactUsModal from "./ContactUsModal";
import constants from "./constants";
import { toE164 } from "./phone";

const year = new Date().getFullYear();

function Footer() {
  return (
    <footer className="footer">
      <div className="footer__inner footer__navigation">
        <div className="footer__brand div__brand">
          <Link to="/">
            <img
              className="footer__brand__img"
              src={constants.COMPANY_SEAL}
              alt={constants.COMPANY_TITLE}
            />
          </Link>
          <p>{constants.COMPANY_TITLE}</p>
        </div>
        <div className="footer__links">
          <Link to="/about">Who We Are</Link> |<Link to="/services">What We Do</Link> |
          <Link to="/experience">Our Experience</Link> |
          <ContactUsModal className="footer__contact-btn" />
        </div>
        <div className="footer__contact">
          <p>
            1730 Rhode Island Ave NW - Suite 816 <br />
            Washington, DC, 20036
            <br />
            <a href={`tel:${toE164(constants.COMPANY_PHONE)}`}>
              {"📞"}
              {constants.COMPANY_PHONE}
            </a>{" "}
            <br />
            <a href={`fax:${toE164(constants.COMPANY_FAX)}`}>
              {"📠"}
              {constants.COMPANY_FAX}
            </a>{" "}
            <br />
            <a href={`mailto:${constants.COMPANY_EMAIL}?subject=ClientQuestion`}>
              {constants.COMPANY_EMAIL}
            </a>{" "}
            <br />
          </p>
        </div>
      </div>
      <div className="footer__inner footer__logistics">
        <div className="footer__copyright">
          <p>
            © {year} Copyright:
            <a href={constants.COMPANY_WEBSITE}> {constants.COMPANY_TITLE}</a> All Rights Reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
