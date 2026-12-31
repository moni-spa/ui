/**
 * Zero-dependency ES/EN internationalization module for the Moni UI documentation SPA.
 *
 * Resolution priority in `initLang()`:
 * 1. `?lang=en|es` query parameter on the current URL
 * 2. `localStorage` entry under `LANG_STORAGE_KEY`
 * 3. Default `'es'`
 */

import type { ComponentCategory, ComponentTabId, DocLang, DocSectionId } from './types.ts';

export const LANG_STORAGE_KEY = 'moni-ui-docs-lang-v1';

const ES_MESSAGES = {
  // Primary nav sections
  'nav.home': 'Inicio',
  'nav.empezar': 'Empezar',
  'nav.desarrollar': 'Desarrollar',
  'nav.estilos': 'Estilos',
  'nav.componentes': 'Componentes',

  // Component tabs
  'tab.resumen': 'Resumen',
  'tab.guia': 'Guía',
  'tab.desarrollo': 'Desarrollo',
  'tab.especificaciones': 'Especificaciones',
  'tab.accesibilidad': 'Accesibilidad',
  'tab.short.resumen': 'Resumen',
  'tab.short.guia': 'Guía',
  'tab.short.desarrollo': 'Código',
  'tab.short.especificaciones': 'Medidas',
  'tab.short.accesibilidad': 'Accesib.',

  // Component categories
  'category.Acciones': 'Acciones',
  'category.Comunicación': 'Comunicación',
  'category.Contención': 'Contención',
  'category.Navegación': 'Navegación',
  'category.Selección': 'Selección',
  'category.Entradas de texto': 'Entradas de texto',

  // Component groups (menu and catalog)
  'compGroup.buttons': 'Botones',
  'compGroup.navigation': 'Navegación',
  'compGroup.other': 'Todos los demás componentes',
  'compGroup.extras': 'Extras de Moni UI',

  // Shell UI
  'shell.skipToContent': 'Saltar al contenido',
  'shell.primaryNavAria': 'Navegación principal',
  'shell.mobileNavAria': 'Navegación principal móvil',
  'shell.sectionNavAria': 'Navegación de sección',
  'shell.fullMenuAria': 'Menú completo de documentación',
  'shell.openMenu': 'Abrir menú de navegación',
  'shell.closeMenu': 'Cerrar menú',
  'shell.breadcrumbHome': 'Inicio',
  'shell.breadcrumbAria': 'Ruta de navegación',
  'shell.toggleGroups': 'Expandir o contraer grupos',
  'shell.filterMenuPlaceholder': 'Filtrar menú…',
  'shell.filterMobilePlaceholder': 'Filtrar páginas y componentes…',
  'shell.openSectionIndex': 'Abrir índice de sección',
  'shell.closePanel': 'Cerrar panel',
  'shell.prefixBadge': 'prefijo: {prefix}',
  'shell.prefixResetAria': 'Restablecer prefijo a mn',
  'shell.prefixResetSnackbar': 'Prefijo restablecido a mn',
  'shell.languageToggle': 'Cambiar idioma',
  'shell.langSwitched': 'Idioma: Español',
  'shell.close': 'Cerrar',
  'shell.docTitle': 'Moni UI — Documentación',
  'shell.demos': 'Demos',
  'shell.qaHub': 'Hub QA',
  'shell.lab': 'Lab',
  'shell.workbench': 'Workbench',

  // Search
  'search.openAria': 'Buscar en la documentación (Ctrl+K)',
  'search.openTitle': 'Buscar (Ctrl+K)',
  'search.dialogAria': 'Buscar en la documentación',
  'search.placeholder': 'Buscar en Moni UI…',
  'search.closeAria': 'Cerrar búsqueda',
  'search.resultsAria': 'Resultados de búsqueda',
  'search.empty': 'Sin resultados para "{query}"',
  'search.suggestionsLabel': 'Sugerencias',
  'search.statusOne': '{count} resultado',
  'search.statusMany': '{count} resultados',
  'search.entriesCount': '{count} entradas',
  'search.shortcutNavigate': 'Navegar',
  'search.shortcutOpen': 'Abrir',
  'search.shortcutClose': 'Cerrar',
  'search.filter.all': 'Todos',
  'search.filter.components': 'Componentes',
  'search.filter.guides': 'Guías',
  'search.filter.tokens': 'Tokens',
  'search.filter.tools': 'Herramientas',
  'search.filter.api': 'API',
  'search.clearAria': 'Limpiar búsqueda',
  'search.filterGroupAria': 'Filtrar resultados por tipo',

  // Table of contents
  'toc.heading': 'En esta página',

  // Code blocks & examples
  'code.copy': 'Copiar',
  'code.copied': 'Copiado',
  'code.copyAria': 'Copiar código',
  'code.copySuccess': 'Código copiado',
  'code.copyError': 'No se pudo copiar al portapapeles',
  'code.label': 'Código',
  'code.show': 'Ver código',
  'code.hide': 'Ocultar código',
  'code.backdropAria': 'Cambiar el fondo de los ejemplos',
  'code.backdropTitle': 'Fondo de los ejemplos',
  'code.invertStageAria': 'Invertir tema claro/oscuro en esta vista previa',
  'code.invertStageTitle': 'Invertir tema en este bloque',
  'code.invertHeroAria': 'Invertir tema claro/oscuro en la escena',
  'code.invertHeroTitle': 'Invertir tema en la escena',

  // Pager
  'pager.aria': 'Paginación',
  'pager.prev': 'Anterior',
  'pager.next': 'Siguiente',

  // Footer
  'footer.tagline': 'Componentes y estilos de Material Design 3 Expressive.',
  'footer.guides': 'Guías',
  'footer.project': 'El proyecto',
  'footer.tools': 'Herramientas',
  'footer.why': 'Por qué Moni UI',
  'footer.browsers': 'Navegadores y dudas',
  'footer.accessibility': 'Accesibilidad',
  'footer.news': 'Novedades',
  'footer.license': 'Licencia y privacidad',
  'footer.demos': 'Demos',
  'footer.playground': 'Playground',
  'footer.workbench': 'Workbench',
  'footer.lab': 'Lab',
  'footer.assistants': 'Editores e IA',

  // Theme Studio
  'studio.title': 'Theme Studio',
  'studio.openAria': 'Abrir Theme Studio',
  'studio.closeAria': 'Cerrar Studio',
  'studio.seedColor': 'Color semilla',
  'studio.variant': 'Variante HCT',
  'studio.scheme': 'Esquema',
  'studio.scheme.auto': 'Automático',
  'studio.scheme.light': 'Claro',
  'studio.scheme.dark': 'Oscuro',
  'studio.contrast': 'Contraste',
  'studio.contrast.standard': 'Estándar',
  'studio.contrast.medium': 'Medio',
  'studio.contrast.high': 'Alto',
  'studio.motion': 'Movimiento',
  'studio.motion.expressive': 'Expresivo',
  'studio.motion.standard': 'Estándar',
  'studio.motion.reduced': 'Reducido',
  'studio.density': 'Densidad',
  'studio.density.0': 'Normal (0)',
  'studio.density.-1': 'Compacta (-1)',
  'studio.density.-2': 'Densa (-2)',
  'studio.density.-3': 'Muy densa (-3)',
  'studio.rtl': 'Dirección RTL',
  'studio.strongFocus': 'Foco reforzado',
  'studio.palettePreview': 'Vista previa de paleta',
  'studio.exportSection': 'Exportar y compartir',
  'studio.imageSection': 'Extraer semilla desde imagen',
  'studio.imageDropLabel': 'Arrastra una imagen o haz clic para subir',
  'studio.imageDropHint': 'PNG, JPG, WebP o SVG · local en tu navegador',
  'studio.imageApply': 'Aplicar semilla',
  'studio.imageClear': 'Quitar',
  'studio.imageExtracted': 'Semilla extraída: {hex}',
  'studio.imageApplied': 'Semilla {hex} aplicada desde imagen',
  'studio.imageError': 'No se pudo leer la imagen seleccionada',
  'studio.imageSampleLabel': 'O prueba una imagen de ejemplo:',
  'studio.imageSampleSunset': 'Atardecer',
  'studio.imageSampleForest': 'Bosque',
  'studio.imageSampleOcean': 'Océano',
  'studio.resetDefaults': 'Restablecer valores',
  'studio.exportCss': 'Exportar CSS',
  'studio.exportJson': 'Exportar JSON',
  'studio.exportTailwind': 'Exportar Tailwind',
  'studio.copyShareUrl': 'Copiar enlace',
  'studio.resetSnackbar': 'Tema restablecido',
  'studio.exportCopied': '{format} copiado al portapapeles',
  'studio.schemeCycle.light': 'Modo claro',
  'studio.schemeCycle.dark': 'Modo oscuro',
  'studio.switchToLight': 'Cambiar a modo claro',
  'studio.switchToDark': 'Cambiar a modo oscuro',
  'studio.motionToggleAria': 'Alternar movimiento reducido',
  'studio.motionReducedOn': 'Movimiento reducido activado',
  'studio.motionReducedOff': 'Movimiento expresivo activado',
  'studio.configurePrefix': 'Configurar prefijo de código',

  // Catalog
  'catalog.title': 'Catálogo de componentes',
  'catalog.description': '{count} componentes interactivos, en el orden de la documentación de Material 3.',
  'catalog.categoriesAria': 'Grupos',
  'catalog.searchPlaceholder': 'Buscar componentes…',
  'catalog.filter.all': 'Todos',
  'catalog.filter.css': 'CSS',
  'catalog.filter.cssJs': 'CSS y JavaScript',
  'catalog.filter.wc': 'Web component',
  'catalog.view.grid': 'Cuadrícula',
  'catalog.view.list': 'Lista compacta',
  'catalog.countOne': '{count} componente',
  'catalog.countMany': '{count} componentes',
  'catalog.resultsCount': '{shown} de {total} componentes',
  'catalog.empty': 'Ningún componente coincide con los filtros actuales.',
  'catalog.clearFilters': 'Limpiar filtros',
  'catalog.techGroupAria': 'Cómo se usa',
  'catalog.viewGroupAria': 'Vista',

  // Component detail sections
  'comp.tabsAria': 'Secciones del componente',
  'comp.usage': 'Uso básico',
  'comp.codeExamples': 'Ejemplos de código',
  'comp.classesAttributes': 'Clases y atributos',
  'comp.jsApi': 'JavaScript',
  'comp.tags': 'Web component',
  'comp.tagsIntro': 'De `@moni-labs/ui-elements`. Cada atributo es también una propiedad del elemento: `value-start` es `valueStart`.',
  'comp.frameworks': 'React y Vue',
  'comp.frameworksIntro': 'De `@moni-labs/ui-react` y `@moni-labs/ui-vue`, con los mismos nombres. En Vue, `onChange` es `@change` y lo que lleva contenido puede ir en su slot.',
  'comp.vueModels': 'En Vue, además: {models}.',
  'comp.default': 'Por defecto',
  'comp.events': 'Eventos',
  'comp.notes': 'Notas',
  'comp.knownIssues': 'Problemas conocidos',
  'comp.guidelines': 'Guía de uso',
  'comp.guideline.do': 'Correcto',
  'comp.guideline.reset': 'Volver a empezar',
  'comp.guideline.pause': 'Pausar animaciones',
  'comp.guideline.play': 'Reproducir animaciones',
  'comp.guideline.dont': 'Evitar',
  'comp.guideline.caution': 'Precaución',
  'comp.anatomy': 'Anatomía',
  'comp.measurements': 'Medidas',
  'comp.tokens': 'Colores y formas',
  'comp.statesDensity': 'Estados',
  'comp.a11yIntro': 'Lo que es solo de este componente. Lo que vale para todos está en la [guía de accesibilidad](#/desarrollar/accesibilidad).',
  'comp.keyboard': 'Con el teclado',
  'comp.focus': 'El foco',
  'comp.aria': 'Para lectores de pantalla',
  'comp.touchContrast': 'Tacto y contraste',
  'comp.reducedMotion': 'Movimiento reducido',
  'comp.verified': 'Comprobado',
  'comp.considerations': 'Te toca a ti',
  'comp.openWorkbench': 'Abrir en Workbench',
  'comp.openCapture': 'Abrir en Capture',
  'comp.openLab': 'Abrir en el Lab',
  'comp.openWorkbenchShort': 'Workbench',
  'comp.openCaptureShort': 'Capture',
  'comp.openLabShort': 'Lab',
  'comp.filterSpecsPlaceholder': 'Busca una medida o un color',
  'comp.filterSpecsAria': 'Buscar en las tablas',
  'comp.specsPanelTitle': 'Todos los valores',
  'comp.specsPanelSubtitle': 'Medidas, colores y cómo cambia en cada estado.',
  'comp.specsIntro': 'Cuánto mide, de qué color es y cómo cambia al usarlo.',
  'comp.rowOne': '{count} fila',
  'comp.rowMany': '{count} filas',

  // Accessibility interactive benches

  // Tables
  'table.property': 'Propiedad',
  'table.tokenOrAttr': 'Variable o atributo',
  'table.value': 'Valor',
  'table.notes': 'Notas',
  'table.key': 'Tecla',
  'table.behavior': 'Qué hace',
  'table.part': 'Parte',
  'table.role': 'Rol',
  'table.attributes': 'Atributos',
  'table.state': 'Estado',
} as const;

