import { useCallback, useState } from 'react';
import { useTranslation } from '../i18n/useTranslation.js';
import { LOCALES } from '../i18n/translations.js';
import CustomGroceryModal from './CustomGroceryModal.jsx';
import { getFoodIcon } from '../utils/foodIcons.js';
import { formatDateKey } from '../utils/dates.js';

function PencilIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6" />
    </svg>
  );
}

// Grocery List page. Presentational only: App.jsx builds the week's list with
// getWeeklyGroceries (selectors/grocery.js) and passes in the grouped items
// and counts, and owns all saving. Meal-derived items can only be checked off;
// custom items (added here via CustomGroceryModal) can also be edited/deleted.
function GroceryList({
  groups,
  purchaseWeekKey,
  total,
  purchasedCount,
  remaining,
  onTogglePurchased,
  customItems = [],
  customItemError,
  onAddCustomItem,
  onUpdateCustomItem,
  onDeleteCustomItem,
}) {
  const { t, language } = useTranslation();
  const locale = LOCALES[language] ?? LOCALES.en;
  // null = closed, 'new' = adding, otherwise the stored custom item being edited.
  const [modalItem, setModalItem] = useState(null);
  const closeModal = useCallback(() => setModalItem(null), []);

  function handleSaveCustomItem(values) {
    if (modalItem === 'new') {
      onAddCustomItem(values);
    } else {
      onUpdateCustomItem(modalItem.id, values);
    }
    setModalItem(null);
  }

  function handleDeleteCustomItem(item) {
    if (window.confirm(t('Remove “{name}” from your grocery list?', { name: item.name }))) {
      onDeleteCustomItem(item.customId);
    }
  }
  const progress = total === 0 ? 0 : Math.round((purchasedCount / total) * 100);

  return (
    <div className="grocery-page">
      <header className="grocery-header">
        <div>
          <p className="grocery-label">{t('SMART GROCERY LIST')}</p>
          <h1>{t('Grocery List')}</h1>
          <p className="grocery-description">
            {t('Add meals in the Meal Planner to add their ingredients to this list.')}
          </p>
        </div>
        <button
          type="button"
          className="mp-button mp-button-primary grocery-add-button"
          onClick={() => setModalItem('new')}
        >
          <span aria-hidden="true">+</span> {t('Add item')}
        </button>
      </header>

      {customItemError && (
        <p className="mp-error" role="alert">
          {t('Grocery item could not be saved: {error}', { error: customItemError })}
        </p>
      )}

      <section className="shopping-progress" aria-label={t('Shopping progress')}>
        <div className="progress-top">
          <div>
            <p className="progress-label">{t('SHOPPING PROGRESS')}</p>
            <h2>{purchasedCount} {t('of')} {total} {t('items')} {t('purchased')}</h2>
          </div>

          <div className="progress-numbers">
            <div>
              <span>{t('Total')}</span>
              <strong>{total}</strong>
            </div>
            <div>
              <span>{t('Purchased')}</span>
              <strong>{purchasedCount}</strong>
            </div>
            <div>
              <span>{t('Remaining')}</span>
              <strong>{remaining}</strong>
            </div>
          </div>
        </div>

        <div
          className="progress-bar"
          role="progressbar"
          aria-label={t('Grocery items purchased')}
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={purchasedCount}
        >
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
      </section>

      <section className="grocery-section" aria-labelledby="grocery-items-heading">
        <div className="section-header">
          <h2 id="grocery-items-heading">{t('Grocery Items')}</h2>
          <span>{total} {t('items')}</span>
        </div>

        {groups.length === 0 ? (
          <div className="empty-grocery">
            <div className="empty-icon" aria-hidden="true">🛒</div>
            <h3>{t('No groceries needed yet')}</h3>
            <p>{t('Add meals in the Meal Planner, or add your own items with the Add item button.')}</p>
          </div>
        ) : (
          groups.map((group) => (
            <details className="grocery-category" key={group.category} open>
              <summary
                className="grocery-category-summary"
                aria-label={t('{category}, {purchased} of {total} purchased', {
                  category: t(group.category),
                  purchased: group.purchasedCount,
                  total: group.total,
                })}
              >
                <span className="grocery-category-name">{t(group.category)}</span>
                <span className="grocery-category-count" aria-hidden="true">
                  {group.purchasedCount}/{group.total}
                </span>
                <span className="grocery-category-chevron" aria-hidden="true" />
              </summary>

              <ul className="grocery-items">
                {group.items.map((item) => {
                  const isPurchased = item.status === 'purchased';
                  // 'needs-more': checked earlier, but meals added since need more
                  // than was bought. The box shows unchecked so it can be re-ticked.
                  const isNeedsMore = item.status === 'needs-more';

                  return (
                    <li
                      className={`grocery-item${isPurchased ? ' purchased' : ''}${isNeedsMore ? ' needs-more' : ''}${item.isCustom ? ' custom' : ''}`}
                      key={item.key}
                    >
                      {/* Purchases are recorded per week, keyed by that week's Monday. */}
                      <input
                        className="purchase-check"
                        type="checkbox"
                        checked={isPurchased}
                        aria-label={t(
                          isPurchased ? 'Mark {name} as not purchased' : 'Mark {name} as purchased',
                          { name: item.name }
                        )}
                        onChange={() => onTogglePurchased(purchaseWeekKey, item)}
                      />

                      <span className="grocery-item-icon" aria-hidden="true">
                        {getFoodIcon(item.name, item.category)}
                      </span>

                      <div className="grocery-item-info">
                        <strong>{item.name}</strong>
                        {item.quantity && <span>{item.quantity}</span>}
                        {item.isCustom ? (
                          <span className="grocery-custom-tag">{t('Added by you')}</span>
                        ) : (
                          <>
                            <span className="grocery-source-label">{t('Needed for')}:</span>
                            <ul
                              className="grocery-source-list"
                              aria-label={t('Planned meals requiring {name}', { name: item.name })}
                            >
                              {item.sources.map((source) => (
                                <li key={`${source.mealId}-${source.category}`}>
                                  {source.mealName} — {t(source.category)} ({formatDateKey(source.date, locale)})
                                </li>
                              ))}
                            </ul>
                          </>
                        )}
                        {item.isCustom && (
                          <div className="grocery-custom-actions">
                            <button
                              type="button"
                              className="grocery-icon-button"
                              aria-label={t('Edit {name}', { name: item.name })}
                              onClick={() =>
                                // Edit the stored record (raw quantity text), not the
                                // display item, whose quantity has been reformatted.
                                setModalItem(
                                  customItems.find((custom) => custom.id === item.customId) ?? null
                                )
                              }
                            >
                              <PencilIcon /> {t('Edit')}
                            </button>
                            <button
                              type="button"
                              className="grocery-icon-button grocery-icon-button-danger"
                              aria-label={t('Delete {name}', { name: item.name })}
                              onClick={() => handleDeleteCustomItem(item)}
                            >
                              <TrashIcon /> {t('Delete')}
                            </button>
                          </div>
                        )}
                      </div>

                      <span
                        className={`grocery-status ${
                          isPurchased
                            ? 'status-purchased'
                            : isNeedsMore
                              ? 'status-needs-more'
                              : 'status-needed'
                        }`}
                      >
                        {isPurchased
                          ? t('Purchased')
                          : isNeedsMore
                            ? t('Needs more')
                            : t('To buy')}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </details>
          ))
        )}
      </section>

      {modalItem && (
        <CustomGroceryModal
          item={modalItem === 'new' ? null : modalItem}
          onSave={handleSaveCustomItem}
          onClose={closeModal}
        />
      )}
    </div>
  );
}

export default GroceryList;
