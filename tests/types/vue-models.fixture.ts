/**
 * `v-model` of the Vue components with the `ref` that a page gives them (verified by `bun run typecheck`).
 * A strict project writes `ref('')`, `ref(50)` or `ref<'es' | 'en'>('es')`, and all of them have to fit.
 */
import type {
  ButtonGroup,
  Carousel,
  Checkbox,
  ChipSet,
  CommandPalette,
  DataTable,
  DateField,
  DatePicker,
  Dialog,
  List,
  NativeSelect,
  NavDrawer,
  NavRail,
  NumberField,
  OtpInput,
  Paginator,
  Radio,
  ScrollField,
  SearchBar,
  SearchView,
  Seekbar,
  Select,
  Sheet,
  Slider,
  SplitPane,
  Switch,
  Tabs,
  TextField,
  TimePicker,
  Tree,
} from '../../packages/vue/src/index.ts';

type Constructor = abstract new (...args: any) => { $props: object };
/** The pair that `v-model` or `v-model:name` writes, against what the component takes. */
type Fits<Component extends Constructor, Value, Name extends string = 'modelValue'> = { [Prop in Name]: Value } & {
  [Prop in `onUpdate:${Name}`]: (value: Value) => void;
} extends Pick<Partial<InstanceType<Component>['$props']>, Extract<keyof InstanceType<Component>['$props'], Name | `onUpdate:${Name}`>>
  ? Extract<keyof InstanceType<Component>['$props'], `onUpdate:${Name}`> extends never
    ? never
    : true
  : never;

type Language = 'es' | 'en';

export const _models: {
  buttonGroup: Fits<typeof ButtonGroup, Language>;
  buttonGroupMany: Fits<typeof ButtonGroup, Language[]>;
  carousel: Fits<typeof Carousel, number>;
  checkbox: Fits<typeof Checkbox, boolean>;
  checkboxMany: Fits<typeof Checkbox, Language[]>;
  chipSet: Fits<typeof ChipSet, string>;
  chipSetMany: Fits<typeof ChipSet, string[]>;
  commandPalette: Fits<typeof CommandPalette, boolean>;
  dataTable: Fits<typeof DataTable, { pageSize?: number }>;
  dateField: Fits<typeof DateField, string>;
  datePicker: Fits<typeof DatePicker, string>;
  datePickerStart: Fits<typeof DatePicker, string, 'valueStart'>;
  dialog: Fits<typeof Dialog, boolean>;
  dialogOpen: Fits<typeof Dialog, boolean, 'open'>;
  list: Fits<typeof List, Language>;
  listMany: Fits<typeof List, string[]>;
  nativeSelect: Fits<typeof NativeSelect, Language>;
  navDrawer: Fits<typeof NavDrawer, boolean>;
  navRail: Fits<typeof NavRail, boolean>;
  numberField: Fits<typeof NumberField, number | null>;
  otpInput: Fits<typeof OtpInput, string>;
  paginator: Fits<typeof Paginator, number>;
  radio: Fits<typeof Radio, Language>;
  radioNumber: Fits<typeof Radio, 1 | 2>;
  scrollField: Fits<typeof ScrollField, string>;
  searchBar: Fits<typeof SearchBar, string>;
  searchView: Fits<typeof SearchView, boolean>;
  searchViewText: Fits<typeof SearchView, string, 'value'>;
  seekbar: Fits<typeof Seekbar, number>;
  select: Fits<typeof Select, Language>;
  sheet: Fits<typeof Sheet, boolean>;
  slider: Fits<typeof Slider, number>;
  sliderText: Fits<typeof Slider, string>;
  sliderEnd: Fits<typeof Slider, number, 'valueEnd'>;
  splitPane: Fits<typeof SplitPane, number>;
  switch: Fits<typeof Switch, boolean>;
  tabs: Fits<typeof Tabs, Language>;
  textField: Fits<typeof TextField, string>;
  textFieldNumber: Fits<typeof TextField, number>;
  timePicker: Fits<typeof TimePicker, string>;
  tree: Fits<typeof Tree, Language>;
} = {
  buttonGroup: true,
  buttonGroupMany: true,
  carousel: true,
  checkbox: true,
  checkboxMany: true,
  chipSet: true,
  chipSetMany: true,
  commandPalette: true,
  dataTable: true,
  dateField: true,
  datePicker: true,
  datePickerStart: true,
  dialog: true,
  dialogOpen: true,
  list: true,
  listMany: true,
  nativeSelect: true,
  navDrawer: true,
  navRail: true,
  numberField: true,
  otpInput: true,
  paginator: true,
  radio: true,
  radioNumber: true,
  scrollField: true,
  searchBar: true,
  searchView: true,
  searchViewText: true,
  seekbar: true,
  select: true,
  sheet: true,
  slider: true,
  sliderText: true,
  sliderEnd: true,
  splitPane: true,
  switch: true,
  tabs: true,
  textField: true,
  textFieldNumber: true,
  timePicker: true,
  tree: true,
};
