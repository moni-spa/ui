/**
 * Accessibility check in Chromium with axe-core (`bun run check:a11y`), rules of WCAG 2.2 A and AA.
 *
 * Two parts: the components on a page of their own, in light, in dark and with the forced colors of the system, with
 * their lists and dialogs open, and pages of the docs. axe finds what a program can find: names, roles, references,
 * contrast and target size. With forced colors, `a11y-signals.ts` also looks at whether what is chosen, wrong or
 * focused still shows. Whether the reading order makes sense or a text is clear still needs a person.
 *
 *   bun run check:a11y
 *   bun run check:a11y -- --only=select,forms   # only the parts whose name contains one of these
 */
import type { AxeResults, RunOptions } from 'axe-core';
import { resolve } from 'node:path';
import type { Page } from 'playwright';
import { lostSignals } from './a11y-signals.ts';
import { launch, servePages } from './browser-page.ts';

interface AuditSuite {
  name: string;
  body: string;
  /** What to do before looking, such as opening a list. */
  act?: (page: Page) => Promise<unknown>;
}

const icon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm0 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm0 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" /></svg>';
const iconButton = (label: string, attrs = '') => `<button type="button" class="mn-button mn-icon-button" aria-label="${label}"${attrs}>${icon}</button>`;
const badged = (badge: string, attrs = '') =>
  `<span class="mn-badge-anchor">${icon}<span class="mn-badge" data-mn-position="top-end" aria-hidden="true"${attrs}>${badge}</span></span>`;
const places = `
  <a class="mn-nav-item" href="#mail" aria-current="page" aria-label="Mail, 3 unread"><span class="mn-nav-item-pill">${badged('3')}</span><span>Mail</span></a>
  <a class="mn-nav-item" href="#rooms" aria-label="Rooms, something new"><span class="mn-nav-item-pill">${badged('', ' data-mn-dot')}</span><span>Rooms</span></a>
  <a class="mn-nav-item" href="#days"><span class="mn-nav-item-pill">${icon}</span><span>Calendar</span></a>`;

