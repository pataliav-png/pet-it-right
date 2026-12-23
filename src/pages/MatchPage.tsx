import { useSearchParams } from 'react-router';
import { HowItWorks } from '../components/HowItWorks';
import { QuizFlow } from '../components/quiz/QuizFlow';
import { QuizResults } from '../components/quiz/QuizResults';
import { Currency, PetMatchResult, QuizAnswers } from '../types';
import { usePageTitle } from '../utils/usePageTitle';

interface MatchPageProps {
  userName?: string;
  answers: QuizAnswers;
  onChangeAnswers: (a: QuizAnswers) => void;
  currency: Currency;
  matchResults: PetMatchResult[];
  onComplete: () => void;
  onCompare: (petIds: string[]) => void;
}

/** /match shows the quiz; /match?view=results shows results (so Back returns to them). */
export default function MatchPage({
  userName,
  answers,
  onChangeAnswers,
  currency,
  matchResults,
  onComplete,
  onCompare,
}: MatchPageProps) {
  const [params, setParams] = useSearchParams();
  const showResults = params.get('view') === 'results';
  usePageTitle(
    showResults ? 'Your pet matches' : 'Which pet do you deserve?',
    'A 30-second quiz that checks your home, schedule and budget against every pet.'
  );

  return (
    <div className="page match-page">
      {showResults ? (
        <QuizResults
          results={matchResults}
          currency={currency}
          userName={userName}
          onRetake={() => setParams({})}
          onCompare={onCompare}
        />
      ) : (
        <>
        <QuizFlow
          answers={answers}
          onChangeAnswers={onChangeAnswers}
          currency={currency}
          onFinish={() => {
            onComplete();
            setParams({ view: 'results' });
            window.scrollTo({ top: 0 });
          }}
        />
        <HowItWorks answers={answers} onChangeAnswers={onChangeAnswers} />
        </>
      )}
    </div>
  );
}
