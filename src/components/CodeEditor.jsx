import { useEffect, useMemo, useRef, useState } from 'react';
import { useInView } from '../hooks/useInView';
import { prefersReducedMotion } from '../hooks/useReducedMotion';

// Each line is a list of [tokenClass, text] pairs for lightweight highlighting.
const CODE = [
  [['k', 'import'], ['p', ' { '], ['v', 'useState'], ['p', ' } '], ['k', 'from'], ['s', " 'react'"], ['p', ';']],
  [],
  [['k', 'export default function'], ['f', ' Launch'], ['p', '() {']],
  [['p', '  '], ['k', 'const'], ['p', ' ['], ['v', 'live'], ['p', ', '], ['v', 'setLive'], ['p', '] = '], ['f', 'useState'], ['p', '('], ['n', 'false'], ['p', ');']],
  [],
  [['p', '  '], ['k', 'return'], ['p', ' (']],
  [['p', '    <'], ['t', 'main'], ['a', ' className'], ['p', '='], ['s', '"edge"'], ['p', '>']],
  [['p', '      <'], ['t', 'h1'], ['p', '>'], ['x', 'From Code to Cloud.'], ['p', '</'], ['t', 'h1'], ['p', '>']],
  [['p', '      <'], ['t', 'button'], ['a', ' onClick'], ['p', '={() => '], ['f', 'setLive'], ['p', '('], ['n', 'true'], ['p', ')}>']],
  [['p', '        {'], ['v', 'live'], ['p', ' ? '], ['s', "'Deployed ✓'"], ['p', ' : '], ['s', "'Ship it'"], ['p', '}']],
  [['p', '      </'], ['t', 'button'], ['p', '>']],
  [['p', '    </'], ['t', 'main'], ['p', '>']],
  [['p', '  );']],
  [['p', '}']],
];

const TERMINAL = ['$ npm run dev', '  VITE ready · Local: http://localhost:5173/', '$ git add . && git commit -m "feat: launch"'];

export default function CodeEditor() {
  const ref = useRef(null);
  const inView = useInView(ref, { rootMargin: '-15% 0px' });
  // Character offset at which each line starts (each newline counts as one).
  const { starts, total } = useMemo(() => {
    const st = [];
    let acc = 0;
    for (const line of CODE) {
      st.push(acc);
      acc += line.reduce((m, [, t]) => m + t.length, 0) + 1;
    }
    return { starts: st, total: acc };
  }, []);
  const [typed, setTyped] = useState(() => (prefersReducedMotion() ? total : 0));
  const done = typed >= total;

  useEffect(() => {
    if (!inView || done) return undefined;
    const id = setInterval(() => setTyped((t) => Math.min(total, t + 2)), 28);
    return () => clearInterval(id);
  }, [inView, done, total]);

  let caretLine = 0;
  starts.forEach((st, i) => {
    if (typed > st) caretLine = i;
  });

  const lines = CODE.map((line, li) => {
    let budget = Math.max(0, typed - starts[li]);
    const visible = li <= caretLine;
    const parts = [];
    for (let ti = 0; ti < line.length && budget > 0; ti++) {
      const [cls, text] = line[ti];
      const slice = text.slice(0, budget);
      budget -= slice.length;
      parts.push(
        <span key={ti} className={`tok-${cls}`}>
          {slice}
        </span>,
      );
    }
    return (
      <div className="code-line" key={li} style={{ visibility: visible ? 'visible' : 'hidden' }}>
        <span className="line-no">{li + 1}</span>
        <span className="line-code">
          {parts}
          {li === caretLine && <span className="caret" aria-hidden="true" />}
        </span>
      </div>
    );
  });

  return (
    <div className="editor" ref={ref}>
      <div className="editor-bar">
        <span className="dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="editor-tab mono">Launch.jsx</span>
        <span className="editor-branch mono">main</span>
      </div>
      <pre className="editor-body mono" aria-label="Example React component being typed">
        <code>{lines}</code>
      </pre>
      <div className={`editor-terminal mono ${done ? 'is-done' : ''}`} aria-hidden={!done}>
        {TERMINAL.map((t, i) => (
          <div key={t} style={{ transitionDelay: `${i * 0.35}s` }}>
            {t}
          </div>
        ))}
      </div>
    </div>
  );
}
