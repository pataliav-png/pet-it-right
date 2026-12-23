import { Check } from 'lucide-react';
import { PET_PROFILES } from '../data/pets';
import { QuizAnswers } from '../types';
import { shortName } from '../utils/pet';
import { cx, Reveal } from './ui';

const SAMPLE_MATCHES = [
  { id: 'indie-cat', score: 94, tone: 'good' },
  { id: 'beagle', score: 71, tone: 'mid' },
  { id: 'holland-lop', score: 38, tone: 'low' },
] as const;

type OptionKey = 'homeType' | 'floorLevel' | 'workStatus';

const OPTION_GROUPS: Array<{ key: OptionKey; label: string; options: Array<{ value: string; label: string }> }> = [
  {
    key: 'homeType',
    label: 'Home',
    options: [
      { value: 'apartment', label: 'Apartment' },
      { value: 'bungalow', label: 'House' },
      { value: 'studio', label: 'Studio' },
    ],
  },
  {
    key: 'floorLevel',
    label: 'Floor',
    options: [
      { value: 'ground', label: 'Ground' },
      { value: '1-3', label: '1st–3rd' },
      { value: '4-10', label: '4th–10th' },
      { value: '11+', label: '11th+' },
    ],
  },
  {
    key: 'workStatus',
    label: 'Weekdays',
    options: [
      { value: 'wfh', label: 'Work from home' },
      { value: 'hybrid', label: 'Hybrid' },
      { value: 'full_time_out', label: 'Out all day' },
    ],
  },
];

interface HowItWorksProps {
  answers: QuizAnswers;
  onChangeAnswers: (next: QuizAnswers) => void;
}

/** "Three steps" explainer under the quiz. The options in step 1 fill in the same quiz answers above. */
export function HowItWorks({ answers, onChangeAnswers }: HowItWorksProps) {
  const samples = SAMPLE_MATCHES.flatMap((s) => {
    const pet = PET_PROFILES.find((p) => p.id === s.id);
    return pet ? [{ ...s, pet }] : [];
  });

  return (
    <section className="h-section how-section" aria-labelledby="how-title">
      <Reveal className="h-head">
        <span className="h-eyebrow">How it works</span>
        <h2 id="how-title" className="h-title">
          Three steps to a pet
          <br />
          that fits your <em>life</em>
        </h2>
      </Reveal>

      <ol className="how2">
        <Reveal as="li" className="how2__card how2__card--lilac">
          <span className="how2__num">01</span>
          <h3 className="how2__title">Tell us about your life</h3>
          <p>Pick your options here and they’re filled in for you in the quiz.</p>
          <div className="mock mock--options">
            {OPTION_GROUPS.map((g) => (
              <div key={g.key} className="how-opts" role="group" aria-label={g.label}>
                <span className="how-opts__label">{g.label}</span>
                {g.options.map((o) => (
                  <button
                    key={o.value}
                    type="button"
                    className={cx('mock-chip', answers[g.key] === o.value && 'is-on')}
                    aria-pressed={answers[g.key] === o.value}
                    onClick={() => onChangeAnswers({ ...answers, [g.key]: o.value } as QuizAnswers)}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            ))}
          </div>
        </Reveal>

        <Reveal as="li" delay={100} className="how2__card how2__card--sky">
          <span className="how2__num">02</span>
          <h3 className="how2__title">See honest matches</h3>
          <p>Every pet gets a fit score, plus warnings when it would struggle.</p>
          <div className="mock mock--list" aria-hidden>
            {samples.map(({ pet, score, tone }) => (
              <div key={pet.id} className="mock-row">
                <img src={pet.imageUrl} alt="" />
                <span>{shortName(pet)}</span>
                <span className={`mock-score mock-score--${tone}`}>{score}%</span>
              </div>
            ))}
          </div>
        </Reveal>

        <Reveal as="li" delay={200} className="how2__card how2__card--mint">
          <span className="how2__num">03</span>
          <h3 className="how2__title">Prepare properly</h3>
          <p>Vaccines, year-one costs and a starter kit with clear store links.</p>
          <div className="mock mock--check" aria-hidden>
            {['Balcony safety net', 'Core vaccines booked', 'Emergency vet fund'].map((t) => (
              <div key={t} className="mock-check">
                <span className="mock-check__box">
                  <Check size={12} />
                </span>
                {t}
              </div>
            ))}
          </div>
        </Reveal>
      </ol>
    </section>
  );
}
