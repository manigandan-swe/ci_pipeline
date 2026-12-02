interface SearchBoxProps {
  value: string;
  onChange: (value: string) => void;
}

export function SearchBox({ value, onChange }: SearchBoxProps) {
  return (
    <label>
      Search tasks
      <input
        type="search"
        value={value}
        placeholder="Type to filter..."
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}
