import LegalPage from '@/components/layout/LegalPage'

export const metadata = { title: 'Uslovi korišćenja | Emocionalna pismenost' }

export default function TermsPage() {
  return <LegalPage title="Uslovi korišćenja" sections={[
    ['Namena sadržaja', 'Kursevi su edukativni. Ne predstavljaju dijagnozu, medicinski savet ni zamenu za psihoterapiju.'],
    ['Nalog', 'Nalog je lični. Čuvajte lozinku i ne delite pristup sa drugima.'],
    ['Pristup sadržaju', 'Otključan modul daje pristup lekcijama tog modula. Otključan kurs daje pristup svim njegovim modulima. Lekcije označene kao besplatne dostupne su svima.'],
    ['Plaćanje', 'Na demo verziji sajta kupovina je simulirana i ništa se ne naplaćuje.'],
    ['Autorska prava', 'Video lekcije, tekstove i vežbe nije dozvoljeno preuzimati, deliti ili prodavati bez dozvole.'],
    ['Kontakt', 'Za pitanja pišite na kontakt@emocionalnapismenost.com.'],
  ]} />
}
