/**
 * @moni-labs/ui/internal — What `@moni-labs/ui-elements`, `@moni-labs/ui-react`, `@moni-labs/ui-vue` and this documentation share with the core.
 * It is not for the page: it can change in any version, without notice.
 */
export { requestClose } from './a11y/index.ts';
export { type DateLimits, dateProblem } from './advanced/date-text.ts';
export { dayOf } from './advanced/dates.ts';
export { numberLimits, numberProblem } from './advanced/number-field.ts';
export { computeFabMenuStagger } from './advanced/stagger.ts';
export {
  FIRST_STATE,
  nextSort,
  pageCountOf,
  pageNumbers,
  readerOf,
  resized,
  sizesOf,
  type TableView,
  toggled,
  valueOf,
  viewOf,
} from './advanced/table-model.ts';
export { paintAtOnce } from './enhancers/at-once.ts';
export { emitState, emitValue } from './events.ts';
export { errorText, messageFor } from './forms/validate.ts';
export { muteInnerEvents } from './forms/value.ts';
export {
  ICON_ADD,
  ICON_CALENDAR,
  ICON_CHECK,
  ICON_CLOSE,
  ICON_COLUMNS,
  ICON_DOWN,
  ICON_DROP,
  ICON_NEXT,
  ICON_PREV,
  ICON_REMOVE,
  ICON_SEARCH,
  ICON_SORT,
  svgIcon,
} from './icons/svg.ts';
export { localeOf } from './locale.ts';
export { whenReleased } from './observers/index.ts';
export { kebabCase } from './options.ts';
export { DEFAULT_PREFIX, getComponentDefaults, getLabel, getLabels, nextId, resetIdCounter } from './prefix.ts';
export { springDuration, springStep } from './springs.ts';
