import type { ReactNode } from 'react';

type Props = { number: string; archive: string; eyebrow: string; id: string; children: ReactNode; description: string };

export function ChapterHeading({ number, archive, eyebrow, id, children, description }: Props) {
  return <>
    <div className="chapter-meta"><span>{number}</span><span>{archive}</span></div>
    <div className="chapter-copy before-heading">
      <p className="eyebrow motion-reveal">{eyebrow}</p>
      <h2 className="display motion-reveal" id={id}>{children}</h2>
      <p className="chapter-description motion-reveal">{description}</p>
    </div>
  </>;
}
