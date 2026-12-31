'use client';

import { useState, type FormEvent } from 'react';
import { Button, Combobox, DatePicker, showSnackbar, Slider, Switch, TextField } from '@moni-labs/ui-react';

const TIMEZONES = [
  { value: 'utc', label: 'UTC' },
  { value: 'america-santiago', label: 'America/Santiago' },
  { value: 'europe-madrid', label: 'Europe/Madrid' },
  { value: 'asia-tokyo', label: 'Asia/Tokyo' },
];

export function PreferencesForm() {
  const [volume, setVolume] = useState<string | number>(65);
  const [saved, setSaved] = useState<string | null>(null);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    setSaved(JSON.stringify(data));
    showSnackbar('Preferences saved');
  };

  return (
    <form onSubmit={onSubmit} className="mn-stack mn-gap-4">
      <TextField name="name" label="Display name" helper="Visible to teammates" required maxLength={40} counter />
      <Combobox name="timezone" label="Time zone" options={TIMEZONES} defaultValue="europe-madrid" clearable requireSelection />
      <Slider
        name="volume"
        label="Notification volume"
        value={volume}
        onChange={(e) => setVolume(e.currentTarget.value)}
      />
      <DatePicker name="start" defaultValue="2026-03-15" />
      <Switch name="alerts" defaultChecked icons="both">
        Real-time alerts
      </Switch>
      <div className="mn-row mn-gap-2">
        <Button type="submit" variant="filled">
          Save preferences
        </Button>
        <Button type="reset" variant="outlined">
          Reset
        </Button>
      </div>
      {saved && <pre className="mn-body-small">{saved}</pre>}
    </form>
  );
}
