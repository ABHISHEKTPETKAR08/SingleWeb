/** Wraps each word in a masked span so headlines can be revealed word by word. */
export default function SplitWords({ text, className = '' }) {
  const words = text.split(' ');
  return (
    <span className={className} aria-label={text} role="text">
      {words.map((w, i) => (
        <span className="word" aria-hidden="true" key={`${w}-${i}`}>
          <span>{w}</span>
          {i < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </span>
  );
}
