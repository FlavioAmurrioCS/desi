import { Link } from "react-router-dom";
import PageInfo from "./PageInfo";
import PageTitle from "./PageTitle";

export default function NotFound() {
  return (
    <>
      <PageInfo title="Page Not Found" description="This page does not exist." />
      <PageTitle>
        <h1>Page not found</h1>
      </PageTitle>
      <div className="page">
        <p>
          This page does not exist. Go to the{" "}
          <Link className="text-link" to="/">
            home page
          </Link>
          .
        </p>
      </div>
    </>
  );
}
