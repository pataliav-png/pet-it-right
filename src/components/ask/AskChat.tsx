import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router';
import { MessageCircleQuestion, RotateCcw, Send, Siren, X } from 'lucide-react';
import { EMERGENCY_MESSAGE, looksLikeEmergency } from '../../../supabase/functions/pet-chat/emergency';
import { PET_PROFILES } from '../../data/pets';
import { askPetChat, ChatMessage, isChatEnabled, Situation } from '../../lib/petChat';
import { ROUTES } from '../../routes';
import { shortName } from '../../utils/pet';
import { Button, cx, useFocusTrap } from '../ui';

interface OpenOptions {
  petId?: string;
  question?: string;
}

const AskContext = createContext<(options?: OpenOptions) => void>(() => {});
export const useAskChat = () => useContext(AskContext);

const SITUATIONS: Array<{ id: Situation; label: string }> = [
  { id: 'owner', label: 'I have a pet' },
  { id: 'carer', label: 'I look after someone’s pet' },
  { id: 'thinking', label: 'I’m thinking of getting one' },
];

const SAMPLES: Record<Situation, string[]> = {
  owner: [
    'Can my Labrador eat mango?',
    'How often should I bathe my cat?',
    'Which vaccines does a puppy need?',
    'My rabbit is home alone all day. Is that okay?',
  ],
  carer: [
    'How often should I walk a friend’s dog?',
    'What should I ask before pet-sitting a cat?',
    'Which foods are unsafe for dogs?',
    'How do I calm a dog that misses its owner?',
  ],
  thinking: [
    'Which pet suits a small flat?',
    'What does a Beagle cost each month?',
    'Which pets are easiest for beginners?',
    'Is a cat okay if I work full time?',
  ],
};

const petSamples = (name: string): string[] => [
  `What does a ${name} eat?`,
  `How much daily care does a ${name} need?`,
  `What does a ${name} cost each month?`,
  `Is a ${name} good for a first-time owner?`,
];

type Entry = ChatMessage & { kind?: 'emergency' | 'error' };

const PAGES: string[] = [
  ROUTES.home,
  ROUTES.match,
  ROUTES.personality,
  ROUTES.pets,
  ROUTES.compare,
  ROUTES.gear,
  ROUTES.community,
  ROUTES.events,
];
const isOurPage = (path: string) => PAGES.includes(path) || PET_PROFILES.some((p) => ROUTES.pet(p.id) === path);

/** Shows **bold** and [label](/page). Links only work for pages that exist on this site. */
function inline(text: string, onNavigate: () => void): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/g).map((part, i) => {
    const link = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    if (link) {
      const path = link[2].replace(/^https?:\/\/(www\.)?petitright\.com/, '') || '/';
      return isOurPage(path) ? (
        <Link key={i} to={path} onClick={onNavigate}>
          {link[1]}
        </Link>
      ) : (
        link[1]
      );
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) return <strong key={i}>{part.slice(2, -2)}</strong>;
    return part;
  });
}

function MessageText({ text, onNavigate }: { text: string; onNavigate: () => void }) {
  const blocks: Array<{ list: boolean; lines: string[] }> = [];
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    const list = /^[-*•] /.test(line);
    const last = blocks[blocks.length - 1];
    if (list && last?.list) last.lines.push(line.slice(2));
    else blocks.push({ list, lines: [list ? line.slice(2) : line] });
  }
  return (
    <>
      {blocks.map((b, i) =>
        b.list ? (
          <ul key={i}>
            {b.lines.map((l, j) => (
              <li key={j}>{inline(l, onNavigate)}</li>
            ))}
          </ul>
        ) : (
          <p key={i}>{inline(b.lines[0], onNavigate)}</p>
        )
      )}
    </>
  );
}

const isPhone = () => window.matchMedia('(max-width: 720px)').matches;

