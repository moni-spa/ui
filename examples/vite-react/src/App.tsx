import { useState } from 'react';
import {
  AppBar,
  Button,
  ButtonGroup,
  Card,
  CardBody,
  Dialog,
  showSnackbar,
  Slider,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  TextField,
} from '@moni-labs/ui-react';
import { applyTheme } from '@moni-labs/ui-theme';

export function App() {
  const [seed, setSeed] = useState('#6750A4');
  const [volume, setVolume] = useState<string | number>(50);
  const [open, setOpen] = useState(false);

  const changeSeed = (next: string) => {
    setSeed(next);
    applyTheme({ seed: next, variant: 'expressive' });
  };

  return (
    <div className="mn-stack mn-gap-5">
      <AppBar title="M3E + Vite + React" scrollBehavior="elevate" />
      <main className="mn-container mn-stack mn-gap-5" style={{ maxWidth: 720, paddingBlock: 24 }}>
        <Tabs defaultValue="controls">
          <TabList label="Sections">
            <Tab value="controls">Controls</Tab>
            <Tab value="theme">Theme</Tab>
          </TabList>
          <TabPanel value="controls">
            <Card variant="filled">
              <CardBody className="mn-stack mn-gap-4">
                <TextField label="Project name" helper="Shown in the top bar" required />
                <Slider label="Volume" value={volume} onChange={(e) => setVolume(e.currentTarget.value)} />
                <div className="mn-row mn-gap-2">
                  <Button variant="filled" onClick={() => setOpen(true)}>
                    Confirm action
                  </Button>
                  <Button variant="tonal" onClick={() => showSnackbar(`Volume at ${volume}%`)}>
                    Show snackbar
                  </Button>
                </div>
              </CardBody>
            </Card>
          </TabPanel>
          <TabPanel value="theme">
            <Card variant="outlined">
              <CardBody className="mn-stack mn-gap-3">
                <p className="mn-body-medium">Pick an Expressive seed color:</p>
                <ButtonGroup selectable value={seed} onChange={(e) => changeSeed(e.detail.values[0] ?? seed)}>
                  <Button value="#6750A4">Violet</Button>
                  <Button value="#006874">Teal</Button>
                  <Button value="#984061">Rose</Button>
                </ButtonGroup>
              </CardBody>
            </Card>
          </TabPanel>
        </Tabs>

        <Dialog
          open={open}
          title="Publish changes?"
          onClose={() => setOpen(false)}
          actions={
            <>
              <Button variant="text" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="filled"
                onClick={() => {
                  setOpen(false);
                  showSnackbar('Published');
                }}
              >
                Publish
              </Button>
            </>
          }
        >
          Your theme and settings will be applied right away.
        </Dialog>
      </main>
    </div>
  );
}
