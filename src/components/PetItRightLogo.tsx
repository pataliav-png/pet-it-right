import React from 'react';

interface PetItRightLogoProps {
  variant?: 'header' | 'footer' | 'display';
}

/**
 * Wordmark: "Pet" and "Right" in the bold display sans, "It" in an italic serif.
 * Text-only, so it stays crisp at every size. Colours come from tokens.
 */
export const PetItRightLogo: React.FC<PetItRightLogoProps> = ({ variant = 'header' }) => (
  <span className={`logo logo--${variant}`}>
    <span className="logo__word">
      Pet <span className="logo__it">It</span> Right
    </span>
  </span>
);
