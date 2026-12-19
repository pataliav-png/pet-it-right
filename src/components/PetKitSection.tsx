import { useEffect, useMemo, useState } from 'react';
import {
  Bath,
  Bed,
  Check,
  ClipboardCopy,
  ExternalLink,
  Gauge,
  Home,
  Lightbulb,
  Link2,
  Package,
  Pill,
  Scissors,
  ShieldCheck,
  Sparkles,
  Sprout,
  Tag,
  Thermometer,
  Trash2,
  Utensils,
  Droplets,
  Wheat,
  type LucideIcon,
} from 'lucide-react';
import { getPetKit, KIT_TIERS, kitItemUrl, type KitIcon } from '../data/petKits';
import type { Currency, PetProfile } from '../types';
import { formatMoney } from '../utils/format';
import { cx } from './ui';

const ICONS: Record<KitIcon, LucideIcon> = {
  home: Home,
  leash: Link2,
  bowl: Utensils,
  food: Wheat,
  shield: ShieldCheck,
  brush: Sparkles,
  scissors: Scissors,
  bath: Bath,
  bed: Bed,
  toy: Sparkles,
  carrier: Package,
  litter: Trash2,
  water: Droplets,
  heat: Thermometer,
  light: Lightbulb,
  gauge: Gauge,
  plant: Sprout,
  pill: Pill,
  trash: Trash2,
  tag: Tag,
};

const HAVE_KEY = 'petitright_kit_have_v1';

function loadHave(petId: string): string[] {
  try {
    const all = JSON.parse(localStorage.getItem(HAVE_KEY) || '{}') as Record<string, string[]>;
    return all[petId] ?? [];
  } catch {
    return [];
  }
}

function saveHave(petId: string, ids: string[]) {
  try {
    const all = JSON.parse(localStorage.getItem(HAVE_KEY) || '{}') as Record<string, string[]>;
    all[petId] = ids;
    localStorage.setItem(HAVE_KEY, JSON.stringify(all));
  } catch {
    /* storage unavailable */
  }
}

interface PetKitSectionProps {
  pet: PetProfile;
  name: string;
  currency: Currency;
  /** Amazon affiliate tag for the shop links. */
  amazonTag: string;
}

/** The complete, pet-specific starter kit as an interactive checklist. */
export function PetKitSection({ pet, name, currency, amazonTag }: PetKitSectionProps) {
  const kit = useMemo(() => getPetKit(pet), [pet]);
  const [have, setHave] = useState<string[]>(() => loadHave(pet.id));
  const [copied, setCopied] = useState(false);

  useEffect(() => setHave(loadHave(pet.id)), [pet.id]);

  const toggle = (id: string) => {
    setHave((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      saveHave(pet.id, next);
      return next;
    });
  };

  const ready = kit.items.filter((i) => have.includes(i.id)).length;
  const leftInr = kit.items.filter((i) => !have.includes(i.id)).reduce((s, i) => s + i.priceInr, 0);
  const money = (inr: number) => formatMoney(inr, Math.round(inr / 70), currency);
  const pct = Math.round((ready / kit.items.length) * 100);

  const copyList = () => {
    const lines = [`${pet.name} starter kit (Pet It Right)`, ''];
    KIT_TIERS.forEach((t) => {
      const items = kit.items.filter((i) => i.tier === t.id);
      if (!items.length) return;
      lines.push(`${t.label}:`);
      items.forEach((i) => lines.push(`${have.includes(i.id) ? '[x]' : '[ ]'} ${i.name} (~${money(i.priceInr)})`));
      lines.push('');
    });
    lines.push(`Estimated total: ${money(kit.totalInr)}`);
    navigator.clipboard?.writeText(lines.join('\n'));
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section id="kit" className="profile-section" aria-labelledby="kit-title">
      <div className="profile-section__head">
        <div>
          <h2 id="kit-title" className="profile-section__title">
            {name} starter kit
          </h2>
          <p className="text-secondary">
            {kit.items.length} accessories picked for a {name.toLowerCase()}. Tick what you already have.
          </p>
        </div>
        <button type="button" className="btn-outline kit-copy" onClick={copyList}>
          {copied ? <Check size={15} aria-hidden /> : <ClipboardCopy size={15} aria-hidden />}
          {copied ? 'Copied!' : 'Copy shopping list'}
        </button>
      </div>

      <div className="kit">
        <div className="kit__summary">
          <div className="kit__progress">
            <div className="kit__progress-top">
              <strong>
                {ready} of {kit.items.length} ready
              </strong>
              <span>{pct}%</span>
            </div>
            <div className="kit__bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label="Kit progress">
              <span style={{ width: `${pct}%` }} />
            </div>
          </div>
          <div className="kit__totals">
            <div>
              <span className="kit__label">Full kit</span>
              <strong>~{money(kit.totalInr)}</strong>
            </div>
            <div>
              <span className="kit__label">Still to buy</span>
              <strong className="kit__left">~{money(leftInr)}</strong>
            </div>
          </div>
        </div>

        {KIT_TIERS.map((tier) => {
          const items = kit.items.filter((i) => i.tier === tier.id);
          if (!items.length) return null;
          return (
            <div key={tier.id} className="kit__group">
              <div className="kit__group-head">
                <h3 className={cx('kit__tier', `kit__tier--${tier.id}`)}>{tier.label}</h3>
                <span>{tier.hint}</span>
              </div>
              <ul className="kit__list">
                {items.map((it) => {
                  const Icon = ICONS[it.icon];
                  const done = have.includes(it.id);
                  return (
                    <li key={it.id} className={cx('kit-item', done && 'is-done')}>
                      <label className="kit-item__check">
                        <input type="checkbox" checked={done} onChange={() => toggle(it.id)} />
                        <span className="kit-item__box" aria-hidden>
                          <Check size={13} />
                        </span>
                        <span className="sr-only">I have {it.name}</span>
                      </label>
                      <span className="kit-item__icon" aria-hidden>
                        <Icon size={18} />
                      </span>
                      <div className="kit-item__body">
                        <span className="kit-item__name">{it.name}</span>
                        <span className="kit-item__why">{it.why}</span>
                      </div>
                      <div className="kit-item__side">
                        <span className="kit-item__price">~{money(it.priceInr)}</span>
                        <a
                          className="kit-item__shop"
                          href={kitItemUrl(it, amazonTag)}
                          target="_blank"
                          rel="noopener noreferrer sponsored"
                        >
                          Amazon <ExternalLink size={12} aria-hidden />
                        </a>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
        <p className="kit__fine">Prices are typical Indian store prices and change often. Shop links open an Amazon search.</p>
      </div>
    </section>
  );
}