export type I18nKey = keyof typeof ES_MESSAGES;

const EN_MESSAGES: Readonly<Record<I18nKey, string>> = {
  // Primary nav sections
  'nav.home': 'Home',
  'nav.empezar': 'Get started',
  'nav.desarrollar': 'Develop',
  'nav.estilos': 'Styles',
  'nav.componentes': 'Components',

  // Component tabs
  'tab.resumen': 'Overview',
  'tab.guia': 'Guidelines',
  'tab.desarrollo': 'Develop',
  'tab.especificaciones': 'Specs',
  'tab.accesibilidad': 'Accessibility',
  'tab.short.resumen': 'Overview',
  'tab.short.guia': 'Guide',
  'tab.short.desarrollo': 'Dev',
  'tab.short.especificaciones': 'Specs',
  'tab.short.accesibilidad': 'A11y',

  // Component categories
  'category.Acciones': 'Actions',
  'category.Comunicación': 'Communication',
  'category.Contención': 'Containment',
  'category.Navegación': 'Navigation',
  'category.Selección': 'Selection',
  'category.Entradas de texto': 'Text inputs',

  // Component groups (menu and catalog)
  'compGroup.buttons': 'Buttons',
  'compGroup.navigation': 'Navigation',
  'compGroup.other': 'All other components',
  'compGroup.extras': 'Moni UI extras',

  // Shell UI
  'shell.skipToContent': 'Skip to content',
  'shell.primaryNavAria': 'Primary navigation',
  'shell.mobileNavAria': 'Mobile primary navigation',
  'shell.sectionNavAria': 'Section navigation',
  'shell.fullMenuAria': 'Full documentation menu',
  'shell.openMenu': 'Open navigation menu',
  'shell.closeMenu': 'Close menu',
  'shell.breadcrumbHome': 'Home',
  'shell.breadcrumbAria': 'Breadcrumb',
  'shell.toggleGroups': 'Expand or collapse groups',
  'shell.filterMenuPlaceholder': 'Filter menu…',
  'shell.filterMobilePlaceholder': 'Filter pages and components…',
  'shell.openSectionIndex': 'Open section index',
  'shell.closePanel': 'Close panel',
  'shell.prefixBadge': 'prefix: {prefix}',
  'shell.prefixResetAria': 'Reset prefix to mn',
  'shell.prefixResetSnackbar': 'Prefix reset to mn',
  'shell.languageToggle': 'Switch language',
  'shell.langSwitched': 'Language: English',
  'shell.close': 'Close',
  'shell.docTitle': 'Moni UI — Documentation',
  'shell.demos': 'Demos',
  'shell.qaHub': 'QA Hub',
  'shell.lab': 'Lab',
  'shell.workbench': 'Workbench',

  // Search
  'search.openAria': 'Search documentation (Ctrl+K)',
  'search.openTitle': 'Search (Ctrl+K)',
  'search.dialogAria': 'Search documentation',
  'search.placeholder': 'Search Moni UI…',
  'search.closeAria': 'Close search',
  'search.resultsAria': 'Search results',
  'search.empty': 'No results for "{query}"',
  'search.suggestionsLabel': 'Suggestions',
  'search.statusOne': '{count} result',
  'search.statusMany': '{count} results',
  'search.entriesCount': '{count} entries',
  'search.shortcutNavigate': 'Navigate',
  'search.shortcutOpen': 'Open',
  'search.shortcutClose': 'Close',
  'search.filter.all': 'All',
  'search.filter.components': 'Components',
  'search.filter.guides': 'Guides',
  'search.filter.tokens': 'Tokens',
  'search.filter.tools': 'Tools',
  'search.filter.api': 'API',
  'search.clearAria': 'Clear search',
  'search.filterGroupAria': 'Filter results by kind',

  // Table of contents
  'toc.heading': 'On this page',

  // Code blocks & examples
  'code.copy': 'Copy',
  'code.copied': 'Copied',
  'code.copyAria': 'Copy code',
  'code.copySuccess': 'Code copied',
  'code.copyError': 'Could not copy to clipboard',
  'code.label': 'Code',
  'code.show': 'View code',
  'code.hide': 'Hide code',
  'code.backdropAria': 'Change the backdrop of the examples',
  'code.backdropTitle': 'Backdrop of the examples',
  'code.invertStageAria': 'Toggle light/dark theme in this preview',
  'code.invertStageTitle': 'Toggle theme in this block',
  'code.invertHeroAria': 'Toggle light/dark theme in this scene',
  'code.invertHeroTitle': 'Toggle theme in scene',

  // Pager
  'pager.aria': 'Pagination',
  'pager.prev': 'Previous',
  'pager.next': 'Next',

  // Footer
  'footer.tagline': 'Material Design 3 Expressive components and styles.',
  'footer.guides': 'Guides',
  'footer.project': 'The project',
  'footer.tools': 'Tools',
  'footer.why': 'Why Moni UI',
  'footer.browsers': 'Browsers and questions',
  'footer.accessibility': 'Accessibility',
  'footer.news': 'What is new',
  'footer.license': 'License and privacy',
  'footer.demos': 'Demos',
  'footer.playground': 'Playground',
  'footer.workbench': 'Workbench',
  'footer.lab': 'Lab',
  'footer.assistants': 'Editors and AI',

  // Theme Studio
  'studio.title': 'Theme Studio',
  'studio.openAria': 'Open Theme Studio',
  'studio.closeAria': 'Close Studio',
  'studio.seedColor': 'Seed color',
  'studio.variant': 'HCT variant',
  'studio.scheme': 'Scheme',
  'studio.scheme.auto': 'Auto',
  'studio.scheme.light': 'Light',
  'studio.scheme.dark': 'Dark',
  'studio.contrast': 'Contrast',
  'studio.contrast.standard': 'Standard',
  'studio.contrast.medium': 'Medium',
  'studio.contrast.high': 'High',
  'studio.motion': 'Motion',
  'studio.motion.expressive': 'Expressive',
  'studio.motion.standard': 'Standard',
  'studio.motion.reduced': 'Reduced',
  'studio.density': 'Density',
  'studio.density.0': 'Normal (0)',
  'studio.density.-1': 'Compact (-1)',
  'studio.density.-2': 'Dense (-2)',
  'studio.density.-3': 'Very dense (-3)',
  'studio.rtl': 'RTL direction',
  'studio.strongFocus': 'Strong focus',
  'studio.palettePreview': 'Live palette preview',
  'studio.exportSection': 'Export & share',
  'studio.imageSection': 'Extract seed from image',
  'studio.imageDropLabel': 'Drop an image or click to upload',
  'studio.imageDropHint': 'PNG, JPG, WebP, or SVG · stays local in browser',
  'studio.imageApply': 'Apply seed',
  'studio.imageClear': 'Clear',
  'studio.imageExtracted': 'Extracted seed: {hex}',
  'studio.imageApplied': 'Applied seed {hex} from image',
  'studio.imageError': 'Could not read the selected image',
  'studio.imageSampleLabel': 'Or try a sample image:',
  'studio.imageSampleSunset': 'Sunset',
  'studio.imageSampleForest': 'Forest',
  'studio.imageSampleOcean': 'Ocean',
  'studio.resetDefaults': 'Reset defaults',
  'studio.exportCss': 'Export CSS',
  'studio.exportJson': 'Export JSON',
  'studio.exportTailwind': 'Export Tailwind',
  'studio.copyShareUrl': 'Copy share link',
  'studio.resetSnackbar': 'Theme reset to defaults',
  'studio.exportCopied': '{format} copied to clipboard',
  'studio.schemeCycle.light': 'Light mode',
  'studio.schemeCycle.dark': 'Dark mode',
  'studio.switchToLight': 'Switch to light mode',
  'studio.switchToDark': 'Switch to dark mode',
  'studio.motionToggleAria': 'Toggle reduced motion',
  'studio.motionReducedOn': 'Reduced motion enabled',
  'studio.motionReducedOff': 'Expressive motion enabled',
  'studio.configurePrefix': 'Configure code prefix',

  // Catalog
  'catalog.title': 'Component catalog',
  'catalog.description': '{count} interactive components, in the order of the Material 3 docs.',
  'catalog.categoriesAria': 'Groups',
  'catalog.searchPlaceholder': 'Search components…',
  'catalog.filter.all': 'All',
  'catalog.filter.css': 'CSS',
  'catalog.filter.cssJs': 'CSS and JavaScript',
  'catalog.filter.wc': 'Web component',
  'catalog.view.grid': 'Grid',
  'catalog.view.list': 'Compact list',
  'catalog.countOne': '{count} component',
  'catalog.countMany': '{count} components',
  'catalog.resultsCount': '{shown} of {total} components',
  'catalog.empty': 'No components match the current filters.',
  'catalog.clearFilters': 'Clear filters',
  'catalog.techGroupAria': 'How it is used',
  'catalog.viewGroupAria': 'View mode',

  // Component detail sections
  'comp.tabsAria': 'Component sections',
  'comp.usage': 'Usage',
  'comp.codeExamples': 'Code examples',
  'comp.classesAttributes': 'Classes & attributes',
  'comp.jsApi': 'JavaScript',
  'comp.tags': 'Web component',
  'comp.tagsIntro': 'From `@moni-labs/ui-elements`. Every attribute is a property of the element too: `value-start` is `valueStart`.',
  'comp.frameworks': 'React and Vue',
  'comp.frameworksIntro': 'From `@moni-labs/ui-react` and `@moni-labs/ui-vue`, with the same names. In Vue, `onChange` is `@change`, and whatever takes content can go in its slot.',
  'comp.vueModels': 'In Vue, also: {models}.',
  'comp.default': 'Default',
  'comp.events': 'Events',
  'comp.notes': 'Notes',
  'comp.knownIssues': 'Known issues',
  'comp.guidelines': 'Usage guidelines',
  'comp.guideline.do': 'Do',
  'comp.guideline.reset': 'Start over',
  'comp.guideline.pause': 'Pause animations',
  'comp.guideline.play': 'Play animations',
  'comp.guideline.dont': 'Don’t',
  'comp.guideline.caution': 'Caution',
  'comp.anatomy': 'Anatomy',
  'comp.measurements': 'Measurements',
  'comp.tokens': 'Colors and shapes',
  'comp.statesDensity': 'States',
  'comp.a11yIntro': 'What belongs to this component alone. What holds for all of them is in the [accessibility guide](#/desarrollar/accesibilidad).',
  'comp.keyboard': 'With the keyboard',
  'comp.focus': 'The focus',
  'comp.aria': 'For screen readers',
  'comp.touchContrast': 'Touch and contrast',
  'comp.reducedMotion': 'Reduced motion',
  'comp.verified': 'Checked',
  'comp.considerations': 'Up to you',
  'comp.openWorkbench': 'Open in Workbench',
  'comp.openCapture': 'Open in Capture',
  'comp.openLab': 'Open in the Lab',
  'comp.openWorkbenchShort': 'Workbench',
  'comp.openCaptureShort': 'Capture',
  'comp.openLabShort': 'Lab',
  'comp.filterSpecsPlaceholder': 'Look for a measurement or a color',
  'comp.filterSpecsAria': 'Search in the tables',
  'comp.specsPanelTitle': 'Every value',
  'comp.specsPanelSubtitle': 'Measurements, colors, and how it changes in each state.',
  'comp.specsIntro': 'How big it is, what color it has, and how it changes when it is used.',
  'comp.rowOne': '{count} row',
  'comp.rowMany': '{count} rows',

  // Accessibility interactive benches

  // Tables
  'table.property': 'Property',
  'table.tokenOrAttr': 'Variable or attribute',
  'table.value': 'Value',
  'table.notes': 'Notes',
  'table.key': 'Key',
  'table.behavior': 'What it does',
  'table.part': 'Part',
  'table.role': 'Role',
  'table.attributes': 'Attributes',
  'table.state': 'State',
};

