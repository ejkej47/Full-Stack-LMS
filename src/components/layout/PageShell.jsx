// Zajednički okvir za jednostavne stranice, u stilu ostatka sajta.
export default function PageShell({ eyebrow, title, description, children, narrow = false }) {
  return (
    <div className={`${narrow ? 'max-w-4xl' : 'max-w-7xl'} mx-auto px-6 py-12 md:py-20`}>
      {eyebrow && <p className="text-sm font-bold tracking-widest uppercase text-[var(--primary)] mb-2">{eyebrow}</p>}
      <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight mb-4">{title}</h1>
      {description && <p className="text-lg font-medium opacity-80 max-w-3xl leading-relaxed">{description}</p>}
      <div className="mt-10">{children}</div>
    </div>
  )
}

export const cardClass = 'bg-white rounded-3xl p-6 md:p-8 border border-[var(--accent-soft)] shadow-sm'
export const buttonClass = 'inline-flex items-center justify-center bg-[var(--primary)] text-white px-6 py-3 text-sm font-bold rounded-full hover:bg-[var(--primary-hover)] transition-colors'
export const secondaryButtonClass = 'inline-flex items-center justify-center bg-white border border-[var(--accent-soft)] px-6 py-3 text-sm font-bold rounded-full hover:border-[var(--primary)] hover:text-[var(--primary)] transition-colors'
