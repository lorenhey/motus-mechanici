import React from 'react';

const SYMBOL_MAP: Record<string, string> = {
  theta: 'θ',
  phi: 'φ',
  omega: 'ω',
  pi: 'π',
  le: '≤',
  ge: '≥',
  times: '×',
  cdot: '·',
  pm: '±',
  alpha: 'α',
  beta: 'β',
  gamma: 'γ',
  delta: 'Δ',
};

const FUNCTION_COMMANDS = new Set(['cos', 'sin', 'tan', 'atan', 'log', 'ln', 'exp']);

export function substituteStatePlaceholders(
  template: string,
  state: Record<string, number>
): string {
  return template.replace(/\{\{([a-zA-Z0-9_]+)\}\}/g, (_match, key: string) => {
    const val = state[key];
    if (val === undefined || Number.isNaN(val)) return key;
    return Number.isInteger(val) ? String(val) : val.toFixed(2);
  });
}

function readBracedGroup(src: string, start: number): { content: string; nextIndex: number } {
  if (src[start] !== '{') {
    return { content: src[start] ?? '', nextIndex: start + 1 };
  }
  let depth = 0;
  let i = start;
  while (i < src.length) {
    if (src[i] === '{') depth++;
    else if (src[i] === '}') {
      depth--;
      if (depth === 0) {
        return { content: src.slice(start + 1, i), nextIndex: i + 1 };
      }
    }
    i++;
  }
  return { content: src.slice(start + 1), nextIndex: src.length };
}

function skipSpaces(src: string, index: number): number {
  let i = index;
  while (i < src.length && src[i] === ' ') i++;
  return i;
}

export function renderLatexNodes(src: string, keyPrefix = 'm'): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  let i = 0;
  let k = 0;

  while (i < src.length) {
    const ch = src[i];

    if (ch === '\\') {
      let j = i + 1;
      while (j < src.length && /[a-zA-Z]/.test(src[j])) j++;
      const cmd = src.slice(i + 1, j);
      i = j;

      if (cmd === 'frac') {
        i = skipSpaces(src, i);
        const num = readBracedGroup(src, i);
        i = skipSpaces(src, num.nextIndex);
        const den = readBracedGroup(src, i);
        i = den.nextIndex;
        nodes.push(
          <span className="math-frac" key={`${keyPrefix}-${k++}`}>
            <span className="math-frac-num">{renderLatexNodes(num.content, `${keyPrefix}-n${k}`)}</span>
            <span className="math-frac-den">{renderLatexNodes(den.content, `${keyPrefix}-d${k}`)}</span>
          </span>
        );
        continue;
      }

      if (cmd === 'sqrt') {
        i = skipSpaces(src, i);
        const body = readBracedGroup(src, i);
        i = body.nextIndex;
        nodes.push(
          <span className="math-sqrt" key={`${keyPrefix}-${k++}`}>
            <svg
              className="math-sqrt-sign"
              viewBox="0 0 12 20"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M 1 11.5 L 4.5 18.5 L 11 0.8 L 12 0.8"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinejoin="miter"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            <span className="math-sqrt-body">{renderLatexNodes(body.content, `${keyPrefix}-r${k}`)}</span>
          </span>
        );
        continue;
      }

      if (cmd === 'text') {
        i = skipSpaces(src, i);
        const body = readBracedGroup(src, i);
        i = body.nextIndex;
        nodes.push(
          <span className="math-text" key={`${keyPrefix}-${k++}`}>
            {body.content}
          </span>
        );
        continue;
      }

      if (cmd === 'vec') {
        i = skipSpaces(src, i);
        const body = readBracedGroup(src, i);
        i = body.nextIndex;
        nodes.push(
          <span className="math-vec" key={`${keyPrefix}-${k++}`}>
            {renderLatexNodes(body.content, `${keyPrefix}-v${k}`)}
          </span>
        );
        continue;
      }

      if (FUNCTION_COMMANDS.has(cmd)) {
        nodes.push(
          <span className="math-fn" key={`${keyPrefix}-${k++}`}>
            {cmd}
          </span>
        );
        continue;
      }

      if (SYMBOL_MAP[cmd]) {
        nodes.push(
          <span className="math-sym" key={`${keyPrefix}-${k++}`}>
            {SYMBOL_MAP[cmd]}
          </span>
        );
        continue;
      }

      // Fallback for unknown command
      nodes.push(<React.Fragment key={`${keyPrefix}-${k++}`}>{cmd}</React.Fragment>);
      continue;
    }

    if (ch === '_' || ch === '^') {
      const isSub = ch === '_';
      i++;
      const group = readBracedGroup(src, i);
      i = group.nextIndex;
      const inner = renderLatexNodes(group.content, `${keyPrefix}-s${k}`);
      nodes.push(
        isSub ? (
          <sub key={`${keyPrefix}-${k++}`}>{inner}</sub>
        ) : (
          <sup key={`${keyPrefix}-${k++}`}>{inner}</sup>
        )
      );
      continue;
    }

    if (ch === '{') {
      const group = readBracedGroup(src, i);
      i = group.nextIndex;
      nodes.push(
        <React.Fragment key={`${keyPrefix}-${k++}`}>
          {renderLatexNodes(group.content, `${keyPrefix}-g${k}`)}
        </React.Fragment>
      );
      continue;
    }

    // Collect plain run up to next special token
    let j = i;
    while (j < src.length && !'\\_^{}'.includes(src[j])) j++;
    const segment = src.slice(i, j);
    i = j;

    // Style single-letter latin variables in italic while keeping operators/numbers roman
    const parts = segment.split(/([a-zA-Z]+)/);
    for (const part of parts) {
      if (!part) continue;
      if (/^[a-zA-Z]$/.test(part)) {
        nodes.push(<var key={`${keyPrefix}-${k++}`}>{part}</var>);
      } else {
        nodes.push(<React.Fragment key={`${keyPrefix}-${k++}`}>{part}</React.Fragment>);
      }
    }
  }

  return nodes;
}
