import { useEffect, useRef, useState } from 'react';
import { Icon } from '../icons';



export type SortValue =
  | 'rec'
  | 'rating-descending'
  | 'price-ascending'
  | 'price-descending'
  | 'newest';

interface SortOption {
  value: SortValue;
  label: string;
}

const SORT_OPTIONS: SortOption[] = [
  { value: 'rec', label: 'Recommended' },
  { value: 'rating-descending', label: 'Highest rated' },
  { value: 'price-ascending', label: 'Price: low to high' },
  { value: 'price-descending', label: 'Price: high to low' },
  // { value: 'newest', label: 'Newest' },
];

interface SortDropdownProps {
  sort?: SortValue;
  defaultSort?: SortValue;
  onChange?: (value: SortValue) => void;
}

export function SortDropdown({
  sort,
  defaultSort = 'rec',
  onChange,
}: SortDropdownProps) {
  const [selectedSort, setSelectedSort] = useState<SortValue>(
    sort ?? defaultSort
  );
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Keep internal value in sync if parent passes a controlled `sort` prop
  useEffect(() => {
    if (sort !== undefined) {
      setSelectedSort(sort);
    }
  }, [sort]);

  const sortLabel =
    SORT_OPTIONS.find((opt) => opt.value === selectedSort)?.label ??
    'Recommended';
  const isActive = selectedSort !== 'rec';

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleSelect = (value: SortValue) => {
    setSelectedSort(value);
    setOpen(false);
    onChange?.(value);
  };

  return (
    <div ref={containerRef} className="relative inline-block flex-none">
      {/* Pill Trigger Button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Sort — now: ${sortLabel}. Tap to change`}
        className={`mb-0.5 inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-[7px] text-[12.5px] font-bold transition-colors ${
          isActive
            ? 'border-[1.5px] border-[var(--wit-navy-800)] bg-[var(--wit-navy-800)] text-white'
            : 'border border-[var(--color-border-strong)] bg-[var(--color-surface)] text-[var(--wit-navy-800)] hover:bg-slate-50'
        }`}
      >
        <Icon
          name="chevron-down"
          size={13}
          color={isActive ? '#fff' : 'var(--wit-navy-600)'}
          className={`transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
        />
        {sortLabel}
      </button>

      {/* Dropdown Menu */}
      {open && (
        <ul
          role="listbox"
          aria-label="Sort options"
          className="absolute right-0 z-50 mt-1.5 w-52 origin-top-right overflow-hidden rounded-2xl border border-slate-200 bg-white py-1.5 shadow-lg ring-1 ring-black/5"
        >
          {SORT_OPTIONS.map((option) => {
            const selected = option.value === selectedSort;
            return (
              <li key={option.value} role="option" aria-selected={selected}>
                <button
                  type="button"
                  onClick={() => handleSelect(option.value)}
                  className={`flex w-full cursor-pointer items-center justify-between px-3.5 py-2.5 text-left text-[13px] transition-colors ${
                    selected
                      ? 'bg-slate-50 font-bold text-[var(--wit-navy-800)]'
                      : 'font-medium text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span>{option.label}</span>
                  {selected && (
                    <span
                      aria-hidden="true"
                      className="text-xs font-bold text-[var(--wit-navy-800)]"
                    >
                      ✓
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}