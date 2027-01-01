import ContactUsModal from "../ContactUsModal";
import PageInfo from "../PageInfo";
import PageTitle from "../PageTitle";

export default function Home() {
  return (
    <>
      <PageInfo
        title="Electricians in Washington, DC"
        description="Licensed electricians for commercial, industrial and residential work in the Washington, DC area. Call (571) 318-0076."
        companyFirst
      />
      <PageTitle large>
        <h1>DESI Electric</h1>
        <p>DMV's Finest Electricians</p>
        <ContactUsModal />
      </PageTitle>
    </>
  );
}
