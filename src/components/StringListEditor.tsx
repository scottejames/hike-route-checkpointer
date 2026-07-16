// A list of free-text strings the user can add to/edit/remove — the same editing
// behaviour repeats across several Event tabs (kit lists, staff instructions, safety
// procedures), so it's shared here rather than copy-pasted per tab (CODING_GUIDELINES
// §1: DRY is about knowledge, and "editable string list" is genuinely the same
// knowledge each time, not superficially similar code).
interface StringListEditorProps {
  label: string;
  items: string[];
  onChange: (items: string[]) => void;
}

export function StringListEditor({ label, items, onChange }: StringListEditorProps) {
  function updateItem(index: number, value: string) {
    onChange(items.map((item, itemIndex) => (itemIndex === index ? value : item)));
  }

  function removeItem(index: number) {
    onChange(items.filter((_, itemIndex) => itemIndex !== index));
  }

  function addItem() {
    onChange([...items, '']);
  }

  return (
    <div className="field-group string-list-editor">
      <span>{label}</span>
      {items.map((item, index) => (
        <div key={index} className="string-list-row">
          <input type="text" value={item} onChange={(event) => updateItem(index, event.target.value)} />
          <button type="button" className="icon-button" aria-label={`Remove ${label} item ${index + 1}`} onClick={() => removeItem(index)}>
            ×
          </button>
        </div>
      ))}
      <button type="button" onClick={addItem}>
        Add {label.toLowerCase()} item
      </button>
    </div>
  );
}
