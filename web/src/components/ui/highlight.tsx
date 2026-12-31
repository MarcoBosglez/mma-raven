// Shows text from the dictionaries with the parts between ** and ** in bold yellow.
export function Highlight({ text }: { text: string }) {
  return (
    <>
      {text.split(/\*\*(.+?)\*\*/).map((part, i) =>
        i % 2 === 1 ? (
          <strong key={i} className="font-bold text-eye">
            {part}
          </strong>
        ) : (
          part
        ),
      )}
    </>
  );
}
