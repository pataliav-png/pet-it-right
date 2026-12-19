import { Currency } from '../../types';
import { cx } from './cx';

interface CurrencyToggleProps {
  value: Currency;
  onChange: (c: Currency) => void;
  /** Show "₹ INR" / "$ USD" instead of just the symbols. */
  labelled?: boolean;
  className?: string;
}

export function CurrencyToggle({ value, onChange, labelled, className }: CurrencyToggleProps) {
  const options: Array<[Currency, string, string]> = [
    ['INR', '₹', 'Indian rupees'],
    ['USD', '$', 'US dollars'],
  ];
  return (
    <div className={cx('currency-toggle', className)} role="group" aria-label="Display prices in">
      {options.map(([code, symbol, name]) => (
        <button
          key={code}
          type="button"
          className={cx('currency-btn', value === code && 'active')}
          aria-pressed={value === code}
          aria-label={labelled ? undefined : name}
          onClick={() => onChange(code)}
        >
          {labelled ? `${symbol} ${code}` : symbol}
        </button>
      ))}
    </div>
  );
}
