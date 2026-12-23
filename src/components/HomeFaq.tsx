import { ReactNode } from 'react';
import { Link } from 'react-router';
import { Plus } from 'lucide-react';
import { PET_PROFILES } from '../data/pets';
import { ROUTES } from '../routes';

const FAQS: Array<{ q: string; a: ReactNode }> = [
  {
    q: 'How does Pet It Right find my match?',
    a: (
      <>
        You answer nine quick questions about your home, time and budget. We compare your answers with{' '}
        {PET_PROFILES.length} pets and give each one a fit score. <Link to={ROUTES.match}>Find my match</Link>
      </>
    ),
  },
  {
    q: 'Is it free? Do I need an account?',
    a: 'It’s free. You can take the quiz, read every pet profile and do the Personality Check without an account. You only need a free account for Pet Gear, posting in the community and joining events.',
  },
  {
    q: 'Do you sell pets?',
    a: 'No. We help you choose the right pet and prepare for it. We don’t sell pets.',
  },
  {
    q: 'How accurate are the costs?',
    a: 'They’re estimates to help you plan. Real prices depend on your city, your vet and your pet’s health.',
  },
  {
    q: 'Can brands pay to rank higher?',
    a: 'No. Matches are based only on your answers. We may earn a small commission if you buy gear through our links, but it never changes the results.',
  },
  {
    q: 'Can this replace a vet?',
    a: 'No. Our guides are general information. For anything about your pet’s health, talk to a vet. In an emergency, call one right away.',
  },
];

export function HomeFaq() {
  return (
    <section className="h-section faq" aria-labelledby="faq-title">
      <h2 id="faq-title" className="h-title">
        <em>FAQs</em>
      </h2>
      <div>
        {FAQS.map(({ q, a }) => (
          <details key={q} className="faq__item" name="faq">
            <summary>
              {q}
              <Plus size={20} aria-hidden />
            </summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
