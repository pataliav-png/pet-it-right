import React, { useEffect, useMemo, useState } from 'react';
import {
  CalendarDays,
  CalendarPlus,
  Check,
  Clock,
  Footprints,
  GraduationCap,
  HeartHandshake,
  Home,
  LayoutGrid,
  MapPin,
  PawPrint,
  Plus,
  Search,
  Syringe,
  Users,
} from 'lucide-react';
import { POPULAR_CITIES } from '../data/community';
import { AuthUser, EventCategory, PetEvent } from '../types';
import { usePageTitle } from '../utils/usePageTitle';
import { formatCityName } from './AuthModal';
import { Avatar, Button, Chip, EmptyState, Field, Modal, Reveal } from './ui';

interface EventsHubProps {
  user: AuthUser | null;
  events: PetEvent[];
  onSaveEvents: (next: PetEvent[]) => void;
  onRequireAuth: (mode: 'login' | 'signup', reason?: string) => void;
}

const CATEGORY_META: Record<EventCategory, { tone: string; icon: React.ElementType }> = {
  'Meetup & Walks': { tone: 'teal', icon: Footprints },
  'Pet Training': { tone: 'brand', icon: GraduationCap },
  'Adoption & Foster': { tone: 'pink', icon: HeartHandshake },
  'Vet & Vaccines': { tone: 'sky', icon: Syringe },
  Daycare: { tone: 'yellow', icon: Home },
};

const categoryMeta = (c: EventCategory) => CATEGORY_META[c] ?? { tone: 'slate', icon: CalendarDays };

/** "Sun, Dec 21" → { dow: 'Sun', mon: 'Dec', day: '21' }. Falls back to the raw label. */
function parseDateLabel(label: string) {
  const m = label.match(/^\s*([A-Za-z]{3})[a-z]*,?\s+([A-Za-z]{3})[a-z]*\s+(\d{1,2})/);
  return m ? { dow: m[1], mon: m[2], day: m[3] } : null;
}

function DateTile({ label, large }: { label: string; large?: boolean }) {
  const d = parseDateLabel(label);
  return (
    <div className={`date-tile${large ? ' date-tile--lg' : ''}`} aria-hidden="true">
      {d ? (
        <>
          <span className="date-tile__mon">{d.mon}</span>
          <span className="date-tile__day">{d.day}</span>
          <span className="date-tile__dow">{d.dow}</span>
        </>
      ) : (
        <CalendarDays size={22} />
      )}
    </div>
  );
}

const EVENT_CATEGORIES: (EventCategory | 'All')[] = [
  'All',
  'Meetup & Walks',
  'Pet Training',
  'Adoption & Foster',
  'Vet & Vaccines',
  'Daycare',
];

