<script setup lang="ts">
import { ref } from 'vue';
import {
  AppBar,
  Button,
  ButtonGroup,
  Card,
  CardBody,
  Dialog,
  showSnackbar,
  Slider,
  Switch,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  TextField,
} from '@moni-labs/ui-vue';
import { applyTheme } from '@moni-labs/ui-theme';

const tab = ref('controls');
const name = ref('');
const volume = ref(50);
const alerts = ref(true);
const seed = ref('#6750A4');
const dialogOpen = ref(false);

function setSeed(next: string) {
  seed.value = next;
  applyTheme({ seed: next, variant: 'expressive' });
}

function publish() {
  dialogOpen.value = false;
  showSnackbar(`Saved (${volume.value}%)`);
}
</script>

<template>
  <div class="mn-stack mn-gap-5">
    <AppBar title="M3E + Vite + Vue 3" scroll-behavior="elevate" />
    <main class="mn-container mn-stack mn-gap-5" style="max-width: 720px; padding-block: 24px">
      <Tabs v-model="tab">
        <TabList label="Sections">
          <Tab value="controls">Controls</Tab>
          <Tab value="theme">Theme</Tab>
        </TabList>

        <TabPanel value="controls">
          <Card variant="filled">
            <CardBody class="mn-stack mn-gap-4">
              <TextField v-model="name" label="Project name" helper="Shown in the top bar" required />
              <Slider v-model="volume" label="Volume" />
              <Switch v-model="alerts" icons="both">Real-time alerts</Switch>
              <div class="mn-row mn-gap-2">
                <Button variant="filled" @click="dialogOpen = true">Confirm action</Button>
                <Button variant="tonal" @click="showSnackbar(`Volume at ${volume}%`)">Show snackbar</Button>
              </div>
            </CardBody>
          </Card>
        </TabPanel>

        <TabPanel value="theme">
          <Card variant="outlined">
            <CardBody class="mn-stack mn-gap-3">
              <p class="mn-body-medium">Pick an Expressive seed color:</p>
              <ButtonGroup selectable :value="seed" @change="setSeed($event.detail.values[0] ?? seed)">
                <Button value="#6750A4">Violet</Button>
                <Button value="#006874">Teal</Button>
                <Button value="#984061">Rose</Button>
              </ButtonGroup>
            </CardBody>
          </Card>
        </TabPanel>
      </Tabs>

      <Dialog v-model:open="dialogOpen" title="Publish changes?">
        Your theme and settings will be applied right away.
        <template #actions>
          <Button variant="text" @click="dialogOpen = false">Cancel</Button>
          <Button variant="filled" @click="publish">Publish</Button>
        </template>
      </Dialog>
    </main>
  </div>
</template>
