import Link from 'next/link'
import PageShell, { buttonClass, cardClass } from '@/components/layout/PageShell'

export const metadata = { title: 'O nama | Emocionalna pismenost' }

const VALUES = [
  ['Jasna struktura', 'Kursevi su podeljeni na module i kratke lekcije, pa uvek znate šta je sledeći korak.'],
  ['Učenje kroz praksu', 'Uz video lekcije idu upitnici i vežbe koje naučeno prenose u svakodnevne situacije.'],
  ['Vaš tempo', 'Lekcijama se vraćate kad vam odgovara, a napredak se čuva na vašem nalogu.'],
]

export default function AboutPage() {
  return (
    <PageShell eyebrow="O nama" title="Emocije se uče, kao i svaka druga veština" description="Emocionalna pismenost je edukativna platforma za ljude koji žele bolje da razumeju svoje reakcije, jasnije komuniciraju i grade zdravije odnose.">
      <div className="grid gap-6 md:grid-cols-3">
        {VALUES.map(([title, text]) => (
          <section key={title} className={cardClass}>
            <h2 className="text-xl font-extrabold tracking-tight mb-3">{title}</h2>
            <p className="font-medium opacity-80 leading-relaxed">{text}</p>
          </section>
        ))}
      </div>
      <div className={`${cardClass} mt-6`}>
        <h2 className="text-2xl font-extrabold tracking-tight mb-3">Šta možete da očekujete</h2>
        <p className="font-medium opacity-80 leading-relaxed mb-6 max-w-3xl">
          Program obuhvata samopouzdanje i asertivnu komunikaciju, razumevanje emocija i upravljanje konfliktima. Sadržaj je edukativan i nije zamena za psihoterapiju ili lekarsku pomoć.
        </p>
        <Link href="/courses" className={buttonClass}>Pogledajte kurseve</Link>
      </div>
    </PageShell>
  )
}
