import LegalPage from '@/components/layout/LegalPage'

export const metadata = { title: 'Politika privatnosti | Emocionalna pismenost' }

export default function PrivacyPage() {
  return <LegalPage title="Politika privatnosti" sections={[
    ['Koje podatke čuvamo', 'Ime, email adresu, podatke o otključanim kursevima i modulima i napredak kroz lekcije. Lozinke čuva servis za prijavu u zaštićenom obliku i mi ih ne vidimo.'],
    ['Zašto ih koristimo', 'Da biste mogli da se prijavite, pristupite otključanom sadržaju i nastavite tamo gde ste stali.'],
    ['Spoljni servisi', 'Za naloge i bazu koristimo Supabase, za prijavu po izboru Google, a video lekcije se prikazuju preko YouTube-a. Ovi servisi obrađuju podatke po sopstvenim pravilima.'],
    ['Kolačići', 'Koristimo kolačiće neophodne za prijavu. YouTube plejer može da postavi i svoje kolačiće.'],
    ['Vaša prava', 'Možete da zatražite uvid, ispravku ili brisanje svojih podataka na kontakt@emocionalnapismenost.com.'],
  ]} />
}
