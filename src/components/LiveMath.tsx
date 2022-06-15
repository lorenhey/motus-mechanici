import { renderLatexNodes, substituteStatePlaceholders } from '../utils/formatMath';

interface LiveMathProps {
  equation: string;
  state: Record<string, number>;
}

export default function LiveMath({ equation, state }: LiveMathProps) {
  const substituted = substituteStatePlaceholders(equation, state);
  return (
    <div className="equation-block" role="math" aria-label={substituted}>
      {renderLatexNodes(substituted)}
    </div>
  );
}
