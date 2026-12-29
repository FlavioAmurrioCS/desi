import PageInfo from "../PageInfo";
import Hero from "./Hero";

export default function Home() {
  return (
    <>
      <PageInfo
        title="Electricians in Washington, DC"
        description="Licensed electricians for commercial, industrial and residential work in the Washington, DC area. Call (571) 318-0076."
        companyFirst
      />
      <Hero />
    </>
  );
}