const DICTIONARIES: Readonly<Record<DocLang, Readonly<Record<I18nKey, string>>>> = {
  es: ES_MESSAGES,
  en: EN_MESSAGES,
};

let currentLang: DocLang = 'es';

function parseDocLang(value: string | null | undefined): DocLang | null {
  const normalized = (value ?? '').trim().toLowerCase();
  if (normalized === 'en' || normalized === 'es') return normalized;
  return null;
}

function applyDocumentLang(lang: DocLang): void {
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.lang = lang;
  }
}

/** Returns the active documentation language (`'es'` or `'en'`). */
export function getLang(): DocLang {
  return currentLang;
}

/** Sets, persists, and applies the documentation language to `<html lang>`. */
export function setLang(lang: DocLang): DocLang {
  const next: DocLang = parseDocLang(lang) ?? 'es';
  currentLang = next;
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(LANG_STORAGE_KEY, next);
    }
  } catch {
    // storage unavailable
  }
  applyDocumentLang(next);
  return currentLang;
}

/**
 * Initializes language from `?lang=en|es`, falling back to `localStorage`, then `'es'`.
 * Updates `document.documentElement.lang` accordingly.
 */
export function initLang(): DocLang {
  let resolved: DocLang | null = null;

  try {
    if (typeof window !== 'undefined' && window.location) {
      const params = new URLSearchParams(window.location.search);
      resolved = parseDocLang(params.get('lang'));
    }
  } catch {
    // invalid URL context
  }

  if (!resolved) {
    try {
      if (typeof localStorage !== 'undefined') {
        resolved = parseDocLang(localStorage.getItem(LANG_STORAGE_KEY));
      }
    } catch {
      // storage unavailable
    }
  }

  currentLang = resolved ?? 'es';
  applyDocumentLang(currentLang);
  return currentLang;
}

