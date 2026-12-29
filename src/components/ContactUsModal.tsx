import { useState } from "react";
import { Button, Modal, ModalBody } from "reactstrap";
import { FaEnvelope, FaPhone } from "react-icons/fa";
import ContactForm from "./EmailForm/Form";
import constants from "./constants";
import { toE164 } from "./phone";

function ContactUsModal({ className = "gold-btn" }: { className?: string }) {
  const [modal, setModal] = useState(false);

  const toggle = () => setModal(!modal);

  return (
    <div>
      <Button className={className} onClick={toggle}>
        Contact Us
      </Button>
      <Modal className="contact-dialog" isOpen={modal} toggle={toggle} labelledBy="contact-title">
        <ModalBody>
          <div className="contact-dialog__info">
            <h2 id="contact-title">Get in Touch</h2>
            <a href={`tel:${toE164(constants.COMPANY_PHONE)}`}>
              <FaPhone aria-hidden /> {constants.COMPANY_PHONE}
            </a>
            <a href={`mailto:${constants.COMPANY_EMAIL}?subject=ClientQuestion`}>
              <FaEnvelope aria-hidden /> {constants.COMPANY_EMAIL}
            </a>
          </div>
          <ContactForm />
        </ModalBody>
      </Modal>
    </div>
  );
}

export default ContactUsModal;
