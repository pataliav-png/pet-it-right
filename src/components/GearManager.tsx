import React, { useState } from 'react';
import { Copy, Edit3, RotateCcw, Trash2 } from 'lucide-react';
import { AffiliateProduct, PetCategory, ProductCategory, StarterTier } from '../types';
import { Button, Card, CardTitle } from './ui';

interface GearManagerProps {
  products: AffiliateProduct[];
  amazonTag: string;
  onChangeAmazonTag: (nextTag: string) => void;
  onSaveProducts: (next: AffiliateProduct[]) => void;
  onResetDefaults: () => void;
}

const PET_TABS: (PetCategory | 'All')[] = ['All', 'Dog', 'Cat', 'Bird', 'Small Pet', 'Aquatic', 'Exotic', 'Farm', 'Insect'];
const CATEGORY_TABS: ProductCategory[] = [
  'Toys',
  'Leashes & Collars',
  'Food & Treats',
  'Beds & Habitat',
  'Grooming & Health',
  'Safety & Tech',
];

/** Owner-only tools: affiliate tag and product link manager. Lives at /admin/gear. */
export const GearManager: React.FC<GearManagerProps> = ({
  products,
  amazonTag,
  onChangeAmazonTag,
  onSaveProducts,
  onResetDefaults,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [copiedJson, setCopiedJson] = useState(false);
  const [tagDraft, setTagDraft] = useState(amazonTag);
  const [tagSavedToast, setTagSavedToast] = useState(false);

  const [formName, setFormName] = useState('');
  const [formPetCat, setFormPetCat] = useState<PetCategory>('Dog');
  const [formProdCat, setFormProdCat] = useState<ProductCategory>('Toys');
  const [formStarterTier, setFormStarterTier] = useState<StarterTier>('Mandatory Safety & Health');
  const [formMerchant, setFormMerchant] = useState('Amazon');
  const [formUrl, setFormUrl] = useState('https://');
  const [formPriceInr, setFormPriceInr] = useState('999');
  const [formPriceUsd, setFormPriceUsd] = useState('19');
  const [formNote, setFormNote] = useState('');

  const extractDomain = (url: string) => {
    try {
      return new URL(url).hostname.replace(/^www\./, '');
    } catch {
      return 'external-store.com';
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setFormName('');
    setFormPetCat('Dog');
    setFormProdCat('Toys');
    setFormStarterTier('Mandatory Safety & Health');
    setFormMerchant('Amazon');
    setFormUrl('https://');
    setFormPriceInr('999');
    setFormPriceUsd('19');
    setFormNote('');
  };

  const startEdit = (item: AffiliateProduct) => {
    setEditingId(item.id);
    setFormName(item.name);
    setFormPetCat(item.petCategories[0] || 'Dog');
    setFormProdCat(item.category);
    setFormStarterTier(item.starterTier || 'Daily Care & Nutrition');
    setFormMerchant(item.merchant);
    setFormUrl(item.affiliateUrl);
    setFormPriceInr(String(item.priceInr));
    setFormPriceUsd(String(item.priceUsd));
    setFormNote(item.shortNote);
  };

  const handleSaveItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formUrl.trim()) return;

    const cleanUrl = formUrl.startsWith('http') ? formUrl.trim() : `https://${formUrl.trim()}`;
    const domain = extractDomain(cleanUrl);

    if (editingId) {
      const updated = products.map((p) =>
        p.id === editingId
          ? {
              ...p,
              name: formName.trim(),
              petCategories: [formPetCat],
              category: formProdCat,
              starterTier: formStarterTier,
              merchant: formMerchant.trim() || 'Partner Store',
              destinationDomain: domain,
              affiliateUrl: cleanUrl,
              priceInr: Number(formPriceInr) || 499,
              priceUsd: Number(formPriceUsd) || 12,
              shortNote: formNote.trim() || p.shortNote,
            }
          : p
      );
      onSaveProducts(updated);
    } else {
      const newItem: AffiliateProduct = {
        id: `custom-${Date.now()}`,
        name: formName.trim(),
        petCategories: [formPetCat],
        category: formProdCat,
        starterTier: formStarterTier,
        merchant: formMerchant.trim() || 'Partner Store',
        destinationDomain: domain,
        affiliateUrl: cleanUrl,
        priceInr: Number(formPriceInr) || 499,
        priceUsd: Number(formPriceUsd) || 12,
        rating: 4.8,
        shortNote: formNote.trim() || 'Curated pet essential.',
        whyEssential: 'Essential starter item with clear store destination.',
        featuredForPetIds: [],
      };
      onSaveProducts([newItem, ...products]);
    }
    resetForm();
  };

  return (
    <div className="gear-admin">
      {/* 1-Click Amazon Associates Tag Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onChangeAmazonTag(tagDraft.trim() || 'petitright-21');
          setTagSavedToast(true);
          setTimeout(() => setTagSavedToast(false), 2000);
        }}
        className="clean-card"
        style={{
          marginBottom: 16,
          padding: '12px 16px',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 10,
          background: 'var(--bg-soft-green)',
          borderColor: 'var(--color-brand-border)',
        }}
      >
        <div style={{ fontSize: '0.84rem', color: 'var(--brand-primary)', fontWeight: 600 }}>
          Amazon Associates Tag: <strong>?tag={amazonTag}</strong> (applies to all {products.length} links)
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <input
            className="form-input"
            style={{ width: 190, padding: '7px 11px', fontSize: '0.82rem' }}
            placeholder="yourtag-21"
            value={tagDraft}
            onChange={(e) => setTagDraft(e.target.value)}
            aria-label="Amazon Associates Tag"
          />
          <button type="submit" className="btn-primary" style={{ padding: '7px 14px', fontSize: '0.8rem' }}>
            {tagSavedToast ? 'Applied!' : 'Update Tag'}
          </button>
        </div>
      </form>

      <Card>
        <CardTitle>{editingId ? 'Edit product' : 'Add a product'}</CardTitle>

            <form
              onSubmit={handleSaveItem}
              style={{ background: 'var(--bg-muted)', padding: 14, borderRadius: 12, marginBottom: 16 }}
            >
              <div className="form-grid">
                <input
                  className="form-input"
                  placeholder="Product name"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  required
                />
                <input
                  className="form-input"
                  placeholder="Store (e.g. Amazon)"
                  value={formMerchant}
                  onChange={(e) => setFormMerchant(e.target.value)}
                  required
                />
                <select
                  className="form-select"
                  value={formPetCat}
                  onChange={(e) => setFormPetCat(e.target.value as PetCategory)}
                >
                  {PET_TABS.filter((t) => t !== 'All').map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
                <select
                  className="form-select"
                  value={formProdCat}
                  onChange={(e) => setFormProdCat(e.target.value as ProductCategory)}
                >
                  {CATEGORY_TABS.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <input
                  className="form-input"
                  type="number"
                  placeholder="Price (INR)"
                  value={formPriceInr}
                  onChange={(e) => setFormPriceInr(e.target.value)}
                />
                <input
                  className="form-input"
                  type="number"
                  placeholder="Price (USD)"
                  value={formPriceUsd}
                  onChange={(e) => setFormPriceUsd(e.target.value)}
                />
                <input
                  className="form-input"
                  style={{ gridColumn: '1 / -1' }}
                  placeholder="Affiliate URL (https://...)"
                  value={formUrl}
                  onChange={(e) => setFormUrl(e.target.value)}
                  required
                />
                <input
                  className="form-input"
                  style={{ gridColumn: '1 / -1' }}
                  placeholder="Short note"
                  value={formNote}
                  onChange={(e) => setFormNote(e.target.value)}
                />
              </div>
              <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                <button type="submit" className="btn-primary" style={{ padding: '8px 16px', fontSize: '0.84rem' }}>
                  {editingId ? 'Save Changes' : 'Add Product'}
                </button>
                {editingId && (
                  <button type="button" className="btn-outline" style={{ padding: '8px 14px', fontSize: '0.84rem' }} onClick={resetForm}>
                    Cancel
                  </button>
                )}
              </div>
            </form>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <strong style={{ fontSize: '0.88rem' }}>{products.length} Items</strong>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="btn-outline"
                  style={{ padding: '6px 11px', fontSize: '0.78rem' }}
                  onClick={() => {
                    navigator.clipboard?.writeText(JSON.stringify(products, null, 2));
                    setCopiedJson(true);
                    setTimeout(() => setCopiedJson(false), 1800);
                  }}
                >
                  <Copy size={13} /> {copiedJson ? 'Copied!' : 'Export JSON'}
                </button>
                <button
                  type="button"
                  className="btn-outline"
                  style={{ padding: '6px 11px', fontSize: '0.78rem' }}
                  onClick={onResetDefaults}
                >
                  <RotateCcw size={13} /> Reset
                </button>
              </div>
            </div>

            <div style={{ display: 'grid', gap: 8 }}>
              {products.map((p) => (
                <div
                  key={p.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 10,
                    padding: '9px 12px',
                    borderRadius: 10,
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>{p.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--ink-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {p.merchant} · {p.affiliateUrl}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                    <Button
                      variant="outline"
                      size="sm"
                      iconOnly
                      aria-label={`Edit ${p.name}`}
                      onClick={() => startEdit(p)}
                    >
                      <Edit3 size={14} aria-hidden />
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      iconOnly
                      aria-label={`Delete ${p.name}`}
                      onClick={() => onSaveProducts(products.filter((x) => x.id !== p.id))}
                    >
                      <Trash2 size={14} aria-hidden />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
      </Card>
    </div>
  );
};
