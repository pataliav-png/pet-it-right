import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import {
  ArrowRight,
  CheckCircle2,
  Heart,
  LogIn,
  MapPin,
  MessageCircle,
  PenSquare,
  Search,
  Send,
  UserPlus,
} from 'lucide-react';
import { POPULAR_CITIES } from '../data/community';
import { ANIMAL_ARCHETYPES } from '../data/personalities';
import { PET_PROFILES } from '../data/pets';
import { AuthUser, CommunityPost, CommunityTopic } from '../types';
import { ROUTES } from '../routes';
import { shortName } from '../utils/pet';
import { usePageTitle } from '../utils/usePageTitle';
import { formatCityName } from './AuthModal';
import { Avatar, Button, Chip, cx, EmptyState, Field, Modal, SectionHeader, Tag } from './ui';

interface CommunityHubProps {
  user: AuthUser | null;
  posts: CommunityPost[];
  onSavePosts: (next: CommunityPost[]) => void;
  onUpdateUserCity: (nextCity: string) => void;
  onRequireAuth: (mode: 'login' | 'signup', reason?: string) => void;
}

const TOPICS: (CommunityTopic | 'All')[] = [
  'All',
  'Floor & Home Tips',
  'Care & Vet Q&A',
  'Pet Training',
  'Daycare',
  'Personality Check',
  'Adopt & Foster',
];