const SUITES: readonly AuditSuite[] = [
  {
    name: 'bars and badges',
    body: `
      <header class="mn-app-bar">
        ${iconButton('Menu')}
        <div class="mn-app-bar-titles"><h1 class="mn-app-bar-title">Mail</h1><p class="mn-app-bar-subtitle">Three unread</p></div>
        <button type="button" class="mn-button mn-icon-button" aria-label="Alerts, 12 unread">${badged('12', ' data-mn-outlined')}</button>
      </header>
      ${['', ' data-mn-variant="vibrant"', ' data-mn-orientation="vertical"', ' data-mn-docked', ' data-mn-collapsed']
        .map((look, i) => `
      <div class="mn-toolbar" aria-label="Message ${i}"${look}>
        <div class="mn-toolbar-group">${iconButton('Star', ' aria-pressed="true"')}${iconButton('Archive', ' aria-pressed="false"')}${iconButton('Delete', ' disabled')}</div>
        <button type="button" class="mn-button">${icon}<span>Reply</span></button>
      </div>`)
        .join('')}
      <p>Updates <span class="mn-badge" data-mn-size="l">New</span></p>
      <header class="mn-app-bar" data-mn-variant="medium">
        ${iconButton('Back')}
        <div class="mn-app-bar-titles"><h2 class="mn-app-bar-title">Drafts</h2></div>
        ${iconButton('More')}
      </header>
      <header class="mn-app-bar">
        ${iconButton('Sections')}
        <button type="button" class="mn-search-bar">${icon}<span>Search in mail</span></button>
        ${iconButton('Account')}
      </header>
      <nav class="mn-nav-bar" aria-label="At the bottom">${places}</nav>
      <nav class="mn-nav-rail" aria-label="At the side" style="position: static">${places}</nav>
      <nav class="mn-nav-rail" id="wide" aria-label="At the side, open" data-mn-expanded style="position: static">
        ${iconButton('Fold', ' commandfor="wide" command="--toggle"')}
        <button type="button" class="mn-fab">${icon}<span>Compose</span></button>
        <span class="mn-nav-rail-section">Mail</span>${places}
      </nav>`,
  },
  {
    name: 'floating buttons',
    body: `
      <h1>Notes</h1>
      <div class="mn-row mn-gap-2" style="flex-wrap: wrap">
        ${['primary-container', 'secondary-container', 'tertiary-container', 'primary', 'secondary', 'tertiary']
          .map((variant) => `
        <button type="button" class="mn-fab" data-mn-variant="${variant}" aria-label="New ${variant}">${icon}</button>
        <button type="button" class="mn-fab" data-mn-variant="${variant}">${icon}<span>Write ${variant}</span></button>`)
          .join('')}
        <button type="button" class="mn-fab" aria-label="Off" disabled>${icon}</button>
        <button type="button" class="mn-fab" data-mn-collapsed>${icon}<span>Folded</span></button>
      </div>
      <button type="button" class="mn-fab" id="more" popovertarget="new" aria-haspopup="menu" aria-label="Create">${icon}</button>
      <div class="mn-fab-menu" id="new" popover="auto" role="menu">
        <button type="button" class="mn-fab-menu-item" role="menuitem">${icon}Note</button>
        <button type="button" class="mn-fab-menu-item" role="menuitem">${icon}Photo</button>
        <button type="button" class="mn-fab-menu-item" role="menuitem" disabled>${icon}File</button>
      </div>`,
    act: async (page) => {
      await page.locator('#more').click();
      await page.waitForTimeout(100);
    },
  },
  {
    name: 'cards, split button and pictures that slide',
    body: `
      <h1>Trips</h1>
      ${['elevated', 'filled', 'outlined']
        .map((variant) => `
      <article class="mn-card" data-mn-variant="${variant}">
        <button type="button" class="mn-card-action" aria-label="Open ${variant}" aria-pressed="${variant !== 'filled'}"></button>
        <div class="mn-card-body"><h2 class="mn-title-medium">Lake ${variant}</h2><p class="mn-text-muted">Two nights.</p></div>
        <div class="mn-card-actions"><button type="button" class="mn-button" data-mn-variant="text">Share</button>${iconButton('Save', ' aria-pressed="true"')}</div>
      </article>`)
        .join('')}
      ${['filled', 'tonal', 'elevated', 'outlined']
        .map((variant) => `
      <div class="mn-split-button" data-mn-variant="${variant}">
        <button type="button" class="mn-button">Send</button>
        <button type="button" class="mn-button" popovertarget="ways-${variant}" aria-haspopup="menu" aria-label="More ways ${variant}">${icon}</button>
      </div>
      <div class="mn-menu" id="ways-${variant}" popover="auto" role="menu"><button type="button" class="mn-menu-item" role="menuitem">Later</button></div>`)
        .join('')}
      <div class="mn-carousel" aria-label="Photos">
        <div class="mn-carousel-track">
          ${['Lake', 'Hut', 'Bridge', 'Peak'].map((name) => `<div class="mn-carousel-item"><a href="#${name}" class="mn-carousel-caption">${name}</a></div>`).join('')}
        </div>
        <button type="button" class="mn-button mn-icon-button mn-carousel-prev" aria-label="Previous">${icon}</button>
        <button type="button" class="mn-button mn-icon-button mn-carousel-next" aria-label="Next">${icon}</button>
      </div>`,
    act: (page) => page.locator('[popovertarget="ways-filled"]').click(),
  },
  {
    name: 'notice and tooltips shown',
    body: `
      <h1>Settings</h1>
      ${iconButton('Export', ' data-mn-tooltip="what"')}
      <div class="mn-tooltip" id="what" popover="manual">Export</div>
      <button type="button" class="mn-button" data-mn-tooltip="more">Space left</button>
      <div class="mn-tooltip" id="more" data-mn-variant="rich" popover="manual">
        <div class="mn-tooltip-title">Almost full</div>
        <p>There are 2 GB left.</p>
        <div class="mn-tooltip-actions"><button type="button" class="mn-button" data-mn-variant="text">Free up space</button></div>
      </div>`,
    act: async (page) => {
      await page.evaluate(() => {
        const { moni } = window as unknown as { moni: typeof import('@moni-labs/ui') };
        moni.showSnackbar('Photo deleted', { actionLabel: 'Undo', closeButton: true, durationMs: 0 });
      });
      await page.focus('[data-mn-tooltip="more"]');
      await page.waitForTimeout(600);
    },
  },
  {
    name: 'actions',
    body: `
      <h1>Actions</h1>
      <div class="mn-row mn-gap-2">
        <button type="button" class="mn-button" data-mn-variant="filled">Save</button>
        <button type="button" class="mn-button" data-mn-variant="tonal">Preview</button>
        <button type="button" class="mn-button" data-mn-variant="elevated">Share</button>
        <button type="button" class="mn-button" data-mn-variant="outlined">Cancel</button>
        <button type="button" class="mn-button" data-mn-variant="text">Later</button>
        <button type="button" class="mn-button" data-mn-variant="filled" disabled>Off</button>
        <button type="button" class="mn-button mn-icon-button" aria-label="More options">
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M12 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z"/></svg>
        </button>
      </div>
      <mn-button-group name="size" selectable aria-label="Size">
        <button type="button" class="mn-button" value="s">Small</button>
        <button type="button" class="mn-button" value="m" aria-pressed="true">Medium</button>
      </mn-button-group>
      <button type="button" class="mn-chip" data-mn-variant="filter" aria-pressed="true">Open now</button>`,
  },
  {
    name: 'chips and lists to choose from',
    body: `
      <h1>Music</h1>
      <div class="mn-chip-set" data-mn-multiple aria-label="Kinds">
        <button type="button" class="mn-chip" aria-pressed="true">Songs</button>
        <button type="button" class="mn-chip" aria-pressed="false">Albums</button>
        <button type="button" class="mn-chip" disabled>Lists</button>
      </div>
      <div class="mn-chip-set" data-mn-name="when" aria-label="When">
        <button type="button" class="mn-chip" aria-pressed="true">Today</button>
        <button type="button" class="mn-chip">This week</button>
      </div>
      <mn-chip-set name="people" aria-label="People">
        <div class="mn-chip"><span>Ana</span><button type="button" class="mn-chip-remove" aria-label="Remove Ana"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19" /></svg></button></div>
        <div class="mn-chip"><span>Bruno</span><button type="button" class="mn-chip-remove" aria-label="Remove Bruno"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19" /></svg></button></div>
      </mn-chip-set>
      <div class="mn-list" data-mn-selectable data-mn-multiple data-mn-check="end" data-mn-name="song" aria-label="Songs">
        <div class="mn-list-item" data-mn-selected><span class="mn-list-item-body"><span class="mn-list-item-headline">Coast</span><span class="mn-list-item-supporting">3 minutes</span></span></div>
        <hr class="mn-divider" />
        <div class="mn-list-item"><span class="mn-list-item-body"><span class="mn-list-item-headline">Night</span><span class="mn-list-item-supporting">5 minutes</span></span></div>
        <div class="mn-list-item" aria-disabled="true"><span class="mn-list-item-body"><span class="mn-list-item-headline">Not in your country</span></span></div>
      </div>
      <ul class="mn-list" data-mn-arrows aria-label="Files">
        <li><a class="mn-list-item" href="#budget"><span class="mn-list-item-headline">Budget</span></a></li>
        <li><a class="mn-list-item" href="#notes"><span class="mn-list-item-headline">Notes</span></a></li>
      </ul>`,
  },
  {
    name: 'containment',
    body: `
      <h1>Containment</h1>
      <div class="mn-card" data-mn-variant="filled"><div class="mn-card-body"><h2>Filled</h2><p>Text on the card.</p><p class="mn-text-muted">Quieter text.</p></div></div>
      <div class="mn-card" data-mn-variant="outlined"><div class="mn-card-body"><p>Text on the card.</p></div></div>
      <div class="mn-callout"><p>Something to know.</p></div>
      ${['primary', 'secondary', 'tertiary', 'info', 'success', 'warning', 'error']
        .map(
          (variant) => `<div class="mn-callout" data-mn-variant="${variant}">
        <span class="mn-callout-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24"><circle cx="12" cy="12" r="8" /></svg></span>
        <strong class="mn-title-small mn-emphasized">Two replies missing</strong>
        <span class="mn-body-medium">Nora and Leo have not replied.</span>
        <div class="mn-callout-actions"><button type="button" class="mn-button" data-mn-variant="text" data-mn-size="xs">Remind them</button></div>
        <span class="mn-callout-close"><button type="button" class="mn-button mn-icon-button" data-mn-size="xs" aria-label="Close ${variant}">×</button></span>
      </div>`,
        )
        .join('')}
      <div class="mn-avatar-group">
        <span class="mn-avatar" role="img" aria-label="Elena Gil">E</span>
        <span class="mn-avatar" data-mn-variant="secondary" role="img" aria-label="Leo Martín">L</span>
        <a class="mn-avatar" data-mn-variant="tertiary" href="#nora" aria-label="Nora Díaz">N</a>
        <button type="button" class="mn-avatar" data-mn-variant="surface" aria-label="Show 4 more">+4</button>
      </div>
      <section aria-busy="true" aria-label="News"><span class="mn-skeleton" aria-hidden="true"></span></section>
      <div class="mn-empty-state">
        <span class="mn-empty-state-icon" aria-hidden="true">+</span>
        <span class="mn-empty-state-title mn-title-medium">No albums yet</span>
        <span class="mn-body-medium">Create the first one to keep your photos together.</span>
        <div class="mn-empty-state-actions"><button type="button" class="mn-button">Create album</button></div>
      </div>
      <progress class="mn-progress" value="40" max="100" aria-label="Upload"></progress>
      <details class="mn-accordion" name="help" open><summary>When does it arrive?</summary><div class="mn-accordion-body">Tomorrow.</div></details>
      <details class="mn-accordion" name="help"><summary>How do I return it?</summary><div class="mn-accordion-body">Ask for a pickup.</div></details>
      <hr class="mn-divider" aria-hidden="true" />
      <p><span class="mn-avatar" aria-hidden="true">E</span> Elena <span class="mn-badge">3</span></p>`,
  },
  {
    name: 'forms',
    body: `
      <h1>Forms</h1>
      <form class="mn-stack mn-gap-4">
        <div class="mn-field">
          <div class="mn-field-box">
            <input id="f-name" name="name" class="mn-field-input" placeholder=" " required />
            <label class="mn-field-label" for="f-name">Full name</label>
          </div>
        </div>
        <label class="mn-checkbox"><input type="checkbox" checked /> Accept terms</label>
        <label class="mn-radio"><input type="radio" name="plan" checked /> Free</label>
        <mn-switch name="wifi" aria-label="Wi-Fi"></mn-switch>
        <mn-slider name="volume" value="40" label="Volume" style="inline-size: 260px"></mn-slider>
        <mn-date-picker name="day" value="2026-03-15" locale="en-US"></mn-date-picker>
        <mn-date-field name="arrival" label="Arrival" value="2026-03-15" locale="en-US"></mn-date-field>
        <mn-date-field name="leaving" label="Leaving" value="2026-03-15" min="2026-04-01" locale="en-US" variant="filled"></mn-date-field>
        <mn-number-field name="price" label="Price" value="1234.5" currency="EUR" locale="en-US"></mn-number-field>
        <mn-number-field name="units" label="Units" value="9" max="9" variant="filled"></mn-number-field>
        <div class="mn-field"><div class="mn-field-box"><input id="f-card" class="mn-field-input" placeholder=" " data-mn-mask="0000 0000" value="1234" /><label class="mn-field-label" for="f-card">Card</label></div></div>
        <mn-time-picker name="time" value="14:30" mode="input" is-24h></mn-time-picker>
      </form>`,
  },
  {
    name: 'steps, pages, progress and errors',
    body: `
      <h1>Publish a recipe</h1>
      <ol class="mn-stepper" aria-label="Steps">
        <li class="mn-step" data-mn-completed><button type="button" class="mn-step-button"><span class="mn-step-dot">1</span>Photo</button></li>
        <li class="mn-step"><button type="button" class="mn-step-button" aria-current="step"><span class="mn-step-dot">2</span>Recipe</button></li>
        <li class="mn-step" data-mn-error><button type="button" class="mn-step-button"><span class="mn-step-dot">3</span>Review</button></li>
      </ol>
      <div class="mn-paginator" data-mn-count="60" data-mn-page="2" data-mn-numbers></div>
      <progress class="mn-progress" value="40" max="100" aria-label="Upload"></progress>
      <mn-progress value="0.4" buffer="0.7" aria-label="Song"></mn-progress>
      <mn-seekbar value="40" max="200" aria-label="Song"></mn-seekbar>
      <mn-loading-indicator aria-label="Loading"></mn-loading-indicator>
      <button type="button" class="mn-button" aria-busy="true">Saving</button>
      <div class="mn-table-container" role="region" aria-label="Orders" aria-busy="true" tabindex="0"><table class="mn-table"><thead><tr><th scope="col">Order</th></tr></thead><tbody><tr><td>2046</td></tr></tbody></table></div>
      <label class="mn-checkbox" data-mn-error><input type="checkbox" /> Accept terms</label>
      <label class="mn-radio" data-mn-error><input type="radio" name="plan" /> Free</label>
      <label class="mn-switch" data-mn-error><input type="checkbox" role="switch" aria-label="Wi-Fi" /></label>
      <mn-otp-input label="Code" length="4" value="12" data-mn-error aria-describedby="wrong-code"></mn-otp-input>
      <p id="wrong-code" data-mn-error-msg data-mn-error>That is not the code</p>
      <div class="mn-field"><div class="mn-field-box"><textarea id="notes" class="mn-field-input" placeholder=" " data-mn-resizable></textarea><label class="mn-field-label" for="notes">Notes</label></div></div>`,
  },
  {
    name: 'sheets open',
    body: `
      <h1>Notes</h1>
      <button type="button" class="mn-button" commandfor="note" command="show-modal">Open</button>
      <dialog class="mn-sheet" id="note" data-mn-detents="40% 90%" aria-label="Note"><div class="mn-sheet-content"><p>Bring a coat.</p></div></dialog>`,
    act: async (page) => {
      await page.getByRole('button', { name: 'Open' }).click();
      await page.waitForTimeout(100);
    },
  },
  {
    name: 'sheet beside the page',
    body: `
      <h1>Places</h1>
      <p>Three are open now.</p>
      <dialog class="mn-sheet" id="filters" open data-mn-edge="end" data-mn-variant="standard" data-mn-resizable aria-labelledby="filters-title">
        <div class="mn-sheet-header">
          <h2 class="mn-title-large mn-m-0" id="filters-title">Filters</h2>
          <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" commandfor="filters" command="close" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4l5.6 5.6L5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6Z" /></svg></button>
        </div>
        <div class="mn-sheet-content"><label class="mn-checkbox"><input type="checkbox" checked /> Open now</label></div>
        <div class="mn-sheet-footer"><button type="button" class="mn-button">Apply</button></div>
      </dialog>`,
  },
  {
    name: 'select open and code',
    body: `
      <h1>Order</h1>
      <mn-select name="role" label="Role" value="editor">
        <div class="mn-option" role="option" data-mn-value="viewer">Viewer</div>
        <div class="mn-option" role="option" data-mn-value="editor">Editor</div>
        <div class="mn-option" role="option" data-mn-value="owner" aria-disabled="true">Owner</div>
      </mn-select>
      <mn-otp-input name="code" length="4" label="Verification code" value="12"></mn-otp-input>`,
    act: async (page) => {
      await page.locator('mn-select [role="combobox"]').click();
      await page.waitForSelector('[role="listbox"]:popover-open, [role="listbox"][data-mn-open]');
    },
  },
  {
    name: 'combobox open',
    body: `
      <h1>Booking</h1>
      <mn-combobox name="food" label="Allergies" helper="Mark as many as you need" multiple value="nuts">
        <div role="option" data-mn-value="nuts">Tree nuts</div>
        <div role="option" data-mn-value="milk">Milk</div>
      </mn-combobox>
      <mn-combobox name="city" label="City" value="mad" clearable>
        <div role="option" data-mn-value="mad">Madrid</div>
        <div role="option" data-mn-value="agp">Málaga</div>
        <div role="option" data-mn-value="pmi" aria-disabled="true">Palma</div>
        <div role="option" data-mn-value="bcn">Barcelona</div>
      </mn-combobox>`,
    act: async (page) => {
      const city = page.getByRole('combobox', { name: 'City' });
      await city.fill('ma');
      await city.press('ArrowDown');
      await page.waitForSelector('[role="listbox"]:popover-open [data-mn-active]');
    },
  },
  {
    name: 'what is off',
    body: `
      <h1>Not today</h1>
      <div class="mn-row mn-gap-2">
        ${['', 'tonal', 'elevated', 'outlined', 'text'].map((variant) => `<button type="button" class="mn-button" data-mn-variant="${variant}" disabled>${icon}<span>Send</span></button>`).join('')}
        <a class="mn-button" role="link" aria-disabled="true">Read</a>
        ${iconButton('Star', ' disabled')}${iconButton('Pin', ' aria-pressed="true" disabled')}${iconButton('Share', ' data-mn-variant="outlined" disabled')}
        <button type="button" class="mn-fab" aria-label="New" disabled>${icon}</button>
        <mn-button-group aria-label="Size" value="s"><button type="button" class="mn-button" value="s" disabled>S</button><button type="button" class="mn-button" value="m">M</button></mn-button-group>
      </div>
      <mn-chip-set aria-label="Diet" selectable multiple values="a">
        <button type="button" class="mn-chip" value="a" aria-pressed="true" disabled>${icon}Vegan</button>
        <button type="button" class="mn-chip" value="b" disabled>Gluten-free</button>
        <button type="button" class="mn-chip" value="c">Halal</button>
      </mn-chip-set>
      <label class="mn-checkbox"><input type="checkbox" disabled> Coffee</label>
      <label class="mn-checkbox"><input type="checkbox" checked disabled> Tea</label>
      <label class="mn-radio"><input type="radio" name="r" disabled> One</label>
      <label class="mn-radio"><input type="radio" name="r" checked disabled> Two</label>
      <label class="mn-switch"><input type="checkbox" role="switch" disabled> Wi-Fi</label>
      <label class="mn-switch" data-mn-icons><input type="checkbox" role="switch" checked disabled> Data</label>
      <label class="mn-checkbox"><input type="checkbox" checked aria-disabled="true"> Water</label>
      <label class="mn-switch" aria-disabled="true"><input type="checkbox" role="switch" aria-disabled="true"> Radio</label>
      <mn-slider aria-label="Volume" value="40" disabled></mn-slider>
      <mn-seekbar aria-label="Song" value="40" max="100" disabled></mn-seekbar>
      <div class="mn-grid">
        ${['outlined', 'filled']
          .map((variant) => `
        <label class="mn-field" data-mn-variant="${variant}"><span class="mn-field-box">${icon}<span class="mn-field-prefix">€</span><input class="mn-field-input" placeholder=" " value="12" disabled><span class="mn-field-label">Price ${variant}</span><span class="mn-field-suffix">.00</span><button type="button" class="mn-button mn-icon-button" data-mn-clear aria-label="Clear">${icon}</button></span><span class="mn-field-supporting">With taxes</span></label>
        <label class="mn-field" data-mn-variant="${variant}"><span class="mn-field-box"><textarea class="mn-field-input" placeholder=" " disabled></textarea><span class="mn-field-label">Notes ${variant}</span></span></label>
        <label class="mn-field mn-field-file" data-mn-variant="${variant}"><span class="mn-field-box"><input type="file" class="mn-field-input" disabled><span class="mn-field-label">Photo ${variant}</span></span></label>
        <mn-select label="Room ${variant}" variant="${variant}" value="a" helper="With a view" disabled><div role="option" data-mn-value="a">Suite</div></mn-select>
        <mn-combobox label="City ${variant}" variant="${variant}" value="Madrid" clearable disabled><div role="option">Madrid</div></mn-combobox>
        <mn-number-field label="Guests ${variant}" variant="${variant}" value="2" disabled></mn-number-field>
        <mn-date-field label="Day ${variant}" variant="${variant}" value="2026-03-15" locale="en-US" clearable disabled></mn-date-field>`)
          .join('')}
      </div>
      <mn-otp-input aria-label="Code" length="4" value="12" disabled></mn-otp-input>
      <label class="mn-search-bar">${icon}<input type="search" placeholder="Search" aria-label="Search" disabled></label>
      <button type="button" class="mn-search-bar" disabled>${icon}<span>Search in mail</span></button>
      <ul class="mn-list">
        <li><button type="button" class="mn-list-item" disabled>${icon}<span class="mn-list-item-body">Inbox</span></button></li>
        <li><button type="button" class="mn-list-item">${icon}<span class="mn-list-item-body">Sent</span></button></li>
      </ul>
      <button type="button" class="mn-card" disabled><span class="mn-card-body">Terrace</span></button>
      <nav class="mn-nav-bar" aria-label="Places">
        <a class="mn-nav-item" href="#a" aria-current="page"><span class="mn-nav-item-pill">${icon}</span><span>Home</span></a>
        <a class="mn-nav-item" role="link" aria-disabled="true"><span class="mn-nav-item-pill">${icon}</span><span>Trips</span></a>
      </nav>
      <mn-tabs aria-label="Trip"><button type="button" class="mn-tab" aria-selected="true">Flights</button><button type="button" class="mn-tab" disabled>Hotels</button></mn-tabs>
      <ol class="mn-stepper" aria-label="Order">
        <li class="mn-step" aria-current="step"><button type="button" class="mn-step-button"><span class="mn-step-dot">1</span><span class="mn-step-label">Cart</span></button></li>
        <li class="mn-step"><button type="button" class="mn-step-button" disabled><span class="mn-step-dot">2</span><span class="mn-step-label">Pay</span></button></li>
      </ol>
      <mn-paginator count="50"></mn-paginator>
      <ul class="mn-tree" aria-label="Files"><li class="mn-tree-item" aria-disabled="true"><div class="mn-tree-row">Locked</div></li><li class="mn-tree-item"><div class="mn-tree-row">Open</div></li></ul>
      <mn-date-picker aria-label="Day" value="2026-03-15" min="2026-03-10" max="2026-03-20" locale="en-US"></mn-date-picker>
      <mn-date-picker aria-label="Closed" value="2026-03-15" locale="en-US" disabled></mn-date-picker>
      <mn-time-picker aria-label="Hour" value="18:30" disabled></mn-time-picker>
      <mn-scroll-field aria-label="Minutes" value="30" max="59" disabled></mn-scroll-field>
      <details class="mn-accordion" aria-disabled="true"><summary>Fees</summary><div class="mn-accordion-body">None</div></details>`,
  },
  {
    name: 'date field open',
    body: `
      <h1>Trip</h1>
      <mn-date-field name="trip" label="Trip" mode="range" value="2026-03-15/2026-03-20" locale="en-US" confirm></mn-date-field>`,
    act: async (page) => {
      await page.getByRole('button', { name: 'Choose date' }).click();
      await page.waitForSelector('[role="gridcell"]:focus');
    },
  },
  {
    name: 'calendar in a dialog',
    body: `
      <h1>Trip</h1>
      <button type="button" class="mn-button" commandfor="day-dialog" command="show-modal">Arrival</button>
      <dialog class="mn-dialog" id="day-dialog" aria-label="Arrival">
        <div class="mn-date-picker" data-mn-confirm data-mn-value="2026-12-21">
          <div class="mn-date-picker-headline"><span>Arrival</span><output></output></div>
        </div>
      </dialog>`,
    act: async (page) => {
      await page.getByRole('button', { name: 'Arrival' }).click();
      await page.waitForSelector('[role="gridcell"]:focus');
    },
  },
  {
    name: 'clock in a dialog',
    body: `
      <h1>Trip</h1>
      <button type="button" class="mn-button" commandfor="hour-dialog" command="show-modal">Leaves at</button>
      <dialog class="mn-dialog" id="hour-dialog" aria-label="Leaves at"><mn-time-picker value="18:45" confirm></mn-time-picker></dialog>`,
    act: async (page) => {
      await page.getByRole('button', { name: 'Leaves at' }).click();
      await page.waitForSelector('[role="slider"]');
    },
  },
  {
    name: 'tabs and data table',
    body: `
      <h1>Packages</h1>
      <mn-tabs>
        <button type="button" class="mn-tab" role="tab" aria-selected="true" aria-controls="tp-1">Overview</button>
        <button type="button" class="mn-tab" role="tab" aria-selected="false" aria-controls="tp-2">Specs</button>
      </mn-tabs>
      <div id="tp-1" role="tabpanel">Overview content</div>
      <div id="tp-2" role="tabpanel" hidden>Specs content</div>
      ${['secondary', 'segmented'].map((variant) => `<div class="mn-tabs" data-mn-variant="${variant}" aria-label="${variant}"><button type="button" class="mn-tab" aria-selected="true">Day</button><button type="button" class="mn-tab" aria-selected="false">Week</button></div>`).join('')}
      <mn-data-table aria-label="Packages" searchable selectable column-menu page-size="2">
        <table class="mn-table">
          <thead><tr><th data-mn-key="name">Name</th><th data-mn-key="size" class="mn-table-num">Size</th></tr></thead>
          <tbody>
            <tr data-mn-value="a"><td>Core</td><td>41</td></tr>
            <tr data-mn-value="b" aria-selected="true"><td>Elements</td><td>18</td></tr>
            <tr data-mn-value="c"><td>Theme</td><td>12</td></tr>
          </tbody>
        </table>
      </mn-data-table>`,
  },
  {
    name: 'command palette open',
    body: `
      <h1>Notes</h1>
      <mn-command-palette placeholder="Search commands">
        <div role="option" data-mn-value="home" data-mn-group="Go to">Home</div>
        <div role="option" data-mn-value="trash" data-mn-group="Go to">Trash</div>
        <div role="option" data-mn-value="share" data-mn-group="This note" aria-disabled="true">Share</div>
      </mn-command-palette>`,
    act: async (page) => {
      await page.keyboard.press('Control+k');
      await page.waitForSelector('dialog[open] [role="option"]');
    },
  },
  {
    name: 'search view open',
    body: `
      <h1>Mail</h1>
      <button type="button" class="mn-button" id="look" onclick="found.showModal()">Look in the mail</button>
      <dialog class="mn-search-view" id="found">
        <div class="mn-search-view-header">
          <input type="search" placeholder="Look in the mail">
          <button type="button" class="mn-button mn-icon-button" data-mn-clear aria-label="Clear"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19" /></svg></button>
        </div>
        <div class="mn-search-view-results">
          <div class="mn-list" data-mn-recent role="group" aria-label="Recent"><button type="button" class="mn-list-item">lisbon</button></div>
          <button type="button" class="mn-list-item"><span class="mn-list-item-body"><span class="mn-list-item-headline">Trip to Lisbon</span><span class="mn-list-item-supporting">Your tickets</span></span></button>
          <a class="mn-list-item" href="#bill"><span class="mn-list-item-body"><span class="mn-list-item-headline">Bill of March</span></span></a>
        </div>
      </dialog>`,
    act: async (page) => {
      await page.click('#look');
      await page.keyboard.type('li');
    },
  },
  {
    name: 'tree, rows, panes and drawer',
    body: `
      <div class="mn-drawer-container" data-mn-mode="side" data-mn-open>
        <nav class="mn-nav-drawer" aria-label="Sections"><a class="mn-nav-drawer-item" href="#inbox" aria-current="page">Inbox</a></nav>
        <main>
          <h1>Files</h1>
          <ul class="mn-tree" aria-label="Folders">
            <li class="mn-tree-item" aria-expanded="true"><div class="mn-tree-row"><span class="mn-tree-chevron" aria-hidden="true">›</span>Photos <span class="mn-tree-trailing">24</span></div>
              <ul><li class="mn-tree-item" aria-selected="true"><div class="mn-tree-row"><a href="#summer">Summer</a></div></li></ul></li>
            <li class="mn-tree-item" aria-disabled="true"><div class="mn-tree-row">Music</div></li>
          </ul>
          <div class="mn-swipe-reveal" id="mail">
            <div class="mn-swipe-actions" data-mn-side="trailing"><button type="button" class="mn-swipe-action">Flag</button><button type="button" class="mn-swipe-action" data-mn-destructive>Delete</button></div>
            <div class="mn-swipe-content"><button type="button" class="mn-list-item" id="open-mail"><span class="mn-list-item-body">Trip to Lisbon</span></button></div>
          </div>
          <div class="mn-split-pane" style="block-size: 120px"><div>List</div><div class="mn-drag-handle"></div><div>Mail</div></div>
          <details class="mn-list-expand"><summary class="mn-list-item">More</summary><div class="mn-list-item">One</div></details>
          <div class="mn-empty-state"><span class="mn-empty-state-title mn-title-medium">Nothing yet</span><span class="mn-body-medium">Your photos go here.</span></div>
        </main>
      </div>`,
    act: async (page) => {
      await page.focus('#open-mail');
      await page.keyboard.press('ArrowLeft');
    },
  },
];

