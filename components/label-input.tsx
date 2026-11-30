'use client';
import { forwardRef, useId, useImperativeHandle, useRef, useState } from 'react';
import { Plus, Tag, X } from 'lucide-react';
import { labelKey, normalizeLabel, suggestLabels, uniqueLabels } from '@/lib/labels.mjs';

export function ReusableCategory({
  value,
  onChange,
  options,
  maxLength = 100,
  hint,
}: {
  value: string;
  onChange: (value: string) => void;
  options: string[];
  maxLength?: number;
  hint?: string;
}) {
  const id = useId();
  return (
    <div className="label-field">
      <label htmlFor={id}>Category</label>
      <input
        id={id}
        name="category"
        list={id + '-options'}
        value={value}
        required
        maxLength={maxLength}
        onChange={(event) => onChange(event.target.value)}
        onBlur={() =>
          onChange(
            options.find((option) => labelKey(option) === labelKey(value)) || normalizeLabel(value),
          )
        }
        placeholder="Choose a saved category or type a new one"
        aria-describedby={id + '-hint'}
      />
      <datalist id={id + '-options'}>
        {uniqueLabels(options)
          .filter((option) => option.length <= maxLength)
          .map((option) => (
            <option key={labelKey(option)} value={option} />
          ))}
      </datalist>
      <small id={id + '-hint'}>{hint || 'New categories are remembered when you save.'}</small>
    </div>
  );
}

export type TagInputHandle = { commit: () => string[] | null };
type Props = {
  label: string;
  value: string[];
  onChange: (value: string[]) => void;
  suggestions: string[];
  maxTags: number;
  maxLength: number;
  placeholder?: string;
};
export const TagInput = forwardRef<TagInputHandle, Props>(function TagInput(
  {
    label,
    value,
    onChange,
    suggestions,
    maxTags,
    maxLength,
    placeholder = 'Type a tag to find or create it…',
  },
  ref,
) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState(''),
    [focused, setFocused] = useState(false),
    [active, setActive] = useState(-1),
    [error, setError] = useState(''),
    [created, setCreated] = useState<string[]>([]);
  const selected: string[] = uniqueLabels(value);
  const known: string[] = uniqueLabels([...suggestions, ...created, ...value]).filter(
    (option) => option.length <= maxLength,
  );
  const matching: string[] = suggestLabels(known, query, selected);
  const typed = normalizeLabel(query);
  const canCreate =
    typed &&
    typed.length <= maxLength &&
    !known.some((option) => labelKey(option) === labelKey(typed));
  const choices = [
    ...matching.map((text) => ({ text, create: false })),
    ...(canCreate ? [{ text: typed, create: true }] : []),
  ];
  const open = focused && choices.length > 0 && selected.length < maxTags;
  function add(raw: string[], remaining = ''): string[] | null {
    const clean: string[] = uniqueLabels(raw);
    if (clean.some((tag) => tag.length > maxLength)) {
      setError(`Use ${maxLength} characters or fewer per tag.`);
      return null;
    }
    const canonical = clean.map(
      (tag) => known.find((option) => labelKey(option) === labelKey(tag)) || tag,
    );
    const next: string[] = uniqueLabels([...value, ...canonical]);
    if (next.length > maxTags) {
      setError(`You can add up to ${maxTags} tags. Remove one before adding another.`);
      return null;
    }
    onChange(next);
    setCreated((previous) => uniqueLabels([...previous, ...canonical]));
    setQuery(remaining);
    setActive(-1);
    setError('');
    return next;
  }
  function commit() {
    return typed ? add(query.split(/[,\n]+/u)) : selected;
  }
  useImperativeHandle(ref, () => ({ commit }));
  function remove(tag: string) {
    onChange(value.filter((item) => labelKey(item) !== labelKey(tag)));
    setError('');
    input.current?.focus();
  }
  return (
    <div
      className="label-field tag-field"
      ref={root}
      onBlur={(event) => {
        if (root.current?.contains(event.relatedTarget as Node | null)) return;
        commit();
        setFocused(false);
        setActive(-1);
      }}
    >
      <label htmlFor={id}>{label}</label>
      <div className="label-composer" onClick={() => input.current?.focus()}>
        {selected.map((tag) => (
          <span className="label-chip" key={labelKey(tag)}>
            <Tag size={13} aria-hidden="true" />
            <span>{tag}</span>
            <button
              type="button"
              aria-label={'Remove tag ' + tag}
              onClick={(event) => {
                event.stopPropagation();
                remove(tag);
              }}
            >
              <X size={14} aria-hidden="true" />
            </button>
          </span>
        ))}
        <input
          ref={input}
          id={id}
          value={query}
          placeholder={selected.length ? 'Add another tag…' : placeholder}
          autoComplete="off"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={id + '-list'}
          aria-activedescendant={open && active >= 0 ? id + '-option-' + active : undefined}
          aria-describedby={id + '-hint'}
          aria-invalid={!!error}
          onFocus={() => setFocused(true)}
          onChange={(event) => {
            const text = event.target.value;
            setActive(-1);
            setFocused(true);
            setError('');
            if (text.includes(',')) {
              const parts = text.split(',');
              const remaining = parts.pop() || '';
              if (add(parts, remaining) === null) setQuery(text);
            } else setQuery(text);
          }}
          onPaste={(event) => {
            const text = event.clipboardData.getData('text');
            if (/[,\n]/u.test(text)) {
              event.preventDefault();
              const combined = query + text;
              if (add(combined.split(/[,\n]+/u)) === null) setQuery(combined);
            }
          }}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return;
            if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
              event.preventDefault();
              setFocused(true);
              if (choices.length)
                setActive((index) =>
                  index < 0
                    ? event.key === 'ArrowDown'
                      ? 0
                      : choices.length - 1
                    : (index + (event.key === 'ArrowDown' ? 1 : -1) + choices.length) %
                      choices.length,
                );
            } else if (event.key === 'Enter') {
              event.preventDefault();
              if (open && active >= 0) add([choices[active].text]);
              else commit();
            } else if (event.key === 'Escape') {
              setFocused(false);
              setActive(-1);
            } else if (event.key === 'Backspace' && !query && selected.length)
              remove(selected[selected.length - 1]);
          }}
        />
      </div>
      {open && (
        <div
          className="label-suggestions"
          id={id + '-list'}
          role="listbox"
          aria-label={'Suggested ' + label.toLowerCase()}
        >
          {choices.map((option, index) => (
            <button
              type="button"
              role="option"
              aria-selected={index === active}
              id={id + '-option-' + index}
              key={labelKey(option.text)}
              tabIndex={-1}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                add([option.text]);
                input.current?.focus();
              }}
            >
              <span>
                {option.create ? (
                  <Plus size={15} aria-hidden="true" />
                ) : (
                  <Tag size={15} aria-hidden="true" />
                )}
                {option.create ? 'Create “' + option.text + '”' : option.text}
              </span>
              <small>{option.create ? 'New tag' : 'Reuse'}</small>
            </button>
          ))}
        </div>
      )}
      <small id={id + '-hint'}>
        Enter or comma adds a tag. New tags are remembered when you save. {selected.length}/
        {maxTags}
      </small>
      {error && (
        <p className="label-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
});
