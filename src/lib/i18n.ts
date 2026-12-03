import { writable, derived } from 'svelte/store';
import { browser } from '$app/environment';

export const LOCALES = ['en', 'uk'] as const;
export type Locale = (typeof LOCALES)[number];

const en = {
	'app.title': 'TierDuel',
	'app.subtitle': 'Binary Comparison Tier List Builder',
	'app.back': 'My Lists',
	'common.save': 'Save',
	'common.cancel': 'Cancel',
	'common.edit': 'Edit',
	'common.delete': 'Delete',
	'dashboard.title': 'My Tier Lists',
	'dashboard.placeholder': 'New list name...',
	'dashboard.create': 'Create New',
	'dashboard.empty': "You haven't created any tier lists yet.",
	'dashboard.empty_hint': 'Create your first one above!',
	'dashboard.updated': 'Last updated {date}',
	'dashboard.open': 'Open List',
	'editor.rename': 'Rename',
	'editor.delete': 'Delete list',
	'editor.items_title': 'Items to Rank',
	'editor.item_placeholder': 'Enter item name (or paste several lines)...',
	'editor.add_item': 'Add Item',
	'editor.min_items': 'Add at least 2 items to start comparing them!',
	'editor.table_item': 'Item',
	'editor.table_wins': 'Wins',
	'editor.table_losses': 'Losses',
	'editor.table_actions': 'Actions',
	'compare.title': 'Binary Comparison',
	'compare.progress': '{done} of {total} comparisons done',
	'compare.prompt': 'Which one is better?',
	'compare.skip': 'Skip',
	'compare.undo': 'Undo',
	'compare.shortcuts': 'Keyboard: ← / → pick, ↓ skip, Ctrl+Z undo',
	'compare.complete': 'All comparisons complete! Check the tier list below.',
	'compare.restart': 'Restart Voting',
	'compare.reset_confirm':
		'Are you sure you want to reset all progress for this list? This will clear all wins and losses.',
	'tierlist.title': 'Tier List',
	'tierlist.hint':
		'Updates as you compare items. Ranked by win rate; tiebreaker: head-to-head result.',
	'list.delete_confirm': 'Are you sure you want to delete "{name}"?'
};

type Key = keyof typeof en;

const uk: Record<Key, string> = {
	'app.title': 'TierDuel',
	'app.subtitle': 'Конструктор тір-лістів бінарним порівнянням',
	'app.back': 'Мої списки',
	'common.save': 'Зберегти',
	'common.cancel': 'Скасувати',
	'common.edit': 'Редагувати',
	'common.delete': 'Видалити',
	'dashboard.title': 'Мої тір-лісти',
	'dashboard.placeholder': 'Назва нового списку...',
	'dashboard.create': 'Створити',
	'dashboard.empty': 'Ви ще не створили жодного тір-лісту.',
	'dashboard.empty_hint': 'Створіть свій перший список вище!',
	'dashboard.updated': 'Оновлено {date}',
	'dashboard.open': 'Відкрити список',
	'editor.rename': 'Перейменувати',
	'editor.delete': 'Видалити список',
	'editor.items_title': 'Елементи для ранжування',
	'editor.item_placeholder': 'Введіть назву елемента (або вставте кілька рядків)...',
	'editor.add_item': 'Додати',
	'editor.min_items': 'Додайте принаймні 2 елементи, щоб почати порівняння!',
	'editor.table_item': 'Елемент',
	'editor.table_wins': 'Перемоги',
	'editor.table_losses': 'Поразки',
	'editor.table_actions': 'Дії',
	'compare.title': 'Бінарне порівняння',
	'compare.progress': 'Виконано порівнянь: {done} з {total}',
	'compare.prompt': 'Що краще?',
	'compare.skip': 'Пропустити',
	'compare.undo': 'Скасувати',
	'compare.shortcuts': 'Клавіатура: ← / → вибір, ↓ пропустити, Ctrl+Z скасувати',
	'compare.complete': 'Всі порівняння завершено! Перевірте тір-ліст нижче.',
	'compare.restart': 'Почати спочатку',
	'compare.reset_confirm':
		'Ви впевнені, що хочете скинути весь прогрес для цього списку? Це очистить всі перемоги та поразки.',
	'tierlist.title': 'Тір-ліст',
	'tierlist.hint':
		'Оновлюється під час порівняння. Рейтинг за відсотком перемог; тайбрейкер: результат особистої зустрічі.',
	'list.delete_confirm': 'Ви впевнені, що хочете видалити «{name}»?'
};

// Plural forms follow Intl.PluralRules categories (Ukrainian uses one / few / many).
const plurals: Record<Locale, Record<'items', Partial<Record<Intl.LDMLPluralRule, string>>>> = {
	en: { items: { one: '{n} item', other: '{n} items' } },
	uk: {
		items: { one: '{n} елемент', few: '{n} елементи', many: '{n} елементів', other: '{n} елемента' }
	}
};

const translations: Record<Locale, Record<Key, string>> = { en, uk };

const STORAGE_KEY = 'tierduel-locale';

export const locale = writable<Locale>('en');

const isLocale = (value: unknown): value is Locale => LOCALES.includes(value as Locale);

const interpolate = (text: string, params: Record<string, string | number>) =>
	text.replace(/\{(\w+)\}/g, (match, name) => (name in params ? String(params[name]) : match));

export const t = derived(
	locale,
	($locale) =>
		(key: Key, params: Record<string, string | number> = {}) =>
			interpolate(translations[$locale][key] ?? en[key] ?? key, params)
);

/** Pluralized, count-aware translation: `$tc('items', 3)` → "3 items". */
export const tc = derived(locale, ($locale) => (key: keyof (typeof plurals)['en'], n: number) => {
	const forms = plurals[$locale][key];
	const form = forms[new Intl.PluralRules($locale).select(n)] ?? forms.other ?? '';
	return interpolate(form, { n });
});

export function setLocale(newLocale: Locale) {
	locale.set(newLocale);
}

/**
 * Pick the initial locale: `?lang=` query param, then the saved choice, then the browser language.
 * Afterwards the choice is saved and mirrored onto <html lang>.
 */
export function initLocale() {
	if (!browser) return;
	const fromUrl = new URLSearchParams(window.location.search).get('lang');
	const saved = localStorage.getItem(STORAGE_KEY);
	const fromBrowser = navigator.languages.find((l) => isLocale(l.slice(0, 2)))?.slice(0, 2);
	const initial = [fromUrl, saved, fromBrowser].find(isLocale);
	if (initial) locale.set(initial);

	return locale.subscribe(($locale) => {
		localStorage.setItem(STORAGE_KEY, $locale);
		document.documentElement.lang = $locale;
	});
}
