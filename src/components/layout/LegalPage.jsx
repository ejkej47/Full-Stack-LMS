import PageShell, { cardClass } from './PageShell'

export default function LegalPage({ title, sections }) {
  return (
    <PageShell narrow title={title} description="Radna verzija za demo sajt. Pre objavljivanja je treba dopuniti podacima o firmi i pravno proveriti.">
      <div className={`${cardClass} space-y-8`}>
        {sections.map(([heading, text]) => (
          <section key={heading}>
            <h2 className="text-xl font-extrabold tracking-tight mb-2">{heading}</h2>
            <p className="font-medium opacity-80 leading-relaxed">{text}</p>
          </section>
        ))}
      </div>
    </PageShell>
  )
}
