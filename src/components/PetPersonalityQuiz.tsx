import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Download,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  ANIMAL_ARCHETYPES,
  AnimalArchetype,
  ARCHETYPE_TRAITS,
  computeTraits,
  evaluatePersonality,
  PersonalityAnswers,
  PERSONALITY_QUESTIONS,
  pickHint,
  pickNextQuestion,
  picksFor,
  QUIZ_LENGTH,
  seededRandom,
  TRAITS,
} from '../data/personalities';
import { renderStoryCard } from '../utils/storyCard';
import { AuthUser } from '../types';
import { Button, cx } from './ui';

interface PetPersonalityQuizProps {
  user: AuthUser | null;
  /** Kept for API compatibility; the quiz no longer needs an account. */
  onRequireAuth?: (mode: "login" | "signup", reason?: string) => void;
  onSavePersonalityResult: (archetypeId: string, percent: number) => void;
  onSelectPetDetails: (petId: string) => void;
  onGoToDeserveQuiz: () => void;
}


const NAME_KEY = 'petitright_quiz_name';

/** A fresh, seeded run: its own random source and its adaptively chosen first question. */
function newRun() {
  const rand = seededRandom(Math.floor(Math.random() * 2 ** 31));
  const first = pickNextQuestion({}, [], rand) ?? PERSONALITY_QUESTIONS[0];
  return { rand, order: [first.id] };
}