export function AskChatProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [petId, setPetId] = useState<string>();
  const [situation, setSituation] = useState<Situation>();
  const [waiting, setWaiting] = useState<string>();
  const [entries, setEntries] = useState<Entry[]>([]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  /** Changes on "start again", so a late reply from the old chat is dropped. */
  const chatId = useRef(0);
  const panelRef = useRef<HTMLDivElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const fabRef = useRef<HTMLButtonElement>(null);
  const [fullScreen, setFullScreen] = useState(false);

  const pet = useMemo(() => PET_PROFILES.find((p) => p.id === petId), [petId]);

  const reset = useCallback(() => {
    chatId.current++;
    setSituation(undefined);
    setWaiting(undefined);
    setEntries([]);
    setBusy(false);
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    window.setTimeout(() => fabRef.current?.focus(), 0);
  }, []);

  const send = async (text: string, who: Situation, about = petId) => {
    const question = text.trim();
    if (!question || busy) return;
    const id = chatId.current;
    const next: Entry[] = [...entries, { role: 'user', content: question }];
    if (looksLikeEmergency(question)) next.push({ role: 'assistant', content: EMERGENCY_MESSAGE, kind: 'emergency' });
    setEntries(next);
    setDraft('');
    setBusy(true);
    try {
      const messages = next.filter((e) => !e.kind).map(({ role, content }) => ({ role, content }));
      const reply = await askPetChat({ messages, petId: about, situation: who });
      if (chatId.current !== id) return;
      // The emergency card is already on screen, so don't repeat the same words.
      if (reply !== EMERGENCY_MESSAGE) setEntries((e) => [...e, { role: 'assistant', content: reply }]);
    } catch (error) {
      if (chatId.current !== id) return;
      setEntries((e) => [...e, { role: 'assistant', kind: 'error', content: (error as Error).message }]);
    } finally {
      if (chatId.current === id) setBusy(false);
    }
  };

  const openChat = useCallback(
    (options: OpenOptions = {}) => {
      if (options.petId && options.petId !== petId) {
        reset();
        setPetId(options.petId);
      }
      if (options.question) {
        reset();
        setPetId(options.petId);
        setWaiting(options.question);
      }
      setFullScreen(isPhone());
      setOpen(true);
    },
    [petId, reset]
  );

  const chooseSituation = (id: Situation) => {
    setSituation(id);
    if (waiting) {
      setWaiting(undefined);
      void send(waiting, id);
    }
  };

  // Phones: full-screen dialog with focus kept inside. Desktop: a panel beside the page.
  useFocusTrap(open && fullScreen, panelRef, close);
  useEffect(() => {
    if (!open) return;
    if (!fullScreen) panelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, fullScreen, close]);

  useEffect(() => {
    const log = logRef.current;
    if (log && entries.length > 0) log.scrollTop = log.scrollHeight;
  }, [entries, busy, open]);

  if (!isChatEnabled) return <>{children}</>;

  const samples = situation ? (pet ? petSamples(shortName(pet)) : SAMPLES[situation]) : [];
  const onNavigate = () => fullScreen && setOpen(false);

  return (
    <AskContext.Provider value={openChat}>
      {children}

      {!open && (
        <button ref={fabRef} type="button" className="ask-fab" onClick={() => openChat()}>
          <MessageCircleQuestion size={24} aria-hidden />
          <span className="ask-fab__label">Ask about your pet</span>
        </button>
      )}

      {open && (
        <div
          ref={panelRef}
          className="ask-panel"
          role="dialog"
          aria-modal={fullScreen || undefined}
          aria-labelledby="ask-title"
          tabIndex={-1}
        >
          <header className="ask-panel__head">
            <div>
              <h2 id="ask-title" className="ask-panel__title">
                Ask Pet It Right
              </h2>
              <p className="ask-panel__note">I’m an AI assistant, not a vet.</p>
            </div>
            {(entries.length > 0 || situation) && (
              <button type="button" className="ask-icon-btn" onClick={reset} aria-label="Start a new chat">
                <RotateCcw size={18} aria-hidden />
              </button>
            )}
            <button type="button" className="ask-icon-btn" onClick={close} aria-label="Close chat" data-modal-close="true">
              <X size={20} aria-hidden />
            </button>
          </header>

          {pet && (
            <div className="ask-pet">
              <img src={pet.imageUrl} alt="" />
              <span>
                Asking about <strong>{shortName(pet)}</strong>
              </span>
              <button type="button" onClick={() => setPetId(undefined)}>
                Ask about another pet
              </button>
            </div>
          )}

          <div ref={logRef} className="ask-log" role="log" aria-live="polite">
            <div className="ask-msg ask-msg--bot">
              <p>Hi! First, which one is you?</p>
            </div>
            <div className="ask-choices">
              {SITUATIONS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className={cx('ask-choice', situation === s.id && 'is-on')}
                  aria-pressed={situation === s.id}
                  disabled={entries.length > 0}
                  onClick={() => chooseSituation(s.id)}
                >
                  {s.label}
                </button>
              ))}
            </div>
            {waiting && <p className="ask-hint">Then I’ll answer: “{waiting}”</p>}

            {situation && entries.length === 0 && (
              <>
                <div className="ask-msg ask-msg--bot">
                  <p>Great. Tap a question or type your own.</p>
                </div>
                <div className="ask-samples">
                  {samples.map((q) => (
                    <button key={q} type="button" className="ask-sample" onClick={() => void send(q, situation)}>
                      {q}
                    </button>
                  ))}
                </div>
              </>
            )}

            {entries.map((e, i) => (
              <div
                key={i}
                className={cx(
                  'ask-msg',
                  e.role === 'user' ? 'ask-msg--me' : 'ask-msg--bot',
                  e.kind === 'emergency' && 'ask-msg--emergency',
                  e.kind === 'error' && 'ask-msg--error'
                )}
              >
                {e.kind === 'emergency' && <Siren size={20} aria-hidden />}
                <div>{e.role === 'user' ? <p>{e.content}</p> : <MessageText text={e.content} onNavigate={onNavigate} />}</div>
              </div>
            ))}
            {busy && (
              <div className="ask-msg ask-msg--bot ask-typing" role="status">
                <span className="sr-only">Writing an answer…</span>
                <i aria-hidden />
                <i aria-hidden />
                <i aria-hidden />
              </div>
            )}
          </div>

          <form
            className="ask-form"
            onSubmit={(e) => {
              e.preventDefault();
              if (situation) void send(draft, situation);
            }}
          >
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              maxLength={600}
              disabled={!situation}
              placeholder={situation ? 'Type your question…' : 'Pick an option above first'}
              aria-label="Your question"
              autoComplete="off"
            />
            <Button type="submit" iconOnly aria-label="Send" disabled={!situation || busy || !draft.trim()}>
              <Send size={18} aria-hidden />
            </Button>
          </form>
          <p className="ask-privacy">
            Please don’t share personal details. Questions go to an AI service to be answered; Pet It Right doesn’t save
            your chat.
          </p>
        </div>
      )}
    </AskContext.Provider>
  );
}
