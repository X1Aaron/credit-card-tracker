import { useState, useRef, useEffect } from 'react';
import EmojiPicker, { type EmojiClickData, Theme } from 'emoji-picker-react';

interface EmojiPickerFieldProps {
  value: string;
  onChange: (emoji: string) => void;
  id?: string;
}

export function EmojiPickerField({ value, onChange, id }: EmojiPickerFieldProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  const handleEmojiClick = (data: EmojiClickData) => {
    onChange(data.emoji);
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="emoji-picker-field">
      <button
        type="button"
        id={id}
        className="emoji-picker-trigger"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="true"
      >
        <span className="emoji-picker-trigger-emoji" role="img" aria-hidden>
          {value || '💳'}
        </span>
        <span className="emoji-picker-trigger-label">Choose emoji</span>
      </button>
      {open && (
        <div className="emoji-picker-dropdown">
          <EmojiPicker
            theme={Theme.DARK}
            onEmojiClick={handleEmojiClick}
            width="100%"
            height={360}
            searchPlaceHolder="Search emoji..."
          />
        </div>
      )}
    </div>
  );
}
