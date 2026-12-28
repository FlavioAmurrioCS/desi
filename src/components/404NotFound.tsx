import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <section className="not-found">
      <h2>Page not found</h2>
      <p>
        This page does not exist. Go to the <Link to="/">home page</Link>.
      </p>
    </section>
  );
}
