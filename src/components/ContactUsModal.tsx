import { useState } from "react";
import { Button, Modal, ModalBody } from "reactstrap";
import { FaEnvelope, FaPhone } from "react-icons/fa";
import ContactForm from "./EmailForm/Form";
import constants from "./constants";
import { toE164 } from "./phone";

function ContactUsModal({ className = "contact-btn" }: { className?: string }) {
  const [modal, setModal] = useState(false);

  const toggle = () => setModal(!modal);

  return (
    <div>
      <Button className={className} onClick={toggle}>
        Contact Us
      </Button>
      <Modal className="project-modal" isOpen={modal} toggle={toggle} labelledBy="contact-title">
        <ModalBody>
          <div className="address-container">
            <span>
              <h2 id="contact-title">Get in Touch</h2>
              <a href={`tel:${toE164(constants.COMPANY_PHONE)}`}>
                {" "}
                <FaPhone /> {constants.COMPANY_PHONE}
              </a>
              <br />
              <a href={`mailto:${constants.COMPANY_EMAIL}?subject=ClientQuestion`}>
                <FaEnvelope /> {constants.COMPANY_EMAIL}
              </a>
            </span>
          </div>
          <div className="form">
            <ContactForm />
          </div>
        </ModalBody>
      </Modal>
    </div>
  );
}

export default ContactUsModal;
