import ContactUsModal from "../ContactUsModal";
import constants from "../constants";
import LongText from "../LongText";
import PageTitle from "../PageTitle";
import lampPhoto from "../../img/hanging-lamp.webp";

export default function StatementPurpose() {
  // Lazy, so phones don't download a lamp that they don't show.
  const lamp = (
    <img
      loading="lazy"
      className="page-title__lamp"
      src={lampPhoto}
      width={900}
      height={980}
      alt=""
    />
  );
  return (
    <>
      <PageTitle picture={lamp}>
        <h1>
          We are <br />
          Diversified Electric
        </h1>
      </PageTitle>
      <div className="page">
        <LongText>{constants.STATMENT_PURPOSE}</LongText>
        <ContactUsModal />
      </div>
    </>
  );
}
