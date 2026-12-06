"use client";

import { FormEvent, RefObject, useEffect } from "react";
import { Delete, Keyboard } from "lucide-react";

type Props = {
  value: string;
  onChange: (value: string) => void;
  onScan: (barcode: string) => void;
  inputRef: RefObject<HTMLInputElement | null>;
  disabled?: boolean;
};

export default function BarcodeInput({
  value,
  onChange,
  onScan,
  inputRef,
  disabled = false,
}: Props) {
  useEffect(() => {
    if (!disabled) {
      inputRef.current?.focus();
    }
  }, [disabled, inputRef]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!value.trim() || disabled) return;

    onScan(value);
  }

  return (
    <section className="scan-panel manual-barcode-panel">
      <div className="section-heading">
        <div className="icon-box">
          <Keyboard size={22} />
        </div>

        <div>
          <h2>Enter barcode</h2>
          <p>Tap the numbers to add a product.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="barcode-form">
        <label htmlFor="barcode-input">Product barcode</label>

        <div className="barcode-controls">
          <input
            ref={inputRef}
            id="barcode-input"
            type="text"
            inputMode="none"
            autoComplete="off"
            disabled={disabled}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder="Barcode will appear here"
            aria-describedby="barcode-keypad-help"
          />
        </div>

        <div className="barcode-keypad" role="group" aria-label="Barcode number keypad">
          {["7", "8", "9", "4", "5", "6", "1", "2", "3"].map((digit) => (
            <button
              key={digit}
              type="button"
              className="barcode-key"
              disabled={disabled}
              aria-label={`Add digit ${digit}`}
              onClick={() => onChange(`${value}${digit}`)}
            >
              {digit}
            </button>
          ))}
          <button
            type="button"
            className="barcode-key barcode-key--utility"
            disabled={disabled || !value}
            onClick={() => onChange("")}
          >
            Clear
          </button>
          <button
            type="button"
            className="barcode-key"
            disabled={disabled}
            aria-label="Add digit 0"
            onClick={() => onChange(`${value}0`)}
          >
            0
          </button>
          <button
            type="button"
            className="barcode-key barcode-key--utility"
            disabled={disabled || !value}
            aria-label="Delete last digit"
            onClick={() => onChange(value.slice(0, -1))}
          >
            <Delete size={21} />
          </button>
        </div>

        <p id="barcode-keypad-help" className="helper-text">
          Use the keypad, then tap Add item.
        </p>

        <button
          type="submit"
          disabled={disabled || !value.trim()}
          className="primary-button scan-button"
        >
          Add item
        </button>
      </form>
    </section>
  );
}
