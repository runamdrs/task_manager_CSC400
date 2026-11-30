import { useEffect, useRef, useState } from 'react';
import { useTranslation } from '../i18n/useTranslation.js';

/**
 * Popup for adding or editing a grocery item the user enters themselves.
 * `item` is the stored custom item when editing, or null when adding. Only
 * collects and trims the values; GroceryList/App.jsx do the saving.
 */
function CustomGroceryModal({ item, onSave, onClose }) {
  const { t } = useTranslation();
  const [name, setName] = useState(item?.name ?? '');
  const [quantity, setQuantity] = useState(item?.quantity ?? '');
  const [error, setError] = useState('');
  const nameInputRef = useRef(null);

  // While open: focus the name field, stop the page behind from scrolling,
  // and close on Escape. The cleanup restores the previous body overflow.
  useEffect(() => {
    nameInputRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    function handleKeyDown(event) {
      if (event.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  function handleSubmit(event) {
    event.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError(t('Please enter an item name.'));
      nameInputRef.current?.focus();
      return;
    }
    onSave({ name: trimmedName, quantity: quantity.trim() });
  }

  return (
    <div
      className="mp-modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        // Close only when the press starts on the backdrop itself, so dragging
        // a text selection out of the dialog does not close it.
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="mp-modal custom-grocery-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="custom-grocery-modal-title"
      >
        <header className="mp-modal-header">
          <div>
            <p className="mp-eyebrow">{t('YOUR SHOPPING LIST')}</p>
            <h2 id="custom-grocery-modal-title">
              {item ? t('Edit grocery item') : t('Add grocery item')}
            </h2>
          </div>
          <button
            type="button"
            className="mp-icon-button"
            aria-label={t('Close dialog')}
            onClick={onClose}
          >
            <span aria-hidden="true">×</span>
          </button>
        </header>

        <form className="mp-meal-form" noValidate onSubmit={handleSubmit}>
          <label className="mp-form-field">
            <span>{t('Item name')} <span className="mp-required">*</span></span>
            <input
              ref={nameInputRef}
              type="text"
              value={name}
              maxLength={80}
              placeholder={t('e.g. Paper towels')}
              aria-invalid={Boolean(error)}
              onChange={(event) => {
                setName(event.target.value);
                if (error) setError('');
              }}
            />
          </label>

          <label className="mp-form-field">
            <span>
              {t('Quantity')}{' '}
              <span className="mp-field-hint-inline">{t('(optional)')}</span>
            </span>
            <input
              type="text"
              value={quantity}
              maxLength={40}
              placeholder={t('e.g. 2 lb')}
              onChange={(event) => setQuantity(event.target.value)}
            />
          </label>

          <p className="mp-field-hint">
            {t('The aisle is picked automatically from the name. Once you mark it purchased, it is removed when the week ends.')}
          </p>

          {error && <p className="mp-error" role="alert">{error}</p>}

          <div className="mp-modal-actions">
            <button type="button" className="mp-button mp-button-secondary" onClick={onClose}>
              {t('Cancel')}
            </button>
            <button type="submit" className="mp-button mp-button-primary">
              {item ? t('Save Changes') : t('Add item')}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default CustomGroceryModal;