/** Translates a UI key in the active (or specified) language with optional `{var}` interpolation. */
export function t(key: I18nKey, vars?: Record<string, string | number>, lang: DocLang = currentLang): string {
  const dict = DICTIONARIES[lang] ?? DICTIONARIES.es;
  const template = dict[key];
  if (!vars) return template;
  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (match, name: string) =>
    Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : match,
  );
}

const CATEGORY_KEYS: Readonly<Record<ComponentCategory, I18nKey>> = {
  Acciones: 'category.Acciones',
  Comunicación: 'category.Comunicación',
  Contención: 'category.Contención',
  Navegación: 'category.Navegación',
  Selección: 'category.Selección',
  'Entradas de texto': 'category.Entradas de texto',
};

const SECTION_KEYS: Readonly<Record<DocSectionId, I18nKey>> = {
  home: 'nav.home',
  empezar: 'nav.empezar',
  desarrollar: 'nav.desarrollar',
  estilos: 'nav.estilos',
  componentes: 'nav.componentes',
};

const TAB_KEYS: Readonly<Record<ComponentTabId, I18nKey>> = {
  resumen: 'tab.resumen',
  guia: 'tab.guia',
  desarrollo: 'tab.desarrollo',
  especificaciones: 'tab.especificaciones',
  accesibilidad: 'tab.accesibilidad',
};

