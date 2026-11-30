import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

function getMenuPosition(anchor, optionCount) {
  const bounds = anchor.getBoundingClientRect();
  const spaceBelow = window.innerHeight - bounds.bottom - 8;
  const spaceAbove = bounds.top - 8;
  const estimatedHeight = Math.min(optionCount * 34, 220);
  const opensAbove = spaceBelow < estimatedHeight && spaceAbove > spaceBelow;
  const maxHeight = Math.max(60, Math.min(220, opensAbove ? spaceAbove : spaceBelow));
  const width = Math.min(bounds.width, window.innerWidth - 16);

  return {
    left: Math.max(8, Math.min(bounds.left, window.innerWidth - width - 8)),
    top: opensAbove ? undefined : bounds.bottom + 4,
    bottom: opensAbove ? window.innerHeight - bounds.top + 4 : undefined,
    width,
    maxHeight,
  };
}

function SelectMenu({
  id,
  value,
  options,
  onChange,
  className = '',
  required = false,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(() =>
    Math.max(0, options.findIndex((option) => option.value === value && !option.disabled))
  );
  const [position, setPosition] = useState(null);
  const anchorRef = useRef(null);
  const menuRef = useRef(null);
  const selectedIndex = options.findIndex((option) => option.value === value);
  const selectedOption = options[selectedIndex];
  const menuId = `${id}-options`;

  useLayoutEffect(() => {
    if (isOpen && anchorRef.current) {
      setPosition(getMenuPosition(anchorRef.current, options.length));
    }
  }, [isOpen, options.length]);

  useEffect(() => {
    if (!isOpen) return undefined;

    function handlePointerDown(event) {
      if (
        !anchorRef.current?.contains(event.target) &&
        !menuRef.current?.contains(event.target)
      ) {
        setIsOpen(false);
      }
    }

    function closeOnViewportChange() {
      setIsOpen(false);
    }

    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('resize', closeOnViewportChange);
    window.addEventListener('scroll', closeOnViewportChange, true);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('resize', closeOnViewportChange);
      window.removeEventListener('scroll', closeOnViewportChange, true);
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      menuRef.current
        ?.querySelector(`[data-option-index="${activeIndex}"]`)
        ?.scrollIntoView({ block: 'nearest' });
    }
  }, [activeIndex, isOpen]);

  function openMenu(index = selectedIndex) {
    const firstEnabled = options.findIndex((option) => !option.disabled);
    const nextIndex = index >= 0 && !options[index]?.disabled ? index : firstEnabled;
    setActiveIndex(nextIndex);
    setIsOpen(true);
  }

  function moveActiveIndex(direction) {
    let nextIndex = activeIndex;
    for (let count = 0; count < options.length; count += 1) {
      nextIndex = (nextIndex + direction + options.length) % options.length;
      if (!options[nextIndex].disabled) {
        setActiveIndex(nextIndex);
        return;
      }
    }
  }

  function handleKeyDown(event) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!isOpen) {
        openMenu();
      } else {
        moveActiveIndex(event.key === 'ArrowDown' ? 1 : -1);
      }
    } else if (event.key === 'Home' && isOpen) {
      event.preventDefault();
      setActiveIndex(options.findIndex((option) => !option.disabled));
    } else if (event.key === 'End' && isOpen) {
      event.preventDefault();
      setActiveIndex(options.findLastIndex((option) => !option.disabled));
    } else if ((event.key === 'Enter' || event.key === ' ') && isOpen) {
      event.preventDefault();
      const option = options[activeIndex];
      if (option && !option.disabled) {
        onChange(option.value);
        setIsOpen(false);
      }
    } else if (event.key === 'Escape' && isOpen) {
      event.preventDefault();
      setIsOpen(false);
    }
  }

  return (
    <>
      <button
        ref={anchorRef}
        id={id}
        className={`select-menu-trigger ${className}`}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={menuId}
        aria-activedescendant={isOpen ? `${menuId}-${activeIndex}` : undefined}
        aria-required={required || undefined}
        onClick={() => (isOpen ? setIsOpen(false) : openMenu())}
        onKeyDown={handleKeyDown}
      >
        <span className="select-menu-value">{selectedOption?.label ?? ''}</span>
        <svg className="select-menu-chevron" viewBox="0 0 16 16" aria-hidden="true">
          <path d="m3.5 6 4.5 4 4.5-4" />
        </svg>
      </button>
      {isOpen && position && createPortal(
        <div
          ref={menuRef}
          id={menuId}
          className="select-menu-popup"
          role="listbox"
          style={position}
        >
          {options.map((option, index) => (
            <button
              key={`${option.value}-${index}`}
              id={`${menuId}-${index}`}
              data-option-index={index}
              className={`select-menu-option${index === selectedIndex ? ' is-selected' : ''}${index === activeIndex ? ' is-active' : ''}`}
              type="button"
              role="option"
              aria-selected={index === selectedIndex}
              disabled={option.disabled}
              onMouseEnter={() => !option.disabled && setActiveIndex(index)}
              onClick={() => {
                onChange(option.value);
                setIsOpen(false);
                anchorRef.current?.focus();
              }}
            >
              {option.label}
            </button>
          ))}
        </div>,
        document.body
      )}
    </>
  );
}

export default SelectMenu;
