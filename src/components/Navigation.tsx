import { useState } from "react";
import { Collapse, Navbar, NavbarToggler, NavbarBrand, Nav, NavItem } from "reactstrap";
import { Link, useLocation } from "react-router-dom";
import ContactUsModal from "./ContactUsModal";
import constants from "./constants";

export default function Navigation() {
  const { pathname: otherUrl, key: visit } = useLocation();

  const [isOpen, setIsOpen] = useState(false);
  const toggle = () => setIsOpen(!isOpen);

  // Choosing a page closes the menu.
  const [lastVisit, setLastVisit] = useState(visit);
  if (visit !== lastVisit) {
    setLastVisit(visit);
    setIsOpen(false);
  }

  const home = "/";

  return (
    <nav className={home === otherUrl ? "nav-alt" : ""}>
      <Navbar tag="div" color="faded" expand="lg">
        <NavbarToggler onClick={toggle} className="mr-2 navbar-dark" />

        <Collapse isOpen={isOpen} navbar>
          <Nav tag="div" navbar className={home === otherUrl ? "nav-default" : ""}>
            {/* ONLY APPEARS ON HOMEPAGE */}
            <div className={home === otherUrl ? "d-none" : "align-left"}>
              <NavbarBrand
                className={home === otherUrl ? "" : "d-none d-lg-flex div-brand-alt"}
                href={import.meta.env.BASE_URL}
              >
                <img
                  className="logo-img"
                  src={constants.COMPANY_LOGO}
                  alt={constants.COMPANY_TITLE}
                />
                {/* The menu needs this room below 1200 px. The logo already says it. */}
                <p className="d-none d-xl-block" aria-hidden="true">
                  {constants.COMPANY_TITLE}
                </p>
              </NavbarBrand>
            </div>

            {/* CENTERS ON HOMEPAGE, RIGHT ALIGNS ON OTHERS */}
            <div className={home === otherUrl ? "centered-nav" : "align-right"}>
              <NavItem tag="div">
                <Link to="/about">Who We Are</Link>
              </NavItem>
              <NavItem tag="div">
                <Link to="/services">What We Do</Link>
              </NavItem>
              <NavbarBrand
                className={home === otherUrl ? "div__brand d-none d-lg-block" : "d-none"}
                href={import.meta.env.BASE_URL}
              >
                <img
                  className="logo-img"
                  src={constants.COMPANY_LOGO}
                  alt={constants.COMPANY_TITLE}
                />
              </NavbarBrand>
              <NavItem tag="div">
                <Link to="/experience">Our Experience</Link>
              </NavItem>
              <div className={home === otherUrl ? "btn__contact-home" : "btn__contact"}>
                <ContactUsModal />
              </div>
            </div>
          </Nav>
        </Collapse>
      </Navbar>
    </nav>
  );
}