const TAB_SHORT_KEYS: Readonly<Record<ComponentTabId, I18nKey>> = {
  resumen: 'tab.short.resumen',
  guia: 'tab.short.guia',
  desarrollo: 'tab.short.desarrollo',
  especificaciones: 'tab.short.especificaciones',
  accesibilidad: 'tab.short.accesibilidad',
};

/** Translates a canonical `ComponentCategory` label. */
export function translateCategory(cat: ComponentCategory, lang: DocLang = currentLang): string {
  return t(CATEGORY_KEYS[cat], undefined, lang);
}

/** Translates a `DocSectionId` label. */
export function translateSection(sec: DocSectionId, lang: DocLang = currentLang): string {
  return t(SECTION_KEYS[sec], undefined, lang);
}

/** Translates a `ComponentTabId` label. */
export function translateTab(tab: ComponentTabId, lang: DocLang = currentLang): string {
  return t(TAB_KEYS[tab], undefined, lang);
}

/** Translates a compact `ComponentTabId` label for narrow mobile viewports (`< 460px`). */
export function translateTabShort(tab: ComponentTabId, lang: DocLang = currentLang): string {
  return t(TAB_SHORT_KEYS[tab], undefined, lang);
}

/** Returns `true` when active (or context) documentation language is English. */
export function isEnglish(ctx?: { getLang?: () => DocLang }): boolean {
  return (ctx?.getLang?.() ?? currentLang) === 'en';
}

/** For pages that write each text in both languages, one next to the other: `tr('Guardar', 'Save')`. */
export function translator(ctx: { getLang?: () => DocLang }): (es: string, english: string) => string {
  const en = isEnglish(ctx);
  return (es, english) => (en ? english : es);
}

/** One of two texts, by the language of the docs. */
export function L(es: string, en: string, lang: DocLang = currentLang): string {
  return lang === 'en' ? en : es;
}