/** Pages of the docs that are not of a component. Those of the components come from the catalog. */
const DOC_ROUTES = ['', 'componentes', 'estilos/color', 'desarrollar/frameworks'] as const;

const OPTIONS: RunOptions = {
  runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
  resultTypes: ['violations'],
};

const only = process.argv.find((arg) => arg.startsWith('--only='))?.slice('--only='.length).split(',');
const wanted = (name: string) => !only || only.some((part) => name.includes(part));
const axePath = resolve(import.meta.dir, '../node_modules/axe-core/axe.min.js');

const server = servePages();
const browser = await launch('chromium');
let failures = 0;
let audits = 0;

async function audit(page: Page, name: string, options = OPTIONS): Promise<void> {
  await page.addScriptTag({ path: axePath });
  const found = await page.evaluate(async (options) => {
    const { axe } = window as unknown as { axe: { run(context: Document, options: RunOptions): Promise<AxeResults> } };
    const { violations } = await axe.run(document, { ...options, elementRef: true });
    const isForced = matchMedia('(forced-colors: active)').matches;
    const light = (rgb: string) => {
      const [r = 0, g = 0, b = 0] = rgb.match(/[\d.]+/g)!.map((part) => (Number(part) <= 10 ? Number(part) / 3294.6 : ((Number(part) / 255 + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05;
    };
    const hex = (color: string) => [1, 3, 5].map((at) => parseInt(color.slice(at, at + 2), 16)).join(' ');
    /** With forced colors, axe takes for the color of a text the one it would have without them. */
    const isRead = (el: Element, back: string) => {
      const [a, b] = [light(getComputedStyle(el).color), light(back)];
      return Math.max(a, b) / Math.min(a, b) >= 4.5;
    };
    /** What axe takes for a problem and is not. */
    const isFine = (rule: string, el?: Element) =>
      rule === 'color-contrast'
        ? // WCAG leaves out what is turned off, and axe only knows it for the control and its <label>.
          // The dial has its numbers twice: these are the white ones, cut to the circle of the chosen hour
          Boolean(el?.closest('.mn-field')?.querySelector(':disabled') || el?.closest('.mn-dial-numbers[data-mn-selected]'))
        : // A count or some initials are not the text of the button: its name says them in words. And the items inside
          // the branch of a tree have names of their own
          rule === 'label-content-name-mismatch' && Boolean(el?.matches('[role="treeitem"]') || el?.querySelector('.mn-badge, .mn-avatar, .of-face'));
    return violations
      .map(({ id, help, nodes }) => ({
        id,
        help,
        nodes: nodes
          .filter(({ element, any }) => !isFine(id, element) && !(isForced && isRead(element!, hex(any[0]!.data.bgColor))))
          .map((node) => `${node.target.join(' ')}: ${[...node.any, ...node.all, ...node.none][0]?.message ?? ''}`),
      }))
      .filter(({ nodes }) => nodes.length > 0);
  }, options);
  audits++;
  failures += found.length;
  console.log(`  ${found.length ? 'FAIL' : 'PASS'}  ${name}`);
  for (const { id, help, nodes } of found) {
    console.log(`        [${id}] ${help} (${nodes.length})`);
    for (const node of nodes.slice(0, 4)) console.log(`          ${node}`);
  }
}

/** A list of faults that axe does not know about. */
function report(name: string, lost: string[]): void {
  audits++;
  failures += lost.length;
  console.log(`  ${lost.length ? 'FAIL' : 'PASS'}  ${name}`);
  for (const line of lost) console.log(`        ${line}`);
}

try {
  const context = await browser.newContext({ viewport: { width: 1024, height: 900 }, locale: 'en-US', reducedMotion: 'reduce' });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);

  for (const { name, body, act } of SUITES) {
    if (!wanted(name)) continue;
    for (const look of ['light', 'dark', 'forced colors'] as const) {
      const isForced = look === 'forced colors';
      const colorScheme = isForced ? 'light' : look;
      await page.emulateMedia({ colorScheme, forcedColors: isForced ? 'active' : 'none', reducedMotion: 'reduce' });
      await page.goto(server.page(body));
      await page.waitForSelector('html[data-ready]', { state: 'attached' });
      await page.evaluate((value) => document.documentElement.setAttribute('data-mn-scheme', value), colorScheme);
      await act?.(page);
      await page.waitForTimeout(100);
      // The names and the roles are the same ones: only the colors change
      await audit(page, `${name} (${look})`, isForced ? { runOnly: ['color-contrast'], resultTypes: ['violations'] } : OPTIONS);
      if (isForced) report(`${name} (what shows with forced colors)`, await lostSignals(page));
    }
  }

  await page.emulateMedia({ colorScheme: 'light', forcedColors: 'none', reducedMotion: 'reduce' });
  const open = async (route: string) => {
    // Another query is another load: with only another hash, what was open would stay
    await page.goto(`${server.base}/docs/index.html?lang=en&page=${route}#/${route}`);
    await page.waitForSelector('#doc-view h1', { state: 'attached' });
    await page.waitForTimeout(200);
  };
  await open('componentes');
  const components = await page.evaluate(() =>
    Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-doc-comp-card]'), (card) => card.getAttribute('href')!.replace('#/', '')),
  );
  for (const route of [...DOC_ROUTES, ...components]) {
    const name = `docs/${route}`;
    if (!wanted(name)) continue;
    await open(route);
    await audit(page, name);
  }
} finally {
  await browser.close();
  server.stop();
}

console.log(failures ? `\n${failures} accessibility problem(s) in ${audits} audits.` : `\n${audits} audits, no problems that axe can find.`);
process.exit(failures || !audits ? 1 : 0);
