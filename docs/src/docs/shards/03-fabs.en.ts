/**
 * English editorial overlay for shard 03-fabs (fabs, extended-fabs, fab-menu).
 * Mirrors every entry and array length in `./03-fabs.ts` 1-to-1.
 */

import type { ComponentDocEnOverlay } from '../types.ts';

export const SHARD_03_EN: Readonly<Record<string, ComponentDocEnOverlay>> = {
  fabs: {
    title: 'FABs',
    summary: 'FABs help people take primary actions.',
    keywords: ['fab', 'floating', 'floating action button', 'lowered', 'medium', 'large', 'elevation'],
    overview: {
      introLead:
        'The FAB carries the most important action on the screen: create, compose, or add.',
      introCaption: 'In this travel diary, the FAB starts a new entry.',
      highlights: [
        'One action per screen, always visible and within reach of the thumb.',
        'Three sizes: 56, 80, and 96 px. Medium works almost anywhere.',
        'Six color styles: three tonal and three solid.',
        'Icon only. If the symbol leaves room for doubt, use an extended FAB.',
      ],
      examples: [
        {
          title: 'Color',
          description:
            'Three soft tones and three solid ones. Pick whichever stands out over your content.',
          legend: [
            { label: 'Primary container', detail: '· the starting point' },
            { label: 'Secondary container', detail: '· quieter' },
            { label: 'Tertiary container', detail: '· a different accent' },
            { label: 'Primary', detail: '· the most prominent' },
            { label: 'Secondary', detail: '· solid and restrained' },
            { label: 'Tertiary', detail: '· solid with an accent' },
          ],
        },
        {
          title: 'Sizes',
          description:
            'Three sizes: the more room and the less competition, the larger.',
          legend: [
            { label: 'Standard', detail: '· on phones, next to other actions' },
            { label: 'Medium', detail: '· recommended almost everywhere' },
            { label: 'Large', detail: '· tablets and wide screens' },
          ],
        },
        {
          title: 'States',
          description:
            'Point at the third one, press it, or reach it with the Tab key.',
          legend: [
            { label: 'At rest', detail: '· floats above the content' },
            { label: 'Lowered', detail: '· for surfaces that are already raised' },
            { label: 'Try it', detail: '· pressing it sharpens the corners' },
            { label: 'Disabled', detail: '· better not to show it' },
          ],
        },
      ],
      guidelines: [
        {
          title: 'One action only',
          caption: 'Save the FAB for what matters most and let it float in the trailing corner.',
        },
        {
          title: 'Several at once',
          caption: 'With three of them, none stands out. Gather the actions in a FAB menu and keep delete elsewhere.',
        },
        {
          title: 'Icons people recognize',
          caption: 'Actions that add something, each with a clear symbol: add, compose, share.',
        },
        {
          title: 'Covered content',
          caption: 'Leave some room at the end of the list, or the FAB will hide the last row.',
        },
      ],
    },
    develop: {
      intro: 'It is HTML with a class. Your page places it in its corner.',
      usageTabLabels: ['HTML'],
      examples: [
        { title: 'In its corner', description: 'Fixed, 16px from the edges. The content leaves room below, so that all of it can be seen.' },
        { title: 'In React', description: 'The icon goes in `icon`.' },
        { title: 'In Vue', description: 'With `href` it is a link.' },
      ],
      attributes: [
        'On a `<button>` or an `<a>`.',
        'What it does. It is needed whenever there is no text.',
        'Its color. The first three are soft, and the others, solid.',
        'It is 56, 80 or 96px.',
        'With less shadow, to go on something that already has its own.',
        'It cannot be used.',
      ],
      notes: [
        'If it needs text, use an extended FAB. If it gathers several actions, a FAB menu.',
        'If you import the CSS by component: fab-toolbar.min.css.',
      ],
    },
    specs: {
      anatomy: {
        title: 'Anatomy of a FAB',
        caption: 'The 56px one, with its icon in the middle.',
        parts: [
          { label: 'Background', detail: '· 56px, with 16px corners' },
          { label: 'Icon', detail: '· 24px' },
          { label: 'Padding', detail: '· 16px' },
          { label: 'Shadow', detail: '· grows on hover' },
        ],
      },
      measurements: [
        { property: 'S', note: 'Icon of 24px. Corners of 16px' },
        { property: 'M', note: 'Icon of 28px. Corners of 20px' },
        { property: 'L', note: 'Icon of 36px. Corners of 28px' },
        { property: 'To the edge', note: 'Your page sets it' },
      ],
      tokens: [
        { property: 'Primary container', value: 'background / icon' },
        { property: 'Secondary container', value: 'background / icon' },
        { property: 'Tertiary container', value: 'background / icon' },
        { property: 'Primary', value: 'background / icon' },
        { property: 'Secondary', value: 'background / icon' },
        { property: 'Tertiary', value: 'background / icon' },
        { property: 'Shadow', value: 'shadow', note: 'With `data-mn-lowered`, the first one' },
        { property: 'Corners' },
      ],
      states: [
        { property: 'On hover', note: 'Of the color of the icon. The shadow grows one level' },
        { property: 'On pressing', note: 'The corners close to two thirds' },
        { property: 'With the focus', note: 'A ring, 2px from the button' },
        { property: 'Disabled', note: 'The background and the icon, of --mn-color-on-surface. Without a shadow' },
        { property: 'High contrast', value: 'border', note: 'Instead of the shadow' },
      ],
    },
    accessibility: {
      keyboard: [
        { keys: 'Tab', action: 'Goes to the button.' },
        { keys: 'Enter / Space', action: 'Presses it.' },
      ],
      focus: [
        'A 3px ring goes around the button.',
        'Write it before the content, so that the keyboard gets to it soon.',
      ],
      aria: [{ part: 'FAB', state: '“New entry”' }],
      touchAndContrast: [
        'It is at least 56px, more than the 48 Material asks for.',
        'The icon has a contrast of 4.5:1 or more with the colors of the theme.',
      ],
      reducedMotion: 'With prefers-reduced-motion, the shape changes without movement.',
      verified: ['Contrast, names and sizes in light, in dark and in high contrast (scripts/qa-a11y.ts).'],
      considerations: [
        'If its action is not available, take it away instead of disabling it.',
        'Leave room at the end of the page: what has the focus cannot be covered.',
        'Show its name in a tooltip, for whoever does not know the symbol.',
      ],
    },
    knownIssues: [],
    htmlReplacements: [
      ['<!-- secondary-container, tertiary-container, primary, secondary o tertiary -->', '<!-- secondary-container, tertiary-container, primary, secondary or tertiary -->'],
      ['<!-- Elevación baja -->', '<!-- Lowered -->'],
      ['<!-- Deshabilitado -->', '<!-- Disabled -->'],
      [' label="Nueva entrada"', ' label="New entry"'],
      ['Elevación baja', 'Lowered elevation'],
      ['aria-label="Deshabilitado"', 'aria-label="Disabled"'],
      [
        'Un FAB de 56px con un icono de 24px en el centro',
        'A 56px FAB with a 24px icon in the middle',
      ],
      ['aria-label="Nueva entrada', 'aria-label="New entry'],
      ['New entry, estándar"', 'New entry, standard"'],
      ['New entry, mediano"', 'New entry, medium"'],
      ['New entry, grande"', 'New entry, large"'],
      ['>Cala Blanca<', '>White Cove<'],
      ['>Refugio del Norte<', '>North Refuge<'],
      ['>Dunas del sur<', '>Southern Dunes<'],
      ['>Lago de los Pinos<', '>Pine Lake<'],
      ['>Jueves · 12 fotos<', '>Thursday · 12 photos<'],
      ['>Miércoles · 8 fotos<', '>Wednesday · 8 photos<'],
      ['>Martes · 15 fotos<', '>Tuesday · 15 photos<'],
      ['>9 fotos<', '>9 photos<'],
      ['>12 fotos<', '>12 photos<'],
      ['>8 fotos<', '>8 photos<'],
      ['>Público<', '>Public<'],
      ['>Añadir<', '>Add<'],
      ['>Redactar<', '>Compose<'],
      ['>Compartir<', '>Share<'],
      ['aria-label="En reposo"', 'aria-label="At rest"'],
      ['aria-label="Pruébalo"', 'aria-label="Try it"'],
      ['>El tercero está<', '>The third one is<'],
      ['>en reposo<', '>at rest<'],
    ],
  },

  'extended-fabs': {
    title: 'Extended FABs',
    summary: 'Extended FABs pair an icon and label for the primary action.',
    keywords: ['extended-fab', 'extended', 'fab', 'floating', 'collapsed', 'data-mn-collapsed', 'interpolate-size', 'icon-position'],
    overview: {
      introLead:
        'The extended FAB adds text to the icon: it says what the main action on the screen does.',
      introCaption: 'With text, “Directions” makes sense right away.',
      highlights: [
        'Use it when an icon alone could be read two ways.',
        'One or two words, with or without an icon.',
        'The same sizes and colors as the FAB.',
        'Scrolling down folds it away and leaves just the icon.',
      ],
      examples: [
        {
          title: 'Color',
          description:
            'Three soft tones and three solid ones, just like the FAB.',
          legend: [
            { label: 'Primary container', detail: '· the starting point' },
            { label: 'Secondary container', detail: '· quieter' },
            { label: 'Tertiary container', detail: '· a different accent' },
            { label: 'Primary', detail: '· the most prominent' },
            { label: 'Secondary', detail: '· solid and restrained' },
            { label: 'Tertiary', detail: '· solid with an accent' },
          ],
        },
        {
          title: 'On scroll',
          description:
            'Scroll down the itinerary: the text folds away to make room and returns on the way up.',
        },
        {
          title: 'Sizes',
          description:
            'The same three sizes as the FAB; the text grows with the button.',
          legend: [
            { label: 'Standard', detail: '· on phones, next to other actions' },
            { label: 'Medium', detail: '· recommended almost everywhere' },
            { label: 'Large', detail: '· tablets and wide screens' },
          ],
        },
        {
          title: 'Content',
          description: 'The icon goes first, last, or not at all. The text is always there.',
          legend: [
            { label: 'Icon first', detail: '· the usual' },
            { label: 'Icon last', detail: '· to move forward or leave' },
            { label: 'Text only', detail: '· when the symbol adds nothing' },
          ],
        },
      ],
      guidelines: [
        {
          title: 'One or two words',
          caption: 'Start with the verb and stop there: “Add stop,” “Book.”',
        },
        {
          title: 'Long sentences',
          caption: 'Text like this covers the content and takes longer to read than a short button.',
        },
        {
          title: 'Above the bar',
          caption: 'Place it over the content and leave the navigation clear.',
        },
        {
          title: 'Folded from the start',
          caption: 'If nobody has seen the text, the icon explains nothing. Show it extended on arrival.',
        },
      ],
    },
    develop: {
      intro: 'It is the same `.mn-fab`, with its text in a `<span>`.',
      usageTabLabels: ['HTML'],
      examples: [
        { title: 'In React', description: 'On scrolling down it folds, and only the icon is left.' },
        { title: 'In Vue', description: 'With `href` it is a link.' },
      ],
      attributes: [
        'On a `<button>` or an `<a>`, with the text in a `<span>`.',
        'Folds the text and leaves the icon. Your page puts it on and takes it off.',
        'Its color. The first three are soft, and the others, solid.',
        'It is 56, 80 or 96px tall.',
        'With less shadow, to go on something that already has its own.',
        'It cannot be used.',
      ],
      notes: [
        'The icon goes before or after the text, in the order you write them.',
        'Folded, it keeps its name: it does not need `aria-label`.',
        'If you import the CSS by component: fab-toolbar.min.css.',
      ],
    },
    specs: {
      anatomy: {
        title: 'Anatomy of an extended FAB',
        caption: 'The 56px one, with its icon before the text.',
        parts: [
          { label: 'Background', detail: '· 56px tall, with 16px corners' },
          { label: 'Icon', detail: '· optional, 24px' },
          { label: 'Gap', detail: '· 8px' },
          { label: 'Text', detail: '· 16px' },
          { label: 'Padding', detail: '· 16px on each side' },
        ],
      },
      measurements: [
        { property: 'S', note: 'Padding of 16px. Icon of 24px, 8px from the text. Corners of 16px' },
        { property: 'M', note: 'Padding of 26px. Icon of 28px, 12px from the text. Corners of 20px' },
        { property: 'L', note: 'Padding of 28px. Icon of 36px, 16px from the text. Corners of 28px' },
        { property: 'Folded', note: 'As wide as it is tall. The icon does not move' },
        { property: 'To the edge', note: 'Your page sets it' },
      ],
      tokens: [
        { property: 'Colors', value: 'background / text', note: 'The others are the same as those of the FAB' },
        { property: 'Shadow', value: 'shadow', note: 'With `data-mn-lowered`, the first one' },
        { property: 'Corners' },
        { property: 'Type', note: 'In M, 22px. In L, 24px' },
        { property: 'Motion', note: 'How long it takes to fold' },
      ],
      states: [
        { property: 'On hover', note: 'Of the color of the text. The shadow grows one level' },
        { property: 'On pressing', note: 'The corners close to two thirds' },
        { property: 'With the focus', note: 'A ring, 2px from the button' },
        { property: 'Disabled', note: 'The background and the text, of --mn-color-on-surface. Without a shadow' },
        { property: 'High contrast', value: 'border', note: 'Instead of the shadow' },
      ],
    },
    accessibility: {
      keyboard: [
        { keys: 'Tab', action: 'Goes to the button.' },
        { keys: 'Enter / Space', action: 'Presses it.' },
      ],
      focus: [
        'A 3px ring goes around the button, also when folded.',
        'Write it before the content, so that the keyboard gets to it soon.',
      ],
      aria: [{ part: 'FAB', state: 'Its name is its text, also when folded' }],
      touchAndContrast: [
        'It is at least 56px, more than the 48 Material asks for.',
        'The text has a contrast of 4.5:1 or more with the colors of the theme.',
      ],
      reducedMotion: 'With prefers-reduced-motion, it folds without movement.',
      verified: ['Contrast, names and sizes in light, in dark and in high contrast (scripts/qa-a11y.ts).'],
      considerations: [
        'If its action is not available, take it away instead of disabling it.',
        'Show it unfolded when the page opens: folded, only a symbol can be seen.',
      ],
    },
    knownIssues: [],
    htmlReplacements: [
      ['<!-- secondary-container, tertiary-container, primary, secondary o tertiary -->', '<!-- secondary-container, tertiary-container, primary, secondary or tertiary -->'],
      ['<!-- s, m o l -->', '<!-- s, m or l -->'],
      ['Cafetería del norte', 'Northside café'],
      ['Mirador del río', 'River overlook'],
      ['Galería botánica', 'Botanical gallery'],
      ['Cena en la terraza', 'Terrace dinner'],
      ['Añadir etapa', 'Add stop'],
      ['>Redactar<', '>Compose<'],
      ['>Continuar<', '>Continue<'],
      [
        'Un FAB extendido de 56px de alto, con icono y texto',
        'An extended FAB 56px tall, with an icon and text',
      ],
      ['>Sábado<', '>Saturday<'],
      ['>Domingo<', '>Sunday<'],
      ['>4 etapas<', '>4 stops<'],
      ['>3 etapas<', '>3 stops<'],
      ['>Añadir una etapa nueva<', '>Add a brand new stop<'],
      ['>Añadir<', '>Add<'],
      ['>Cómo llegar<', '>Directions<'],
      ['>A 12 min a pie<', '>12 min walk<'],
      ['>Horno de leña<', '>Wood-fired bakery<'],
      ['>Paseo por la costa<', '>Coastal walk<'],
      ['>Taller de cerámica<', '>Pottery workshop<'],
      ['>Etapa nueva<', '>New stop<'],
      ['>Elige lugar y hora<', '>Choose a place and time<'],
      ['aria-label="Itinerario del fin de semana"', 'aria-label="Weekend itinerary"'],
      ['>Sin desplazar<', '>Without scrolling<'],
      ['>Recogido<', '>Folded<'],
      ['>Reservar<', '>Book<'],
      ['>Viaje<', '>Trip<'],
      ['>Buscar<', '>Search<'],
      ['>Guardado<', '>Saved<'],
    ],
  },

  'fab-menu': {
    title: 'FAB menu',
    summary: 'FAB menus expand two to six related actions from a FAB.',
    keywords: ['fab-menu', 'fab menu', 'fab', 'mn-fab-menu', 'speed dial', 'cascade'],
    overview: {
      introLead:
        'The FAB menu unfolds two to six related actions from a FAB.',
      introCaption: 'Once open, the FAB becomes the close button.',
      highlights: [
        'Two to six actions, always with text.',
        'It opens from a FAB of any size and takes on its color.',
        'The options cascade out, starting with the one closest to the FAB.',
        'It closes when you choose, tap outside, or press Esc.',
      ],
      examples: [
        {
          title: 'In context',
          description:
            'Open the menu and pick what to create: it will land at the top of the list.',
        },
        {
          title: 'Color',
          description:
            'The options take the soft tone of the FAB; the close button takes the solid one.',
          legend: [
            { label: 'Primary', detail: '· the starting point' },
            { label: 'Secondary', detail: '· quieter' },
            { label: 'Tertiary', detail: '· a different accent' },
          ],
        },
        {
          title: 'Sizes',
          description:
            'The menu is the same with any FAB; the larger ones shrink as it opens.',
          legend: [
            { label: 'Standard', detail: '· keeps its size' },
            { label: 'Medium', detail: '· shrinks toward its corner' },
            { label: 'Large', detail: '· does too, and frees more room' },
          ],
        },
      ],
      guidelines: [
        {
          title: 'Actions that belong together',
          caption: 'Two to six, all with the same purpose. Here, creating something new.',
        },
        {
          title: 'Icons only',
          caption: 'Every option carries its text. Without it, people have to guess.',
        },
        {
          title: 'Each at its own width',
          caption: 'The button fits its text and lines up with the trailing edge, never cutting it.',
        },
        {
          title: 'No icons',
          caption: 'It works, but a clear icon helps people find each option faster.',
        },
      ],
    },
    develop: {
      intro: 'A FAB that opens a few actions. `<mn-fab-menu>` wraps them; in HTML they are joined by the `id` of the menu.',
      usageTabLabels: ['Web Component', 'HTML', 'JavaScript'],
      examples: [
        { title: 'Downward', description: 'For a FAB at the top. It opens to a side too.' },
        { title: 'In React', description: 'The FAB goes in `trigger`, and the actions, inside.' },
        { title: 'In Vue', description: 'With `href`, the actions are links.' },
      ],
      attributes: [
        'On the FAB. The `id` of its menu.',
        'The actions, from two to six.',
        'Each action, on a `<button>` or an `<a>`.',
        'On `.mn-fab-menu`. Where it opens to, if there is room.',
        'On `.mn-fab-menu`. Pixels to the FAB.',
        'On `.mn-fab-menu`. The color of the actions. Without it, the one of its FAB.',
      ],
      jsApi: ['Joins a FAB with its menu. Options: `menu`, `direction`, `offset` and `onOpenChange`. Returns how to undo it.'],
      events: [
        'On `.mn-fab-menu` or on `<mn-fab-menu>`. It opens, or it starts to close. `{ open }`. It does not bubble.',
        'On the action that is chosen. The menu closes right after.',
      ],
      notes: [
        'When it opens, a medium or large FAB shrinks to 56px, toward its corner.',
        'If you import the CSS by component: fab-toolbar.min.css.',
      ],
    },
    specs: {
      anatomy: {
        title: 'Anatomy of an open FAB menu',
        caption: 'The actions go over the button, aligned to its trailing edge.',
        parts: [
          { label: 'Margin', detail: '· 6px, for the focus ring' },
          { label: 'Action', detail: '· 56px tall' },
          { label: 'Trailing edge', detail: '· each action grows from it' },
          { label: 'Close button', detail: '· a 56px circle' },
        ],
      },
      measurements: [
        { property: 'Action', note: 'Its height. Padding of 24px. Icon of 24px, 8px from the text' },
        { property: 'Between actions' },
        { property: 'To the button' },
        { property: 'Close button', note: 'With a 20px icon' },
        { property: 'If they do not fit', value: 'it scrolls', note: 'The ones next to the button stay in view' },
      ],
      tokens: [
        { property: 'Actions, primary', value: 'background / text' },
        { property: 'Actions, secondary', value: 'background / text' },
        { property: 'Actions, tertiary', value: 'background / text' },
        { property: 'Close button', value: 'background / icon', note: 'Or the solid one of its color' },
        { property: 'Corners', value: 'round' },
        { property: 'Type' },
        { property: 'On opening', note: 'One after another, from the one closest to the button. On closing, 140 ms' },
      ],
      states: [
        { property: 'On hover and on pressing', note: 'Of the color of the text' },
        { property: 'With the focus', note: 'A ring, 2px from the action' },
        { property: 'Disabled', note: 'The background and the text, of --mn-color-on-surface' },
        { property: 'High contrast', value: 'border' },
      ],
    },
    accessibility: {
      keyboard: [
        { keys: 'Enter / Space', action: 'On the FAB, opens or closes the menu. On an action, chooses it.' },
        { keys: '↑ / ↓', action: 'Opens the menu and goes from one action to another.' },
        { keys: 'Home / End', action: 'Goes to the first or the last one.' },
        { keys: 'Letters', action: 'Goes to the action that starts with them.' },
        { keys: 'Tab', action: 'Goes from the FAB to the actions. On leaving them, the menu closes.' },
        { keys: 'Escape', action: 'Closes the menu.' },
      ],
      focus: ['On opening, it stays on the FAB, which now closes the menu.', 'On choosing an action or with Escape, it goes back to it.'],
      aria: [
        { part: 'FAB', state: '“Create”, true / false' },
        { part: 'Menu', state: 'The name of its FAB' },
        { part: 'Action', state: 'If it cannot be used' },
      ],
      touchAndContrast: [
        'Each action is 56px tall.',
        'The text has a contrast of 4.5:1 or more with the colors of the theme.',
      ],
      reducedMotion: 'With prefers-reduced-motion, all the actions show at once and without movement.',
      verified: [
        'The keys, the pointer and where the focus stays, in Chromium, Firefox and WebKit (scripts/browser-checks/menus.ts).',
        'Contrast, names and sizes with the menu open, in light, in dark and in high contrast (scripts/qa-a11y.ts).',
      ],
      considerations: [
        'All the actions have text.',
        'What is under them can still be used: do not cover another control completely.',
      ],
    },
    knownIssues: [],
    htmlReplacements: [
      ['label="Crear"', 'label="Create"'],
      ['label="Crear, estándar"', 'label="Create, standard"'],
      ['label="Crear, mediano"', 'label="Create, medium"'],
      ['label="Crear, grande"', 'label="Create, large"'],
      ['</svg> Carpeta<', '</svg> Folder<'],
      ['</svg> Documento<', '</svg> Document<'],
      ['</svg> Foto<', '</svg> Photo<'],
      ['</svg> Escanear<', '</svg> Scan<'],
      ['</svg> Nota<', '</svg> Note<'],
      ['/> Nota', '/> Note'],
      ['/> Evento', '/> Event'],
      ['<!-- En HTML -->', '<!-- In HTML -->'],
      ['>Mi espacio<', '>My space<'],
      ['>Nueva nota<', '>New note<'],
      ['>Compartir<', '>Share<'],
      ['>Proyectos<', '>Projects<'],
      ['14 carpetas', '14 folders'],
      ['>Facturas<', '>Invoices<'],
      ['32 archivos', '32 files'],
      ['Guía de marca', 'Brand guide'],
      ['>Bocetos<', '>Sketches<'],
      ['24 láminas', '24 boards'],
      ['>Carpeta<', '>Folder<'],
      ['>Escanear<', '>Scan<'],
      ['>Foto<', '>Photo<'],
      [
        'Acciones de 56px de alto, a 4px una de otra, sobre un botón redondo de 56px que las cierra',
        'Actions 56px tall, 4px from one another, over a round 56px button that closes them',
      ],
      ['>Documento<', '>Document<'],
      ['>Carpeta compartida<', '>Shared folder<'],
      ['>Editada hoy<', '>Edited today<'],
      ['>Ahora mismo<', '>Just now<'],
      ['>Carpeta sin título<', '>Untitled folder<'],
      ['data-done="Carpeta sin título"', 'data-done="Untitled folder"'],
      ['data-done="Documento sin título"', 'data-done="Untitled document"'],
      ['data-done="Foto sin título"', 'data-done="Untitled photo"'],
      ['data-done="Escaneo sin título"', 'data-done="Untitled scan"'],
    ],
  },
};
