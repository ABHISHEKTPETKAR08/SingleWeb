import SplitWords from './SplitWords';

export default function SectionHeading({ index, eyebrow, title, accent, lead, align = 'left', id }) {
  return (
    <header className={`section-heading align-${align}`}>
      <p className="eyebrow" data-reveal>
        <span className="eyebrow-index">{index}</span>
        <span className="eyebrow-line" aria-hidden="true" />
        {eyebrow}
      </p>
      <h2 className="section-title" data-split id={id}>
        <SplitWords text={title} />
        {accent && (
          <>
            <br />
            <SplitWords text={accent} className="text-gradient" />
          </>
        )}
      </h2>
      {lead && (
        <p className="section-lead" data-reveal data-reveal-delay="0.15">
          {lead}
        </p>
      )}
    </header>
  );
}
