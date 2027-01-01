import { useState } from "react";
import { Collapse, Navbar, NavbarToggler } from "reactstrap";
import { Link, NavLink, useLocation } from "react-router-dom";
import ContactUsModal from "./ContactUsModal";
import constants from "./constants";

const pages = [
  { to: "/about", name: "Who We Are" },
  { to: "/services", name: "What We Do" },
  { to: "/experience", name: "Our Experience" },
];

export default function Navigation() {
  const { key: visit } = useLocation();

  const [isOpen, setIsOpen] = useState(false);
  const toggle = () => setIsOpen(!isOpen);

  // Choosing a page closes the menu.
  const [lastVisit, setLastVisit] = useState(visit);
  if (visit !== lastVisit) {
    setLastVisit(visit);
    setIsOpen(false);
  }

  return (
    <nav className="site-header">
      <Navbar tag="div" expand="lg">
        <Link className="site-header__home" to="/">
          <img src={constants.COMPANY_LOGO} alt={constants.COMPANY_TITLE} />
          {/* Phones have no room for this. The logo already says it. */}
          <span className="d-none d-sm-block" aria-hidden="true">
            {constants.COMPANY_TITLE}
          </span>
        </Link>
        <div className="d-lg-none">
          <ContactUsModal />
        </div>
        <NavbarToggler onClick={toggle} aria-expanded={isOpen} className="navbar-dark" />
        <Collapse isOpen={isOpen} navbar>
          <ul className="site-header__links">
            {pages.map(({ to, name }) => (
              <li key={to}>
                <NavLink to={to}>
                  <span>{name}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </Collapse>
        <div className="d-none d-lg-block">
          <ContactUsModal />
        </div>
      </Navbar>
    </nav>
  );
}
