/** Several paragraphs, separated by empty lines. Uses columns on wide screens. */
export default function LongText({ children }: { children: string }) {
  return (
    <div className="long-text">
      {children.split(/\n\s*\n/).map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
    </div>
  );
}
