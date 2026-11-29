import Counter from './Counter';
import { NOT_AVAILABLE } from '../utils/performance';

/** Shows a real metric; renders "Not available" when the value is null. */
export default function MetricCard({ label, hint, value, unit = 'ms', rating, pending = 'Not available' }) {
  let content;
  if (value == null) {
    content = <span className="metric-na">{pending || NOT_AVAILABLE}</span>;
  } else if (unit === 'ms' && value >= 1000) {
    content = <Counter value={value / 1000} decimals={2} suffix=" s" />;
  } else if (unit === 'ms') {
    content = <Counter value={value} suffix=" ms" />;
  } else if (unit === 'cls') {
    content = <Counter value={value} decimals={3} />;
  } else {
    content = <Counter value={value} suffix={unit ? ` ${unit}` : ''} />;
  }
  return (
    <div className={`metric ${rating ? `rating-${rating}` : ''}`}>
      <span className="metric-label mono">{label}</span>
      <span className="metric-value">{content}</span>
      <span className="metric-hint">
        {rating && <i className="rating-dot" aria-hidden="true" />}
        {rating ? rating.replace('-', ' ') : hint}
      </span>
    </div>
  );
}
