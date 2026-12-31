import { Button, Card, CardActions, CardBody } from '@moni-labs/ui-react';
import { PreferencesForm } from './preferences-form';

// Server Component: static M3E components ship 0 KB of client JS
export default function HomePage() {
  return (
    <main className="mn-container mn-stack mn-gap-6" style={{ paddingBlock: 32, maxWidth: 680 }}>
      <header className="mn-stack mn-gap-2">
        <h1 className="mn-display-small mn-emphasized">Material 3 Expressive</h1>
        <p className="mn-body-large mn-text-muted">
          Server-rendered layout with zero-JS static components and interactive client controls.
        </p>
      </header>

      <Card variant="filled">
        <CardBody>
          <PreferencesForm />
        </CardBody>
        <CardActions end>
          <Button variant="text" href="https://m3.material.io">
            Material 3 Spec
          </Button>
        </CardActions>
      </Card>
    </main>
  );
}
