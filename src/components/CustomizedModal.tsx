import { useState } from "react";
import { Button } from "reactstrap";

type CustomizedModalProps = {
  background: string;
  amountFunded?: string;
  buttonImage?: string;
  images: string[];
  buttonTitle?: string;
  modelTitle: string;
  modelSubtitle: string;
  requestedBy?: string;
  location: string;
  details: string;
};
export default function CustomizedModal({
  background,
  buttonImage,
  buttonTitle,
}: CustomizedModalProps) {
  const [modal, setModal] = useState(false);

  const toggle = () => setModal(!modal);

  const buttonStlye = {
    backgroundImage: `url(${background})`,
  };
  const companyIcon = {
    backgroundImage: `url(${background})`,
  };

  return (
    <div>
      <Button
        className={buttonImage !== undefined ? "fundedWorkIcon" : "project-btn"}
        style={buttonImage !== undefined ? companyIcon : buttonStlye}
        onClick={toggle}
      >
        <div className="overlay">
          <p>{buttonTitle}</p>
        </div>
      </Button>
      {/* <Modal className="project-modal" isOpen={modal} toggle={toggle}>
        <ModalHeader toggle={toggle}>
          <h3>{modelTitle}</h3>
          <p>{modelSubtitle}</p>
        </ModalHeader>
        <ModalBody>
          <CarouselWThumbnail data={images} />

          <div className="content">
            <h4>Requested By</h4>
            <p>{requestedBy}</p>
            <h4>Location</h4>
            <p>{location}</p>
            {amountFunded !== undefined && (<div><h4>Amount Funded</h4><p>{amountFunded}</p></div>)}
            <h4>Project Details</h4>
            <p>{details}</p>
          </div>
        </ModalBody>
        <ModalFooter>
          <Button color="secondary" onClick={toggle}>
            Close
          </Button>
        </ModalFooter>
      </Modal> */}
    </div>
  );
}
