import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { isChatEnabled } from '../../lib/petChat';
import { Button, Reveal } from '../ui';
import { useAskChat } from './AskChat';

const QUESTIONS = [
  'Can my Labrador eat mango?',
  'Which pet suits a small flat?',
  'How often should a kitten see a vet?',
  'What does a Beagle cost each month?',
];

/** "Got a pet question?" box. The answer opens in the chat window. */
export function AskSection() {
  const ask = useAskChat();
  const [text, setText] = useState('');
  if (!isChatEnabled) return null;

  return (
    <section className="h-section" aria-labelledby="ask-section-title">
      <Reveal className="ask-section">
        <div>
          <h2 id="ask-section-title" className="h-title">
            Got a pet <em>question?</em>
          </h2>
          <p className="ask-section__lead">Get a short answer from our AI assistant. It isn’t a vet, and it’ll say when you need one.</p>
        </div>
        <div>
          <form
            className="ask-section__form"
            onSubmit={(e) => {
              e.preventDefault();
              if (!text.trim()) return;
              ask({ question: text.trim() });
              setText('');
            }}
          >
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={600}
              placeholder="Type your question…"
              aria-label="Your pet question"
              autoComplete="off"
            />
            <Button type="submit">
              Ask <ArrowRight size={16} aria-hidden />
            </Button>
          </form>
          <div className="ask-section__samples">
            {QUESTIONS.map((q) => (
              <button key={q} type="button" className="ask-sample" onClick={() => ask({ question: q })}>
                {q}
              </button>
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