export const PetPersonalityQuiz: React.FC<PetPersonalityQuizProps> = ({
  user,
  onSavePersonalityResult,
  onSelectPetDetails,
  onGoToDeserveQuiz,
}) => {
  const [stepIdx, setStepIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [showResult, setShowResult] = useState(false);
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [revealing, setRevealing] = useState(false);

  // Questions are chosen one at a time from the pool, based on the answers so far.
  const [run, setRun] = useState(newRun);
  const order = run.order;
  const currentQuestion = PERSONALITY_QUESTIONS.find((q) => q.id === order[stepIdx]) ?? PERSONALITY_QUESTIONS[0];
  const totalQuestions = QUIZ_LENGTH;
  const maxPicks = picksFor(currentQuestion);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const advanceTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(advanceTimer.current), []);
  useEffect(() => {
    if (stepIdx > 0) titleRef.current?.focus({ preventScroll: true });
  }, [stepIdx]);
  const computed = evaluatePersonality(answers);

  // If user already completed and saved a result previously and hasn't started retaking yet
  const savedArchetype = user?.savedPersonalityId
    ? ANIMAL_ARCHETYPES.find((a) => a.id === user.savedPersonalityId)
    : undefined;

  const activeMatch =
    !showResult && savedArchetype && Object.keys(answers).length === 0
      ? savedArchetype
      : computed.match;
  const activePercent =
    !showResult && savedArchetype && Object.keys(answers).length === 0
      ? user?.savedPersonalityPercent || 88
      : computed.matchPercent;
  const showingSavedOrFreshResult =
    showResult || (Boolean(savedArchetype) && Object.keys(answers).length === 0);

  // No account needed: we only ask for a first name to print on the Story card.
  const [playerName, setPlayerName] = useState<string>(() => {
    if (user?.name.trim()) return user.name.trim();
    try {
      return localStorage.getItem(NAME_KEY) || '';
    } catch {
      return '';
    }
  });
  const [nameDraft, setNameDraft] = useState(playerName);
  const [editingName, setEditingName] = useState(false);
  useEffect(() => {
    if (user?.name.trim() && !playerName) setPlayerName(user.name.trim());
  }, [user, playerName]);
  const saveName = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = nameDraft.trim().replace(/\s+/g, ' ').slice(0, 24);
    if (!clean) return;
    setPlayerName(clean);
    setEditingName(false);
    try {
      localStorage.setItem(NAME_KEY, clean);
    } catch {
      /* storage unavailable */
    }
  };
  const needName = !playerName || editingName;

  const displayName = playerName || 'You';

  // Live "your vibe so far" hint after a few answers.
  const answeredCount = PERSONALITY_QUESTIONS.filter((q) => answers[q.id]?.length).length;
  const currentPicks = answers[currentQuestion.id] ?? [];
  const liveTraits = computeTraits(answers);
  const liveVibe = TRAITS.map((t) => ({ t, v: liveTraits[t.key] }))
    .filter(({ v }) => Math.abs(v) >= 0.8)
    .sort((a, b) => Math.abs(b.v) - Math.abs(a.v))
    .slice(0, 2)
    .map(({ t, v }) => (v > 0 ? t.high : t.low));
  const fileSlug = displayName.toLowerCase().replace(/[^a-z0-9]+/g, '-');

  const advance = (current: PersonalityAnswers) => {
    window.clearTimeout(advanceTimer.current);
    if (!current[currentQuestion.id]?.length) return;
    if (stepIdx < totalQuestions - 1) {
      if (stepIdx + 1 >= order.length) {
        // Pick the question that best sharpens the result from what we know so far.
        const next = pickNextQuestion(current, order, run.rand);
        if (next) setRun((r) => ({ ...r, order: [...r.order, next.id] }));
      }
      setStepIdx(stepIdx + 1);
    } else {
      const finalEval = evaluatePersonality(current);
      onSavePersonalityResult(finalEval.match.id, finalEval.matchPercent);
      // A short "reading your vibe" moment before the reveal.
      setRevealing(true);
      window.setTimeout(() => {
        setRevealing(false);
        setShowResult(true);
      }, 1400);
    }
  };

  /**
   * Toggle an answer. Each question sets how many answers it allows: on a pick-one question a tap
   * replaces the choice; on the others a further pick replaces the oldest one.
   */
  const handleToggleOption = (optionId: string) => {
    const picks = answers[currentQuestion.id] ?? [];
    const nextPicks =
      maxPicks === 1
        ? [optionId]
        : picks.includes(optionId)
          ? picks.filter((id) => id !== optionId)
          : [...picks, optionId].slice(-maxPicks);
    setAnswers({ ...answers, [currentQuestion.id]: nextPicks });
  };

  /** Pick-one questions move on by themselves after a tap (pointer only, so keyboard users stay in control). */
  const handleOptionClick = (e: React.MouseEvent, optionId: string) => {
    if (maxPicks !== 1 || e.detail === 0) return;
    const next = { ...answers, [currentQuestion.id]: [optionId] };
    window.clearTimeout(advanceTimer.current);
    advanceTimer.current = window.setTimeout(() => advance(next), 260);
  };

  const handleReset = () => {
    setRevealing(false);
    window.clearTimeout(advanceTimer.current);
    setAnswers({});
    setRun(newRun());
    setStepIdx(0);
    setShowResult(false);
    if (user?.savedPersonalityId) {
      // Clear active saved view locally for fresh run by setting a starter placeholder
      setAnswers({ _retaking: ['true'] });
    }
  };

  const handleCopyCaption = (archetype: AnimalArchetype) => {
    const caption = [
      `${displayName} is ${activePercent}% ${archetype.animalName} ("${archetype.archetypeTitle}") on Pet It Right!`,
      `${archetype.oneLiner}`,
      `Bestie: ${archetype.bestFriendMatch} | Chaotic Match: ${archetype.chaoticMatch}`,
      `Which animal are you?`,
    ].join('\n');
    navigator.clipboard?.writeText(caption);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const handleDownloadStoryCard = async (archetype: AnimalArchetype) => {
    setDownloading(true);
    try {
      const fresh = showResult && computed.match.id === archetype.id;
      const canvas = await renderStoryCard({
        archetype,
        name: displayName,
        percent: activePercent,
        traits: fresh ? computed.sharedTraits : [],
        runnersUp: fresh ? computed.top.slice(1) : [],
      });
      const a = document.createElement('a');
      a.href = canvas.toDataURL('image/png');
      a.download = `${fileSlug}-${archetype.id}-petitright-story.png`;
      a.click();
    } finally {
      setDownloading(false);
    }
  };

  return (
    <section className="section-block fade-in" id="pet-personality">
      <div className="minimal-hero" style={{ paddingTop: 20, paddingBottom: 22 }}>
        <span className="minimal-eyebrow">{totalQuestions} questions that adapt to you · {ANIMAL_ARCHETYPES.length} animal personalities</span>
        <h2 className="minimal-title" style={{ fontSize: 'clamp(1.8rem, 3.8vw, 2.6rem)' }}>
          Which <em>animal</em> matches your real behavior?
        </h2>
        <p className="minimal-sub" style={{ margin: '0 auto' }}>
          {totalQuestions} quick questions, about a minute. Each one is picked from your earlier answers, so no two
          runs are the same. Find the animal that matches how you really live and get a shareable Story card.
        </p>
      </div>

      {/* Name step: the only thing we ask before the quiz */}
      {needName && !showingSavedOrFreshResult ? (
        <form className="pq-name wizard-card fade-in" onSubmit={saveName}>
          <div className="pq-name__stack" aria-hidden>
            {ANIMAL_ARCHETYPES.slice(0, 5).map((a) => (
              <img key={a.id} src={a.imageUrl} alt="" />
            ))}
          </div>
          <h3 className="pq-name__title">First, what should we call you?</h3>
          <p className="pq-name__sub">Your name goes on your celebratory Story card. No sign-up needed.</p>
          <label className="sr-only" htmlFor="pq-name-input">
            Your name
          </label>
          <div className="pq-name__row">
            <input
              id="pq-name-input"
              className="pq-name__input"
              type="text"
              autoComplete="given-name"
              placeholder="Your name"
              maxLength={24}
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
              autoFocus
            />
            <button type="submit" className="btn-primary" disabled={!nameDraft.trim()}>
              Start <ArrowRight size={16} aria-hidden />
            </button>
          </div>
        </form>
      ) : revealing ? (
        <div className="pq-reveal fade-in" role="status" aria-live="polite">
          <div className="pq-reveal__stack" aria-hidden>
            {computed.top.map((t, i) => (
              <img key={t.archetype.id} src={t.archetype.imageUrl} alt="" style={{ animationDelay: `${i * 160}ms` }} />
            ))}
          </div>
          <strong className="pq-reveal__title">Reading your vibe…</strong>
          <span className="pq-reveal__sub">Comparing you with {ANIMAL_ARCHETYPES.length} animal personalities</span>
        </div>
      ) : !showingSavedOrFreshResult ? (
        <div className="quiz">
          <div className="quiz__top">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                window.clearTimeout(advanceTimer.current);
                setStepIdx(Math.max(0, stepIdx - 1));
              }}
              disabled={stepIdx === 0}
              aria-label="Previous question"
            >
              <ArrowLeft size={16} aria-hidden /> Back
            </Button>
            <span className="quiz__count" aria-live="polite">
              Question {stepIdx + 1} of {totalQuestions}
            </span>
          </div>

          <div
            className="quiz__progress"
            role="progressbar"
            aria-label="Quiz progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(((stepIdx + 1) / totalQuestions) * 100)}
          >
            <div className="quiz__progress-fill" style={{ width: `${Math.round(((stepIdx + 1) / totalQuestions) * 100)}%` }} />
          </div>

          <form
            key={currentQuestion.id}
            className="quiz__card fade-in"
            onSubmit={(e) => {
              e.preventDefault();
              advance(answers);
            }}
          >
            <fieldset className="quiz__fieldset">
              <legend className="sr-only">{currentQuestion.prompt}</legend>
              <h2 ref={titleRef} tabIndex={-1} className="quiz__title">
                {currentQuestion.prompt}
              </h2>
              <p className="quiz__helper">
                {answeredCount >= 3 && liveVibe.length > 0 ? (
                  <span className="pq-vibe">
                    <Sparkles size={13} aria-hidden /> Your animal is taking shape: <strong>{liveVibe.join(' · ')}</strong>
                  </span>
                ) : (
                  'Go with your gut. There are no wrong answers.'
                )}
              </p>
              <p className="quiz__picks" aria-live="polite">
                {pickHint(currentQuestion)}
                {maxPicks > 1 && (
                  <span className="quiz__picks-count">
                    {currentPicks.length}/{maxPicks} picked
                  </span>
                )}
              </p>

              <div className={cx('choice-grid', currentQuestion.scale && 'choice-grid--scale')}>
                {currentQuestion.options.map((opt) => {
                  const Icon = opt.icon;
                  const checked = currentPicks.includes(opt.id);
                  return (
                    <label key={opt.id} className={cx('choice-card', checked && 'is-checked')}>
                      <input
                        type={maxPicks === 1 ? 'radio' : 'checkbox'}
                        name={currentQuestion.id}
                        value={opt.id}
                        checked={checked}
                        className="sr-only"
                        onChange={() => handleToggleOption(opt.id)}
                        onClick={(e) => handleOptionClick(e, opt.id)}
                      />
                      <span className="choice-card__icon" aria-hidden>
                        <Icon size={22} />
                      </span>
                      <span className="choice-card__text">
                        <span className="choice-card__label">{opt.label}</span>
                      </span>
                      <span className="choice-card__check" aria-hidden>
                        <Check size={14} />
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <div className="quiz__footer">
              <span className="quiz__note">
                Hi {displayName} ·{' '}
                <button type="button" className="pq-name__change" onClick={() => { setNameDraft(playerName); setEditingName(true); }}>
                  change name
                </button>
              </span>
              <Button type="submit" size="lg" disabled={!currentPicks.length}>
                {stepIdx === totalQuestions - 1 ? 'See my animal' : 'Continue'} <ArrowRight size={16} aria-hidden />
              </Button>
            </div>
          </form>
        </div>
      ) : (
        <div className="fade-in" style={{ maxWidth: 700, margin: '0 auto' }}>
          {/* Shareable Visual Archetype Card */}
          <div
            className="clean-card"
            style={{
              padding: 28,
              background: 'linear-gradient(140deg, var(--color-surface) 0%, var(--brand-50) 100%)',
              borderColor: 'var(--brand-200)',
              borderWidth: 2,
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 10,
                flexWrap: 'wrap',
              }}
            >
              <span
                style={{
                  background: 'var(--brand-50)',
                  color: 'var(--brand-700)',
                  fontSize: '0.76rem',
                  fontWeight: 700,
                  padding: '5px 12px',
                  borderRadius: 999,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <Sparkles size={13} /> {displayName.toUpperCase()}&rsquo;S ANIMAL PERSONALITY
              </span>
              <span className="score-pill high">{activePercent}% Match</span>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'minmax(150px, 210px) 1fr',
                gap: 22,
                alignItems: 'center',
              }}
              className="personality-result-grid"
            >
              <img
                src={activeMatch.imageUrl}
                alt={activeMatch.animalName}
                style={{
                  width: '100%',
                  aspectRatio: '4 / 3',
                  objectFit: 'cover',
                  objectPosition: 'center 28%',
                  backgroundColor: 'var(--bg-muted)',
                  borderRadius: 16,
                  border: '1px solid var(--border-subtle)',
                }}
              />
              <div>
                <div style={{ fontSize: '0.84rem', color: 'var(--ink-muted)', fontWeight: 700 }}>
                  {displayName}, you are a...
                </div>
                <h3 className="font-display" style={{ fontSize: '2rem', lineHeight: 1.1, marginTop: 2 }}>
                  {activeMatch.animalName}
                </h3>
                <div
                  className="font-display"
                  style={{
                    fontSize: '1.08rem',
                    fontStyle: 'italic',
                    color: 'var(--brand-700)',
                    marginTop: 4,
                    marginBottom: 10,
                  }}
                >
                  &ldquo;{activeMatch.archetypeTitle}&rdquo;
                </div>
                <p style={{ fontSize: '0.94rem', color: 'var(--ink-secondary)' }}>
                  {activeMatch.oneLiner}
                </p>
              </div>
            </div>

            <div className="meters-row" style={{ marginBottom: 0 }}>
              <div className="meter-box" style={{ background: 'var(--bg-canvas)' }}>
                <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--ink-muted)' }}>
                  SOCIAL BATTERY
                </div>
                <div style={{ fontWeight: 700, marginTop: 4 }}>{activeMatch.socialBattery}</div>
              </div>
              <div className="meter-box" style={{ background: 'var(--bg-canvas)' }}>
                <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--ink-muted)' }}>
                  PEAK HOUR
                </div>
                <div style={{ fontWeight: 700, marginTop: 4 }}>{activeMatch.peakHour}</div>
              </div>
              <div className="meter-box" style={{ background: 'var(--bg-canvas)' }}>
                <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--ink-muted)' }}>
                  LOVE LANGUAGE
                </div>
                <div style={{ fontWeight: 700, marginTop: 4 }}>{activeMatch.loveLanguage}</div>
              </div>
            </div>

            {showResult && (
              <div className="pq-why">
                {computed.sharedTraits.length > 0 && (
                  <p className="pq-why__lead">
                    <strong>Why {activeMatch.animalName}?</strong> You are both{' '}
                    {computed.sharedTraits.map((t, i) => (
                      <React.Fragment key={t}>
                        {i > 0 && (i === computed.sharedTraits.length - 1 ? ' and ' : ', ')}
                        <span className="pq-why__tag">{t.toLowerCase()}</span>
                      </React.Fragment>
                    ))}
                    .
                  </p>
                )}
                <ul className="pq-traits" aria-label={`Your traits compared with ${activeMatch.animalName}`}>
                  {TRAITS.map((t) => {
                    const you = computed.userTraits[t.key];
                    const them = ARCHETYPE_TRAITS[activeMatch.id]?.[t.key] ?? 0;
                    const pos = (v: number) => `${((v + 2) / 4) * 100}%`;
                    return (
                      <li key={t.key} className="pq-trait">
                        <span className="pq-trait__low">{t.low}</span>
                        <span className="pq-trait__track">
                          <span className="pq-trait__dot pq-trait__dot--them" style={{ left: pos(them) }} title={activeMatch.animalName} />
                          <span className="pq-trait__dot pq-trait__dot--you" style={{ left: pos(you) }} title="You" />
                        </span>
                        <span className="pq-trait__high">{t.high}</span>
                      </li>
                    );
                  })}
                </ul>
                <div className="pq-legend" aria-hidden>
                  <span><i className="pq-trait__dot pq-trait__dot--you" /> You</span>
                  <span><i className="pq-trait__dot pq-trait__dot--them" /> {activeMatch.animalName}</span>
                </div>

                <div className="pq-top">
                  <span className="pq-top__label">Your top matches</span>
                  <div className="pq-top__list">
                    {computed.top.map((t, i) => (
                      <button
                        key={t.archetype.id}
                        type="button"
                        className={cx('pq-top__item', i === 0 && 'is-best')}
                        onClick={() => onSelectPetDetails(t.archetype.linkedPetId)}
                      >
                        <img src={t.archetype.imageUrl} alt="" />
                        <span className="pq-top__name">{t.archetype.animalName}</span>
                        <span className="pq-top__pct">{t.percent}%</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div
              style={{
                background: 'var(--bg-muted)',
                borderRadius: 12,
                padding: '12px 16px',
                display: 'flex',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 10,
                fontSize: '0.86rem',
              }}
            >
              <span>
                <strong>Bestie Match:</strong> {activeMatch.bestFriendMatch}
              </span>
              <span>
                <strong>Chaotic Match:</strong> {activeMatch.chaoticMatch}
              </span>
              <span>
                <strong>Runner-up:</strong> {computed.runnerUp.animalName}
              </span>
            </div>

            {/* Social Media Actions */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, paddingTop: 4 }}>
              <button
                type="button"
                className="btn-accent"
                onClick={() => handleDownloadStoryCard(activeMatch)}
                disabled={downloading}
              >
                <Download size={16} />{' '}
                {downloading ? 'Creating Story Card...' : 'Download Insta Story card'}
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={() => handleCopyCaption(activeMatch)}
              >
                {copied ? <Check size={16} /> : <Copy size={16} />}{' '}
                {copied ? 'Copied Caption!' : 'Copy Share Caption'}
              </button>
              <button type="button" className="btn-outline" onClick={handleReset}>
                <RotateCcw size={15} /> Retake
              </button>
            </div>
          </div>

          {/* Bridge back to ethical matching */}
          <div
            className="clean-card"
            style={{
              marginTop: 16,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 12,
              background: 'var(--bg-soft-green)',
            }}
          >
            <div>
              <strong style={{ color: 'var(--color-brand)' }}>
                Curious if your real home actually fits a {activeMatch.animalName}?
              </strong>
              <div style={{ fontSize: '0.85rem', color: 'var(--ink-secondary)' }}>
                Check its real monthly cost, floor rules, and worst-case scenarios.
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn-primary"
                style={{ padding: '8px 15px', fontSize: '0.84rem' }}
                onClick={() => onSelectPetDetails(activeMatch.linkedPetId)}
              >
                View {activeMatch.animalName} Care <ArrowRight size={14} />
              </button>
              <button
                type="button"
                className="btn-outline"
                style={{ padding: '8px 15px', fontSize: '0.84rem' }}
                onClick={onGoToDeserveQuiz}
              >
                Take Deserve Quiz
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