export const CommunityHub: React.FC<CommunityHubProps> = ({
  user,
  posts,
  onSavePosts,
  onUpdateUserCity,
  onRequireAuth,
}) => {
  const [cityFilter, setCityFilter] = useState<string>(user?.city || 'All');
  const [topicFilter, setTopicFilter] = useState<CommunityTopic | 'All'>('All');
  const [search, setSearch] = useState('');
  const [showComposer, setShowComposer] = useState(false);
  const [editingCity, setEditingCity] = useState(false);
  const [cityInput, setCityInput] = useState(user?.city || '');

  // New post form state
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [topic, setTopic] = useState<CommunityTopic>('Floor & Home Tips');
  const [petId, setPetId] = useState<string>('indie-dog');
  const [attachBadge, setAttachBadge] = useState(true);

  const [openRepliesId, setOpenRepliesId] = useState<string | null>(posts[0]?.id || null);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  // Automatically place user into their city's dog community upon sign-in / location update
  useEffect(() => {
    if (user?.city) {
      setCityFilter(user.city);
      setCityInput(user.city);
    } else {
      setCityFilter('All');
    }
  }, [user?.city]);

  const availableCities = useMemo(() => {
    const set = new Set<string>(POPULAR_CITIES);
    posts.forEach((p) => {
      if (p.city) set.add(p.city);
    });
    if (user?.city) set.add(user.city);
    return Array.from(set);
  }, [posts, user?.city]);

  const userBadgeLabel = useMemo(() => {
    if (!user?.savedPersonalityId) return undefined;
    const arch = ANIMAL_ARCHETYPES.find((a) => a.id === user.savedPersonalityId);
    if (!arch) return undefined;
    return user.savedPersonalityPercent
      ? `${arch.animalName} · ${user.savedPersonalityPercent}%`
      : `${arch.animalName} Personality`;
  }, [user]);

  const filteredPosts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return posts.filter((post) => {
      const matchCity =
        cityFilter === 'All' || post.city.toLowerCase() === cityFilter.toLowerCase();
      const matchTopic = topicFilter === 'All' || post.topic === topicFilter;
      const matchQuery =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.body.toLowerCase().includes(q) ||
        post.authorName.toLowerCase().includes(q) ||
        post.city.toLowerCase().includes(q);
      return matchCity && matchTopic && matchQuery;
    });
  }, [posts, cityFilter, topicFilter, search]);

  const handleOpenComposer = () => {
    if (!user) {
      onRequireAuth(
        'signup',
        'Sign up with your name & city to automatically join your local Dog Community.'
      );
      return;
    }
    setShowComposer(true);
  };

  const handleSaveCity = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = formatCityName(cityInput);
    if (cleaned.length < 2) return;
    onUpdateUserCity(cleaned);
    setCityFilter(cleaned);
    setEditingCity(false);
  };

  const handlePublishPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onRequireAuth('login', 'Please log in to post.');
      return;
    }
    if (!title.trim() || !body.trim()) return;

    const activeCity = user.city || formatCityName(cityInput) || 'Mumbai';
    const newPost: CommunityPost = {
      id: `post-${Date.now()}`,
      authorName: user.name,
      authorBadge: attachBadge ? userBadgeLabel : undefined,
      city: activeCity,
      communityGroup: `${activeCity} Dog Community`,
      topic,
      petId: petId || undefined,
      title: title.trim(),
      body: body.trim(),
      likes: 1,
      likedByMe: true,
      createdAt: 'Just now',
      replies: [],
    };
    onSavePosts([newPost, ...posts]);
    setTitle('');
    setBody('');
    setShowComposer(false);
    setOpenRepliesId(newPost.id);
    setCityFilter(activeCity);
  };

  const handleToggleLike = (postId: string) => {
    onSavePosts(
      posts.map((p) => {
        if (p.id !== postId) return p;
        const liked = !p.likedByMe;
        return {
          ...p,
          likedByMe: liked,
          likes: Math.max(0, p.likes + (liked ? 1 : -1)),
        };
      })
    );
  };

  const handleAddReply = (e: React.FormEvent, postId: string) => {
    e.preventDefault();
    if (!user) {
      onRequireAuth('login', 'Log in with your name to reply in the community.');
      return;
    }
    const text = (replyDrafts[postId] || '').trim();
    if (!text) return;

    onSavePosts(
      posts.map((p) =>
        p.id === postId
          ? {
              ...p,
              replies: [
                ...p.replies,
                {
                  id: `rep-${Date.now()}`,
                  authorName: user.name,
                  authorBadge: userBadgeLabel,
                  text,
                  createdAt: 'Just now',
                },
              ],
            }
          : p
      )
    );
    setReplyDrafts({ ...replyDrafts, [postId]: '' });
  };

  const postCountFor = (city: string) => posts.filter((p) => p.city.toLowerCase() === city.toLowerCase()).length;
  const heading = cityFilter !== 'All' ? `${cityFilter} pet community` : 'Pet communities';
  usePageTitle(heading, 'City pet communities: walk groups, vet picks, building advice and real pet stories.');

  return (
    <div className="community fade-in">
      <SectionHeader
        as="h1"
        eyebrow="Community"
        title={heading}
        description="Walk groups, building lift and balcony advice, vet picks and real pet stories from your city."
        actions={
          <Button onClick={handleOpenComposer}>
            <PenSquare size={16} aria-hidden /> Write a post
          </Button>
        }
      />

      <div className="community__layout">
        <div className="community__main">
          <div className="community__toolbar">
            <div className="search-wrap">
              <Search size={16} className="search-wrap__icon" aria-hidden />
              <input
                type="search"
                className="search-input"
                placeholder="Search posts, tips or people…"
                aria-label="Search posts"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
          <div className="option-pills community__topics" role="group" aria-label="Filter by topic">
            {TOPICS.map((t) => (
              <Chip key={t} size="sm" selected={topicFilter === t} onClick={() => setTopicFilter(t)}>
                {t === 'All' ? 'All topics' : t}
              </Chip>
            ))}
          </div>

          {filteredPosts.length === 0 ? (
            <EmptyState
              icon={<MessageCircle size={20} aria-hidden />}
              title={cityFilter !== 'All' ? `No posts in ${cityFilter} yet` : 'No posts match'}
              description="Be the first to share a walk spot, vet pick or question, or look at other cities."
              action={
                <div className="community__empty-actions">
                  <Button onClick={handleOpenComposer}>
                    <PenSquare size={15} aria-hidden /> Write the first post
                  </Button>
                  {cityFilter !== 'All' && (
                    <Button variant="outline" onClick={() => setCityFilter('All')}>
                      View all cities
                    </Button>
                  )}
                </div>
              }
            />
          ) : (
            <ul className="feed">
              {filteredPosts.map((post) => {
                const taggedPet = post.petId ? PET_PROFILES.find((p) => p.id === post.petId) : undefined;
                const isRepliesOpen = openRepliesId === post.id;
                const repliesId = `replies-${post.id}`;
                return (
                  <li key={post.id}>
                    <article className="post" aria-labelledby={`post-title-${post.id}`}>
                      <header className="post__head">
                        <Avatar name={post.authorName} size="md" />
                        <div className="post__author">
                          <span className="post__name">
                            {post.authorName}
                            {post.authorBadge && <span className="post__badge">{post.authorBadge}</span>}
                          </span>
                          <span className="post__meta">
                            <MapPin size={12} aria-hidden /> {post.city} · {post.createdAt}
                          </span>
                        </div>
                        <Tag className="post__topic">{post.topic}</Tag>
                      </header>

                      <h2 id={`post-title-${post.id}`} className="post__title">
                        {post.title}
                      </h2>
                      <p className="post__body">{post.body}</p>

                      {taggedPet && (
                        <Link to={ROUTES.pet(taggedPet.id)} className="post__pet">
                          <img src={taggedPet.imageUrl} alt="" loading="lazy" />
                          <span>
                            <span className="post__pet-label">About</span>
                            <strong>{shortName(taggedPet)}</strong>
                          </span>
                          <ArrowRight size={15} aria-hidden />
                        </Link>
                      )}

                      <footer className="post__actions">
                        <button
                          type="button"
                          className={cx('post__action', post.likedByMe && 'is-on')}
                          aria-pressed={!!post.likedByMe}
                          onClick={() => handleToggleLike(post.id)}
                        >
                          <Heart size={16} aria-hidden fill={post.likedByMe ? 'currentColor' : 'none'} />
                          Helpful <span className="post__count">{post.likes}</span>
                        </button>
                        <button
                          type="button"
                          className={cx('post__action', isRepliesOpen && 'is-active')}
                          aria-expanded={isRepliesOpen}
                          aria-controls={repliesId}
                          onClick={() => setOpenRepliesId(isRepliesOpen ? null : post.id)}
                        >
                          <MessageCircle size={16} aria-hidden />
                          {post.replies.length === 1 ? '1 reply' : `${post.replies.length} replies`}
                        </button>
                      </footer>

                      {isRepliesOpen && (
                        <div id={repliesId} className="replies">
                          {post.replies.length === 0 ? (
                            <p className="replies__empty">No replies yet. Share what worked for you.</p>
                          ) : (
                            <ul className="replies__list">
                              {post.replies.map((rep) => (
                                <li key={rep.id} className="reply">
                                  <Avatar name={rep.authorName} size="sm" />
                                  <div>
                                    <span className="reply__meta">
                                      <strong>{rep.authorName}</strong>
                                      {rep.authorBadge && <span className="post__badge">{rep.authorBadge}</span>}
                                      <span> · {rep.createdAt}</span>
                                    </span>
                                    <p className="reply__text">{rep.text}</p>
                                  </div>
                                </li>
                              ))}
                            </ul>
                          )}
                          <form className="reply-form" onSubmit={(e) => handleAddReply(e, post.id)}>
                            <input
                              className="form-input"
                              aria-label={`Reply to ${post.title}`}
                              placeholder={user ? `Reply as ${user.name}…` : 'Log in to reply'}
                              value={replyDrafts[post.id] || ''}
                              onChange={(e) => setReplyDrafts({ ...replyDrafts, [post.id]: e.target.value })}
                            />
                            <Button type="submit" iconOnly aria-label="Send reply">
                              <Send size={16} aria-hidden />
                            </Button>
                          </form>
                        </div>
                      )}
                    </article>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <aside className="community__side" aria-label="Your community">
          {user ? (
            <section className="side-card side-card--member">
              <div className="side-card__row">
                <Avatar name={user.name} size="md" />
                <div>
                  <strong>{user.name}</strong>
                  <span className="side-card__muted">
                    <CheckCircle2 size={13} aria-hidden /> Member · {user.city || 'No city set'}
                  </span>
                </div>
              </div>
              {editingCity ? (
                <form onSubmit={handleSaveCity} className="side-card__form">
                  <Field label="Your city">
                    <input
                      className="form-input"
                      list="community-cities-datalist"
                      value={cityInput}
                      onChange={(e) => setCityInput(e.target.value)}
                      autoComplete="address-level2"
                      required
                    />
                  </Field>
                  <datalist id="community-cities-datalist">
                    {availableCities.map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                  <div className="side-card__buttons">
                    <Button type="submit" size="sm">
                      Save city
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => setEditingCity(false)}>
                      Cancel
                    </Button>
                  </div>
                </form>
              ) : (
                <Button variant="outline" size="sm" onClick={() => setEditingCity(true)}>
                  <MapPin size={14} aria-hidden /> Change city
                </Button>
              )}
            </section>
          ) : (
            <section className="side-card side-card--join">
              <h2 className="side-card__title">Join your city’s community</h2>
              <p className="side-card__muted">
                Sign up with your city and you’ll be added to its local group automatically.
              </p>
              <div className="side-card__buttons">
                <Button
                  size="sm"
                  onClick={() => onRequireAuth('signup', 'Add your name and city to join your local community.')}
                >
                  <UserPlus size={14} aria-hidden /> Sign up
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onRequireAuth('login', 'Log in to join your city’s community.')}
                >
                  <LogIn size={14} aria-hidden /> Log in
                </Button>
              </div>
            </section>
          )}

          <section className="side-card">
            <h2 className="side-card__title">Cities</h2>
            <ul className="city-list">
              <li>
                <button
                  type="button"
                  className={cx('city-list__item', cityFilter === 'All' && 'is-active')}
                  aria-pressed={cityFilter === 'All'}
                  onClick={() => setCityFilter('All')}
                >
                  All cities <span className="city-list__count">{posts.length}</span>
                </button>
              </li>
              {availableCities.map((c) => (
                <li key={c}>
                  <button
                    type="button"
                    className={cx('city-list__item', cityFilter === c && 'is-active')}
                    aria-pressed={cityFilter === c}
                    onClick={() => setCityFilter(c)}
                  >
                    {c}
                    {user?.city === c && <span className="city-list__you">You</span>}
                    <span className="city-list__count">{postCountFor(c)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section className="side-card side-card--tips">
            <h2 className="side-card__title">Posting guidelines</h2>
            <ul className="side-card__list">
              <li>Share what actually worked, not just what you read.</li>
              <li>Medical questions? Always confirm with a vet.</li>
              <li>No selling pets. Adoption and fostering only.</li>
            </ul>
          </section>
        </aside>
      </div>

      {/* Composer */}
      <Modal
        open={showComposer && !!user}
        onClose={() => setShowComposer(false)}
        title={`Post to ${user?.city || 'your'} community`}
        description={user ? `Posting as ${user.name}` : undefined}
        size="md"
      >
        <form onSubmit={handlePublishPost} className="composer">
          <div className="form-grid">
            <Field label="Topic">
              <select className="form-select" value={topic} onChange={(e) => setTopic(e.target.value as CommunityTopic)}>
                {TOPICS.filter((t) => t !== 'All').map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="About a pet (optional)">
              <select className="form-select" value={petId} onChange={(e) => setPetId(e.target.value)}>
                <option value="">No pet</option>
                {PET_PROFILES.map((p) => (
                  <option key={p.id} value={p.id}>
                    {shortName(p)}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <Field label="Headline">
            <input
              className="form-input"
              placeholder="e.g. Best early-morning walk spots near Bandra"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              maxLength={120}
            />
          </Field>
          <Field label="Your post">
            <textarea
              className="form-textarea"
              rows={5}
              placeholder="Share a walk spot, vet tip, lift or balcony experience, or ask a question…"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              required
            />
          </Field>
          {userBadgeLabel && (
            <label className="inline-check">
              <input type="checkbox" checked={attachBadge} onChange={(e) => setAttachBadge(e.target.checked)} />
              Show my personality badge ({userBadgeLabel})
            </label>
          )}
          <div className="composer__actions">
            <Button variant="ghost" onClick={() => setShowComposer(false)}>
              Cancel
            </Button>
            <Button type="submit">
              <Send size={15} aria-hidden /> Publish
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
