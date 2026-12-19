import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { Currency, QuizAnswers } from '../../types';
import { Button, cx } from '../ui';
import { QUIZ_QUESTIONS } from './questions';

interface QuizFlowProps {
  answers: QuizAnswers;
  onChangeAnswers: (next: QuizAnswers) => void;
  currency: Currency;
  onFinish: () => void;
}

/**
 * One question per screen. Options are native radio inputs styled as cards, so
 * arrow keys work out of the box. A mouse/touch pick auto-advances; keyboard
 * users move on with Continue (or Enter).
 */
export function QuizFlow({ answers, onChangeAnswers, currency, onFinish }: QuizFlowProps) {
  const [index, setIndex] = useState(0);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const advanceTimer = useRef<number | undefined>(undefined);
  const total = QUIZ_QUESTIONS.length;
  const q = QUIZ_QUESTIONS[index];
  const isLast = index === total - 1;
  const options = q.options(currency);

  useEffect(() => () => window.clearTimeout(advanceTimer.current), []);

  // Move focus to the new question so screen readers announce it.
  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
  }, [index]);

  const goNext = () => {
    window.clearTimeout(advanceTimer.current);
    if (isLast) onFinish();
    else setIndex((i) => i + 1);
  };

  const goBack = () => {
    window.clearTimeout(advanceTimer.current);
    setIndex((i) => Math.max(0, i - 1));
  };

  const pick = (value: string, viaPointer: boolean) => {
    onChangeAnswers({ ...answers, [q.key]: value } as QuizAnswers);
    if (viaPointer && !q.toggles) {
      window.clearTimeout(advanceTimer.current);
      advanceTimer.current = window.setTimeout(goNext, 260);
    }
  };

  const progress = Math.round(((index + 1) / total) * 100);

  return (
    <div className="quiz">
      <div className="quiz__top">
        <Button variant="ghost" size="sm" onClick={goBack} disabled={index === 0} aria-label="Previous question">
          <ArrowLeft size={16} aria-hidden /> Back
        </Button>
        <span className="quiz__count" aria-live="polite">
          Question {index + 1} of {total}
        </span>
      </div>

      <div
        className="quiz__progress"
        role="progressbar"
        aria-label="Quiz progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
      >
        <div className="quiz__progress-fill" style={{ width: `${progress}%` }} />
      </div>

      <form
        key={q.key}
        className="quiz__card fade-in"
        onSubmit={(e) => {
          e.preventDefault();
          goNext();
        }}
      >
        <fieldset className="quiz__fieldset">
          <legend className="sr-only">{q.title}</legend>
          <h2 ref={titleRef} tabIndex={-1} className="quiz__title">
            {q.title}
          </h2>
          <p className="quiz__helper">{q.helper}</p>

          <div className={cx('choice-grid', options.length === 3 && 'choice-grid--3')}>
            {options.map((opt) => {
              const Icon = opt.icon;
              const checked = answers[q.key] === opt.value;
              return (
                <label key={opt.value} className={cx('choice-card', checked && 'is-checked')}>
                  <input
                    type="radio"
                    name={q.key}
                    value={opt.value}
                    checked={checked}
                    className="sr-only"
                    onChange={() => pick(opt.value, false)}
                    onClick={(e) => {
                      if (e.detail > 0) pick(opt.value, true);
                    }}
                  />
                  <span className="choice-card__icon" aria-hidden>
                    <Icon size={22} />
                  </span>
                  <span className="choice-card__text">
                    <span className="choice-card__label">{opt.label}</span>
                    {opt.hint && <span className="choice-card__hint">{opt.hint}</span>}
                  </span>
                  <span className="choice-card__check" aria-hidden>
                    <Check size={14} />
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        {q.toggles && (
          <fieldset className="quiz__toggles">
            <legend className="quiz__toggles-title">Safety at home</legend>
            {q.toggles.map((t) => (
              <label key={t.key} className={cx('toggle-row', answers[t.key] && 'is-on')}>
                <span>
                  <span className="toggle-row__label">{t.label}</span>
                  <span className="toggle-row__hint">{t.hint}</span>
                </span>
                <input
                  type="checkbox"
                  role="switch"
                  className="switch"
                  checked={answers[t.key]}
                  onChange={(e) => onChangeAnswers({ ...answers, [t.key]: e.target.checked })}
                />
              </label>
            ))}
          </fieldset>
        )}

        <div className="quiz__footer">
          <span className="quiz__note">Your answers stay on this device.</span>
          <Button type="submit" size="lg">
            {isLast ? 'See my matches' : 'Continue'} <ArrowRight size={16} aria-hidden />
          </Button>
        </div>
      </form>
    </div>
  );
}
