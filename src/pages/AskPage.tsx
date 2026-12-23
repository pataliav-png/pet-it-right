import { AskSection } from '../components/ask/AskSection';
import { usePageTitle } from '../utils/usePageTitle';

export default function AskPage() {
  usePageTitle('Ask a question', 'Ask our AI assistant about pet care, costs and choosing the right pet.');
  return (
    <div className="page">
      <AskSection />
    </div>
  );
}
