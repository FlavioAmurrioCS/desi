import type { ReactNode } from "react";

interface PageTitleProps {
  /** The h1, and what belongs to it. */
  children: ReactNode;
  /** In front of the drawing. */
  picture?: ReactNode;
  /** Fills the window, for the home page. */
  large?: boolean;
}

/** The top of every page: its title on a floor plan. */
export default function PageTitle({ children, picture, large = false }: PageTitleProps) {
  return (
    <div className={large ? "page-title page-title--large" : "page-title"}>
      <div className="page-title__inner">
        <div className="page-title__text">{children}</div>
        {picture}
      </div>
    </div>
  );
}
