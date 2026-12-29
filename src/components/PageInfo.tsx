import constants from "./constants";

interface PageInfoProps {
  title: string;
  description: string;
  /** For the home page, where the company name comes first. */
  companyFirst?: boolean;
}

/**
 * What search results, shared links and browser tabs say about a page. Every
 * page needs one. React moves these tags into the head of the document.
 */
export default function PageInfo({ title, description, companyFirst = false }: PageInfoProps) {
  const parts = [title, constants.COMPANY_TITLE];
  const fullTitle = (companyFirst ? parts.reverse() : parts).join(" | ");
  return (
    <>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
    </>
  );
}
