export function RelevanceNote({ text }: { text?: string | null }) {
  if (!text) return null;
  return (
    <p className="ml-auto w-fit max-w-64 rounded-lg border-r-2 border-forest-600 bg-forest-50 px-3 py-2 text-right text-xs leading-relaxed font-medium text-forest-800">
      {text}
    </p>
  );
}
