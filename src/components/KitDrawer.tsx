import { ArrowUpRight, ShoppingBag, Trash2 } from 'lucide-react';
import { AffiliateProduct, Currency, StarterTier } from '../types';
import { formatMoney } from '../utils/format';
import { productCategoryTone } from './PetArtwork';
import { Button, Drawer, EmptyState } from './ui';

const TIERS: Array<{ tier: StarterTier; label: string }> = [
  { tier: 'Mandatory Safety & Health', label: 'Must-haves' },
  { tier: 'Daily Care & Nutrition', label: 'Daily care' },
  { tier: 'Enrichment & Comfort', label: 'Nice to have' },
];

interface KitDrawerProps {
  open: boolean;
  onClose: () => void;
  items: AffiliateProduct[];
  currency: Currency;
  onRemove: (id: string) => void;
  onBrowse: () => void;
}

export function KitDrawer({ open, onClose, items, currency, onRemove, onBrowse }: KitDrawerProps) {
  const totalInr = items.reduce((sum, p) => sum + p.priceInr, 0);
  const totalUsd = items.reduce((sum, p) => sum + p.priceUsd, 0);
  const stores = new Set(items.map((p) => p.merchant)).size;

  return (
    <Drawer open={open} onClose={onClose} title={`Starter kit${items.length ? ` (${items.length})` : ''}`} className="kit-drawer" initialFocus="panel">
      {items.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag size={20} aria-hidden />}
          title="Your kit is empty"
          description="Add essentials from any pet profile or the gear shop. Your kit is saved on this device."
          action={
            <Button variant="outline" size="sm" onClick={onBrowse}>
              Browse pet gear
            </Button>
          }
        />
      ) : (
        <div className="kit">
          <p className="kit__intro">
            Each item links straight to its store. Buy them one at a time; nothing is charged here.
          </p>

          {TIERS.map(({ tier, label }) => {
            const group = items.filter((p) => p.starterTier === tier);
            if (group.length === 0) return null;
            return (
              <section key={tier} className="kit__group" aria-label={label}>
                <h3 className="kit__group-title">{label}</h3>
                <ul className="kit__list">
                  {group.map((item) => (
                    <li key={item.id} className="kit-row">
                      <span className={`kit-row__swatch tone--${productCategoryTone(item.category)}`} aria-hidden />
                      <div className="kit-row__info">
                        <span className="kit-row__name">{item.name}</span>
                        <span className="kit-row__meta">
                          {formatMoney(item.priceInr, item.priceUsd, currency)} · {item.merchant}
                        </span>
                      </div>
                      <div className="kit-row__actions">
                        <Button
                          href={item.affiliateUrl}
                          target="_blank"
                          variant="accent"
                          size="sm"
                          aria-label={`Buy ${item.name} on ${item.merchant} (opens ${item.destinationDomain} in a new tab)`}
                        >
                          Buy <ArrowUpRight size={13} aria-hidden />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          iconOnly
                          aria-label={`Remove ${item.name} from kit`}
                          onClick={() => onRemove(item.id)}
                        >
                          <Trash2 size={15} aria-hidden />
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}

          <div className="kit__footer">
            <div className="kit__total">
              <span>
                Estimated total
                <span className="kit__total-hint">
                  {items.length} {items.length === 1 ? 'item' : 'items'} from {stores} {stores === 1 ? 'store' : 'stores'}
                </span>
              </span>
              <strong>{formatMoney(totalInr, totalUsd, currency)}</strong>
            </div>
            <Button variant="outline" block onClick={onBrowse}>
              Keep browsing gear
            </Button>
          </div>
        </div>
      )}
    </Drawer>
  );
}
