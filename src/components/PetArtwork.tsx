import React, { useState } from 'react';
import { PetCategory, ProductCategory } from '../types';

export const PetIllustration: React.FC<{
  category: PetCategory;
  imageUrl?: string;
  alt?: string;
  accent?: string;
  size?: number;
}> = ({ category, imageUrl, alt, accent = 'var(--color-brand)', size = 64 }) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (imageUrl && !imgFailed) {
    return (
      <img
        src={imageUrl}
        alt={alt || category}
        loading="lazy"
        onError={() => setImgFailed(true)}
        style={{
          width: Math.round(size * 1.28),
          height: size,
          borderRadius: Math.round(size * 0.18),
          objectFit: 'cover',
          objectPosition: 'center 28%',
          flexShrink: 0,
          border: '1px solid var(--border-subtle)',
          backgroundColor: 'var(--bg-muted)',
        }}
      />
    );
  }

  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: Math.round(size * 0.24),
        background: `${accent}16`,
        border: `1.5px solid ${accent}33`,
        display: 'grid',
        placeItems: 'center',
        flexShrink: 0,
      }}
    >
      {category === 'Dog' && (
        <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 64 64" fill="none">
          <ellipse cx="32" cy="34" rx="17" ry="16" stroke={accent} strokeWidth="3" fill="#fff" />
          <circle cx="25" cy="31" r="2.5" fill={accent} />
          <circle cx="39" cy="31" r="2.5" fill={accent} />
          <ellipse cx="32" cy="38" rx="4.2" ry="3" fill={accent} />
        </svg>
      )}
      {category === 'Cat' && (
        <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 64 64" fill="none">
          <path
            d="M15 24L13 10L25 18C27.2 17.3 29.5 17 32 17C34.5 17 36.8 17.3 39 18L51 10L49 24C51 27 52 30.5 52 34C52 44.5 43 52 32 52C21 52 12 44.5 12 34C12 30.5 13 27 15 24Z"
            fill="#fff"
            stroke={accent}
            strokeWidth="3"
          />
          <circle cx="25" cy="32" r="2.5" fill={accent} />
          <circle cx="39" cy="32" r="2.5" fill={accent} />
        </svg>
      )}
      {category === 'Bird' && (
        <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 64 64" fill="none">
          <path
            d="M18 44C18 27 26 16 37 16C43 16 47 20 47 26C47 36 39 46 27 48L14 52L18 44Z"
            fill="#fff"
            stroke={accent}
            strokeWidth="3"
          />
        </svg>
      )}
      {category === 'Small Pet' && (
        <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 64 64" fill="none">
          <ellipse cx="32" cy="39" rx="16" ry="13" stroke={accent} strokeWidth="3" fill="#fff" />
        </svg>
      )}
      {category === 'Aquatic' && (
        <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 64 64" fill="none">
          <path
            d="M44 32C44 32 35 20 24 20C15 20 10 27 10 32C10 37 15 44 24 44C35 44 44 32 44 32Z"
            fill="#fff"
            stroke={accent}
            strokeWidth="3"
          />
        </svg>
      )}
      {category === 'Exotic' && (
        <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 64 64" fill="none">
          <circle cx="32" cy="34" r="15" stroke={accent} strokeWidth="3" fill="#fff" />
          <circle cx="26" cy="31" r="2.5" fill={accent} />
          <circle cx="38" cy="31" r="2.5" fill={accent} />
        </svg>
      )}
    </div>
  );
};

export const FitScoreRing: React.FC<{ score: number; size?: number; label?: string }> = ({
  score,
  size = 62,
  label,
}) => {
  const strokeWidth = size >= 90 ? 7 : 5;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, score));
  const dashOffset = circumference - (clamped / 100) * circumference;
  const tone = score >= 80 ? 'success' : score >= 65 ? 'warning' : 'danger';

  return (
    <div
      className={`fit-ring fit-ring--${tone}`}
      style={{ width: size, height: size }}
      role="img"
      aria-label={label ?? `${score}% fit`}
    >
      <svg width={size} height={size} aria-hidden="true">
        <circle className="fit-ring__track" cx={size / 2} cy={size / 2} r={radius} strokeWidth={strokeWidth} />
        <circle
          className="fit-ring__value"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
        />
      </svg>
      <span className="fit-ring__label" style={{ fontSize: Math.max(12, Math.round(size * 0.22)) }}>
        {score}%
      </span>
    </div>
  );
};

const PRODUCT_CATEGORY_CLASS: Record<ProductCategory, string> = {
  Toys: 'orange',
  'Leashes & Collars': 'teal',
  'Food & Treats': 'brand',
  'Beds & Habitat': 'sky',
  'Grooming & Health': 'pink',
  'Safety & Tech': 'slate',
};

export const productCategoryTone = (category: ProductCategory) => PRODUCT_CATEGORY_CLASS[category];

export const ProductCategoryBadge: React.FC<{ category: ProductCategory }> = ({ category }) => (
  <span className={`tone-badge tone--${PRODUCT_CATEGORY_CLASS[category]}`}>{category}</span>
);
