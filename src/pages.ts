export interface PageInfo {
  title: string;
  description: string;
}

const COMPANY = "Diversified Electric Services Inc.";

/** What search results, shared links and browser tabs say about each page. */
const pages: Record<string, PageInfo> = {
  "/": {
    title: `${COMPANY} | Electricians in Washington, DC`,
    description:
      "Licensed electricians for commercial, industrial and residential work in the Washington, DC area. Call (571) 318-0076.",
  },
  "/about": {
    title: `Who We Are | ${COMPANY}`,
    description:
      "DESI is a team of licensed electricians in Washington, DC. We do installations, upgrades, repairs and maintenance for homes and businesses.",
  },
  "/services": {
    title: `What We Do | ${COMPANY}`,
    description:
      "Electrical build outs, high voltage and low voltage work, from distribution panels and generators to fire alarms, fiber optics and security systems.",
  },
  "/experience": {
    title: `Our Experience | ${COMPANY}`,
    description:
      "See the office buildings in Washington, DC where DESI provides electrical services, on Connecticut Avenue, K Street, Rhode Island Avenue and more.",
  },
};

export const NOT_FOUND: PageInfo = {
  title: `Page Not Found | ${COMPANY}`,
  description: "This page does not exist.",
};

/** Takes a path without the base, such as `/about`. GitHub Pages adds a slash to it. */
export function findPage(pathname: string): PageInfo | undefined {
  return pages[pathname.replace(/(?<=.)\/$/, "")];
}