export const EventsHub: React.FC<EventsHubProps> = ({
  user,
  events,
  onSaveEvents,
  onRequireAuth,
}) => {
  const [cityFilter, setCityFilter] = useState<string>(user?.city || 'All');
  const [catFilter, setCatFilter] = useState<EventCategory | 'All'>('All');
  const [search, setSearch] = useState('');
  const [showHostForm, setShowHostForm] = useState(false);

  usePageTitle('Events', 'Dog walks, force-free training clinics, vaccine camps and foster drives near you.');

  // Host event form state
  const [title, setTitle] = useState('');
  const [venue, setVenue] = useState('');
  const [dateLabel, setDateLabel] = useState('');
  const [timeLabel, setTimeLabel] = useState('');
  const [category, setCategory] = useState<EventCategory>('Meetup & Walks');
  const [petFocus, setPetFocus] = useState('Dogs (On-leash)');
  const [entryFee, setEntryFee] = useState('Free');
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (user?.city) {
      setCityFilter(user.city);
    } else {
      setCityFilter('All');
    }
  }, [user?.city]);

  const availableCities = useMemo(() => {
    const set = new Set<string>(POPULAR_CITIES);
    events.forEach((e) => set.add(e.city));
    if (user?.city) set.add(user.city);
    return Array.from(set);
  }, [events, user?.city]);

  const filteredEvents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return events.filter((ev) => {
      const matchCity =
        cityFilter === 'All' || ev.city.toLowerCase() === cityFilter.toLowerCase();
      const matchCat = catFilter === 'All' || ev.category === catFilter;
      const matchQuery =
        !q ||
        ev.title.toLowerCase().includes(q) ||
        ev.venue.toLowerCase().includes(q) ||
        ev.description.toLowerCase().includes(q) ||
        ev.city.toLowerCase().includes(q);
      return matchCity && matchCat && matchQuery;
    });
  }, [events, cityFilter, catFilter, search]);

  const featured = useMemo(
    () => (filteredEvents.length ? [...filteredEvents].sort((a, b) => b.attendeesCount - a.attendeesCount)[0] : null),
    [filteredEvents]
  );
  const totalGoing = useMemo(() => events.reduce((sum, e) => sum + e.attendeesCount, 0), [events]);
  const cityCount = useMemo(() => new Set(events.map((e) => e.city)).size, [events]);
  const myRsvps = events.filter((e) => e.rsvpedByMe).length;

  const handleToggleRsvp = (eventId: string) => {
    if (!user) {
      onRequireAuth('signup', 'Sign up or log in to RSVP to local pet events in your city.');
      return;
    }
    onSaveEvents(
      events.map((ev) => {
        if (ev.id !== eventId) return ev;
        const going = !ev.rsvpedByMe;
        return {
          ...ev,
          rsvpedByMe: going,
          attendeesCount: Math.max(0, ev.attendeesCount + (going ? 1 : -1)),
        };
      })
    );
  };

  const handleDownloadIcs = (ev: PetEvent) => {
    const tomorrow = new Date(Date.now() + 86400000 * 4);
    const pad = (n: number) => String(n).padStart(2, '0');
    const dateStr = `${tomorrow.getUTCFullYear()}${pad(tomorrow.getUTCMonth() + 1)}${pad(tomorrow.getUTCDate())}`;
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Pet It Right//Local Pet Events//EN',
      'BEGIN:VEVENT',
      `UID:${ev.id}@petitright.local`,
      `DTSTAMP:${dateStr}T080000Z`,
      `DTSTART;VALUE=DATE:${dateStr}`,
      `SUMMARY:${ev.title} (${ev.city})`,
      `LOCATION:${ev.venue}, ${ev.city}`,
      `DESCRIPTION:${ev.description} | Time: ${ev.timeLabel} | Entry: ${ev.entryFee}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${ev.id}.ics`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleOpenHost = () => {
    if (!user) {
      onRequireAuth('signup', 'Sign in with your name & city to host a local pet meetup or workshop.');
      return;
    }
    setShowHostForm(true);
  };

  const handleSubmitEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!title.trim() || !venue.trim() || !dateLabel.trim()) return;

    const city = user.city ? formatCityName(user.city) : 'Mumbai';
    const newEvt: PetEvent = {
      id: `evt-${Date.now()}`,
      title: title.trim(),
      city,
      venue: venue.trim(),
      dateLabel: dateLabel.trim(),
      timeLabel: timeLabel.trim() || '8:00 AM – 9:30 AM',
      category,
      petFocus: petFocus.trim() || 'All Pets',
      description: description.trim() || 'Local pet parent community meetup.',
      hostName: user.name,
      entryFee: entryFee.trim() || 'Free',
      attendeesCount: 1,
      rsvpedByMe: true,
    };

    onSaveEvents([newEvt, ...events]);
    setTitle('');
    setVenue('');
    setDateLabel('');
    setTimeLabel('');
    setDescription('');
    setShowHostForm(false);
    setCityFilter(city);
  };

  const heading = cityFilter !== 'All' ? `Pet events in ${cityFilter}` : 'Pet events near you';

  const rsvpButton = (ev: PetEvent, light?: boolean) => (
    <Button
      variant={ev.rsvpedByMe ? 'outline' : light ? 'accent' : 'primary'}
      size="sm"
      onClick={() => handleToggleRsvp(ev.id)}
      aria-pressed={ev.rsvpedByMe ? true : false}
      className={ev.rsvpedByMe ? 'evt-going' : undefined}
    >
      {ev.rsvpedByMe ? (
        <>
          <Check size={15} aria-hidden /> Going
        </>
      ) : (
        'RSVP'
      )}
    </Button>
  );

  return (
    <div className="events">
      {/* ---------- Hero ---------- */}
      <section className="evt-hero" aria-labelledby="events-title">
        <div className="evt-hero__copy">
          <span className="h-eyebrow h-eyebrow--light">Events</span>
          <h1 id="events-title" className="evt-hero__title">
            {heading}
          </h1>
          <p className="evt-hero__sub">
            Dog walks, force-free training clinics, vaccine camps, daycare open houses and foster drives, hosted
            by pet parents in your city.
          </p>
          <div className="evt-hero__actions">
            <Button size="lg" variant="accent" arrow onClick={handleOpenHost} className="evt-hero__host">
              Host an event
            </Button>
            {!user && (
              <Button
                size="lg"
                variant="ghost"
                className="evt-hero__ghost"
                onClick={() => onRequireAuth('signup', 'Add your location to see pet events near you.')}
              >
                <MapPin size={16} aria-hidden /> Set my city
              </Button>
            )}
          </div>
          <dl className="evt-hero__stats">
            <div>
              <dt>Upcoming</dt>
              <dd>{events.length}</dd>
            </div>
            <div>
              <dt>Cities</dt>
              <dd>{cityCount}</dd>
            </div>
            <div>
              <dt>Going</dt>
              <dd>{totalGoing}</dd>
            </div>
            {user && (
              <div>
                <dt>Your RSVPs</dt>
                <dd>{myRsvps}</dd>
              </div>
            )}
          </dl>
        </div>

        {featured && (
          <article className={`evt-feature tone--${categoryMeta(featured.category).tone}`} aria-label="Most popular event">
            <div className="evt-feature__top">
              <span className="evt-feature__badge">
                <Users size={13} aria-hidden /> Most popular
              </span>
              <DateTile label={featured.dateLabel} large />
            </div>
            <span className="evt-cat">
              {React.createElement(categoryMeta(featured.category).icon, { size: 14, 'aria-hidden': true })}
              {featured.category}
            </span>
            <h2 className="evt-feature__title">{featured.title}</h2>
            <ul className="evt-meta">
              <li>
                <Clock size={14} aria-hidden /> {featured.dateLabel} · {featured.timeLabel}
              </li>
              <li>
                <MapPin size={14} aria-hidden /> {featured.venue}, {featured.city}
              </li>
            </ul>
            <div className="evt-feature__foot">
              <span className="evt-going-count">
                <strong>{featured.attendeesCount}</strong> going
              </span>
              {rsvpButton(featured)}
            </div>
          </article>
        )}
      </section>

      {/* ---------- Toolbar ---------- */}
      <div className="evt-toolbar">
        <div className="evt-search">
          <Search size={18} aria-hidden className="evt-search__icon" />
          <input
            type="search"
            className="evt-search__input"
            placeholder="Search parks, walks, training, daycare…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search events"
          />
        </div>
        <label className="evt-city">
          <MapPin size={16} aria-hidden />
          <span className="sr-only">City</span>
          <select value={cityFilter} onChange={(e) => setCityFilter(e.target.value)}>
            <option value="All">All cities ({events.length})</option>
            {availableCities.map((c) => (
              <option key={c} value={c}>
                {c}
                {user?.city === c ? ' (my city)' : ''}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="evt-cats" role="group" aria-label="Filter by event type">
        {EVENT_CATEGORIES.map((cat) => {
          const Icon = cat === 'All' ? LayoutGrid : categoryMeta(cat).icon;
          return (
            <Chip key={cat} selected={catFilter === cat} onClick={() => setCatFilter(cat)}>
              <Icon size={15} aria-hidden /> {cat === 'All' ? 'All events' : cat}
            </Chip>
          );
        })}
      </div>

      <p className="evt-count" aria-live="polite">
        {filteredEvents.length} {filteredEvents.length === 1 ? 'event' : 'events'}
        {cityFilter !== 'All' ? ` in ${cityFilter}` : ' across all cities'}
      </p>

      {/* ---------- List ---------- */}
      {filteredEvents.length === 0 ? (
        <EmptyState
          icon={<PawPrint size={26} />}
          title={`No events in ${cityFilter === 'All' ? 'this filter' : cityFilter} yet`}
          description="Host the first local walk, training meetup or foster drive, or look across all cities."
          action={
            <div className="evt-empty-actions">
              <Button onClick={handleOpenHost}>
                <Plus size={16} aria-hidden /> Host an event
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setCityFilter('All');
                  setCatFilter('All');
                  setSearch('');
                }}
              >
                Clear filters
              </Button>
            </div>
          }
        />
      ) : (
        <ul className="evt-grid">
          {filteredEvents.map((ev, i) => {
            const meta = categoryMeta(ev.category);
            const Icon = meta.icon;
            return (
              <Reveal as="li" key={ev.id} delay={(i % 3) * 80} className={`evt-card tone--${meta.tone}`}>
                <div className="evt-card__head">
                  <DateTile label={ev.dateLabel} />
                  <div className="evt-card__head-text">
                    <span className="evt-cat">
                      <Icon size={14} aria-hidden /> {ev.category}
                    </span>
                    <span className={`evt-fee${/free/i.test(ev.entryFee) ? ' evt-fee--free' : ''}`}>{ev.entryFee}</span>
                  </div>
                </div>

                <h3 className="evt-card__title">{ev.title}</h3>
                <p className="evt-card__desc">{ev.description}</p>

                <ul className="evt-meta">
                  <li>
                    <Clock size={14} aria-hidden /> {ev.dateLabel} · {ev.timeLabel}
                  </li>
                  <li>
                    <MapPin size={14} aria-hidden /> {ev.venue}, {ev.city}
                  </li>
                  <li>
                    <PawPrint size={14} aria-hidden /> {ev.petFocus}
                  </li>
                </ul>

                <div className="evt-card__host">
                  <Avatar name={ev.hostName} size="sm" />
                  <span>
                    <small>Hosted by</small>
                    <strong>{ev.hostName}</strong>
                  </span>
                  <span className="evt-going-count">
                    <strong>{ev.attendeesCount}</strong> going
                  </span>
                </div>

                <div className="evt-card__actions">
                  {rsvpButton(ev)}
                  <Button variant="ghost" size="sm" onClick={() => handleDownloadIcs(ev)}>
                    <CalendarPlus size={15} aria-hidden /> Add to calendar
                  </Button>
                </div>
              </Reveal>
            );
          })}
        </ul>
      )}

      {/* ---------- Host form ---------- */}
      <Modal
        open={showHostForm && !!user}
        onClose={() => setShowHostForm(false)}
        title={`Host an event in ${user?.city || 'your city'}`}
        description={user ? `Hosted by ${user.name}. It will appear for pet parents in your city.` : undefined}
        size="md"
      >
        <form onSubmit={handleSubmitEvent} className="composer">
          <Field label="Event title">
            <input
              className="form-input"
              placeholder="e.g. Sunday morning dog walk"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </Field>
          <Field label="Venue">
            <input
              className="form-input"
              placeholder="Park or venue address"
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              required
            />
          </Field>
          <div className="form-grid">
            <Field label="Date">
              <input
                className="form-input"
                placeholder="e.g. Sun, Jan 4"
                value={dateLabel}
                onChange={(e) => setDateLabel(e.target.value)}
                required
              />
            </Field>
            <Field label="Time">
              <input
                className="form-input"
                placeholder="e.g. 7:30 AM – 9:00 AM"
                value={timeLabel}
                onChange={(e) => setTimeLabel(e.target.value)}
              />
            </Field>
            <Field label="Type">
              <select
                className="form-select"
                value={category}
                onChange={(e) => setCategory(e.target.value as EventCategory)}
              >
                {EVENT_CATEGORIES.filter((c): c is EventCategory => c !== 'All').map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Entry fee">
              <input
                className="form-input"
                placeholder="Free or ₹299"
                value={entryFee}
                onChange={(e) => setEntryFee(e.target.value)}
              />
            </Field>
          </div>
          <Field label="Pets invited">
            <input
              className="form-input"
              placeholder="e.g. Dogs, puppies, cats"
              value={petFocus}
              onChange={(e) => setPetFocus(e.target.value)}
            />
          </Field>
          <Field label="What to expect">
            <textarea
              className="form-input"
              rows={3}
              placeholder="What should pet parents expect and bring?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </Field>
          <div className="composer__actions">
            <Button variant="ghost" onClick={() => setShowHostForm(false)}>
              Cancel
            </Button>
            <Button type="submit">Publish event</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
