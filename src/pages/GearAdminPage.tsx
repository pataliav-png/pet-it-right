import { GearManager } from '../components/GearManager';
import { Callout, SectionHeader } from '../components/ui';
import { AffiliateProduct } from '../types';
import { usePageTitle } from '../utils/usePageTitle';

interface GearAdminPageProps {
  products: AffiliateProduct[];
  amazonTag: string;
  onChangeAmazonTag: (tag: string) => void;
  onSaveProducts: (p: AffiliateProduct[]) => void;
  onResetDefaults: () => void;
}

/** Not linked from the site. Changes are saved in this browser only. */
export default function GearAdminPage(props: GearAdminPageProps) {
  usePageTitle('Manage gear links');
  return (
    <div className="page fade-in">
      <SectionHeader
        as="h1"
        eyebrow="Owner tools"
        title="Manage gear & affiliate links"
        description="Set your Amazon Associates tag and add, edit or remove products in the shop."
      />
      <Callout tone="info" title="Saved in this browser only">
        Changes here are stored on this device. Use “Export JSON” and paste the result into
        src/data/products.ts to publish them for every visitor.
      </Callout>
      <GearManager {...props} />
    </div>
  );
}
