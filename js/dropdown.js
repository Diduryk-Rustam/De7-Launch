/**
 * Стилізований випадний список поверх звичайного <select>.
 * Сам <select> лишається джерелом значення (його приховано), тож решта коду
 * слухає звичайну подію 'change'. Підтримує мишу й клавіатуру (↑ ↓ Enter Esc Home End).
 */
class Dropdown {
  constructor(select) {
    this.select = select;
    this.activeIndex = select.selectedIndex;

    this.root = document.createElement('div');
    this.root.className = 'dropdown';

    this.button = document.createElement('button');
    this.button.type = 'button';
    this.button.className = 'dropdown-button';
    this.button.setAttribute('aria-haspopup', 'listbox');
    this.button.setAttribute('aria-expanded', 'false');

    this.list = document.createElement('ul');
    this.list.className = 'dropdown-list';
    this.list.setAttribute('role', 'listbox');
    this.list.tabIndex = -1;
    this.list.id = `${select.id}-list`;
    this.button.setAttribute('aria-controls', this.list.id);

    select.classList.add('visually-hidden');
    select.tabIndex = -1;
    select.setAttribute('aria-hidden', 'true');
    select.after(this.root);
    this.root.append(this.button, this.list);

    this.button.addEventListener('click', () => (this.isOpen ? this.close() : this.open()));
    this.button.addEventListener('keydown', (event) => this.onKeydown(event));
    this.list.addEventListener('keydown', (event) => this.onKeydown(event));
    this.list.addEventListener('click', (event) => {
      const option = event.target.closest('[role="option"]');
      if (option) this.choose(Number(option.dataset.index));
    });
    document.addEventListener('click', (event) => {
      if (!this.root.contains(event.target)) this.close();
    });

    this.refresh();
  }

  get isOpen() {
    return this.root.classList.contains('dropdown--open');
  }

  /** Перебудовує пункти з <select> — викликаємо після зміни мови. */
  refresh() {
    this.list.replaceChildren();
    [...this.select.options].forEach((option, index) => {
      const item = document.createElement('li');
      item.setAttribute('role', 'option');
      item.id = `${this.list.id}-${index}`;
      item.dataset.index = index;
      item.textContent = option.textContent;
      item.setAttribute('aria-selected', String(index === this.select.selectedIndex));
      this.list.append(item);
    });
    this.button.textContent = this.select.options[this.select.selectedIndex].textContent;
    this.button.setAttribute('aria-label', `${this.select.getAttribute('aria-label') || ''}: ${this.button.textContent}`);
    this.highlight(this.activeIndex);
  }

  set disabled(value) {
    this.button.disabled = value;
  }

  open() {
    this.root.classList.add('dropdown--open');
    this.button.setAttribute('aria-expanded', 'true');
    this.highlight(this.select.selectedIndex);
    this.list.focus();
  }

  close(returnFocus = false) {
    if (!this.isOpen) return;
    this.root.classList.remove('dropdown--open');
    this.button.setAttribute('aria-expanded', 'false');
    if (returnFocus) this.button.focus();
  }

  highlight(index) {
    const count = this.select.options.length;
    this.activeIndex = (index + count) % count;
    [...this.list.children].forEach((item, i) => item.classList.toggle('is-active', i === this.activeIndex));
    this.list.setAttribute('aria-activedescendant', `${this.list.id}-${this.activeIndex}`);
  }

  choose(index) {
    if (index !== this.select.selectedIndex) {
      this.select.selectedIndex = index;
      this.select.dispatchEvent(new Event('change'));
    }
    this.refresh();
    this.close(true);
  }

  onKeydown(event) {
    const keys = {
      ArrowDown: () => (this.isOpen ? this.highlight(this.activeIndex + 1) : this.open()),
      ArrowUp: () => (this.isOpen ? this.highlight(this.activeIndex - 1) : this.open()),
      Home: () => this.isOpen && this.highlight(0),
      End: () => this.isOpen && this.highlight(this.select.options.length - 1),
      Enter: () => (this.isOpen ? this.choose(this.activeIndex) : this.open()),
      ' ': () => (this.isOpen ? this.choose(this.activeIndex) : this.open()),
      Escape: () => this.close(true),
      Tab: () => this.close(),
    };
    const action = keys[event.key];
    if (!action) return;
    if (event.key !== 'Tab') event.preventDefault();
    action();
  }
}
