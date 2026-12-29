import { Link } from "react-router-dom";
import PageInfo from "./PageInfo";

export default function NotFound() {
  return (
    <section className="not-found">
      <PageInfo title="Page Not Found" description="This page does not exist." />
      <h1>Page not found</h1>
      <p>
        This page does not exist. Go to the <Link to="/">home page</Link>.
      </p>
    </section>
  );
}
