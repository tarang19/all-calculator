<template>
  <ion-page>
    <ion-header :translucent="true">
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-menu-button color="primary"></ion-menu-button>
        </ion-buttons>
        <ion-title>Length</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true">
      <ion-grid class="ion-padding">
        <ion-row class="ion-justify-content-center">
          <ion-col size="12" size-md="10" size-lg="8">
            <ion-card class="elevated-card">
              <ion-card-header>
                <ion-card-title>Length Converter</ion-card-title>
                <ion-card-subtitle>Convert between meters, centimeters, inches, feet, and more</ion-card-subtitle>
              </ion-card-header>
              <ion-card-content>
                <ion-row class="ion-align-items-end ion-gutter-none">
                  <ion-col size="12" size-md="4">
                    <ion-item>
                      <ion-label position="stacked">Value</ion-label>
                      <ion-input
                        type="number"
                        :value="inputValue"
                        @ion-input="onInput"
                        inputmode="decimal"
                        placeholder="Enter value"
                      ></ion-input>
                    </ion-item>
                  </ion-col>
                  <ion-col size="12" size-md="3">
                    <ion-item>
                      <ion-label position="stacked">From</ion-label>
                      <ion-select interface="popover" :value="fromUnit" @ion-change="e => fromUnit = e.detail.value">
                        <ion-select-option v-for="u in unitOptions" :key="u.value" :value="u.value">{{ u.label }}</ion-select-option>
                      </ion-select>
                    </ion-item>
                  </ion-col>
                  <ion-col class="ion-text-center" size="12" size-md="2">
                    <ion-button class="swap-button" expand="block" color="secondary" fill="solid" shape="round" @click="swapUnits">
                      <ion-icon :icon="swapVerticalOutline" slot="start" />
                      Swap
                    </ion-button>
                  </ion-col>
                  <ion-col size="12" size-md="3">
                    <ion-item>
                      <ion-label position="stacked">To</ion-label>
                      <ion-select interface="popover" :value="toUnit" @ion-change="e => toUnit = e.detail.value">
                        <ion-select-option v-for="u in unitOptions" :key="u.value" :value="u.value">{{ u.label }}</ion-select-option>
                      </ion-select>
                    </ion-item>
                  </ion-col>
                </ion-row>

                <ion-row class="ion-margin-top ion-align-items-center">
                  <ion-col size="12" size-md="9">
                    <ion-item lines="none">
                      <ion-label>
                        <div class="result-text">
                          <strong>{{ displayResult }}</strong>
                        </div>
                      </ion-label>
                    </ion-item>
                  </ion-col>
                  <ion-col size="12" size-md="3" class="ion-text-right">
                    <ion-button expand="block" color="danger" fill="solid" shape="round" @click="clearAll">
                      <ion-icon :icon="trashOutline" slot="start" />
                      Clear
                    </ion-button>
                  </ion-col>
                </ion-row>
              </ion-card-content>
            </ion-card>

            <ion-card class="elevated-card">
              <ion-card-header>
                <ion-card-title>All Conversions</ion-card-title>
                <ion-card-subtitle>Based on the input value and selected "From" unit</ion-card-subtitle>
              </ion-card-header>
              <ion-card-content>
                <ion-list lines="full">
                  <ion-item v-for="u in unitOptions" :key="'row-' + u.value">
                    <ion-label>
                      <div class="conversion-row">
                        <div class="conversion-unit">{{ u.label }}</div>
                        <div class="conversion-value">{{ formatNumber(convert(inputValue, fromUnit, u.value)) }}</div>
                      </div>
                    </ion-label>
                  </ion-item>
                </ion-list>
              </ion-card-content>
            </ion-card>
          </ion-col>
        </ion-row>
      </ion-grid>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import {
  IonButtons,
  IonContent,
  IonHeader,
  IonMenuButton,
  IonPage,
  IonTitle,
  IonToolbar,
  IonGrid,
  IonRow,
  IonCol,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
  IonItem,
  IonLabel,
  IonInput,
  IonSelect,
  IonSelectOption,
  IonButton,
  IonList,
  IonIcon
} from '@ionic/vue';
import { swapVerticalOutline, trashOutline } from 'ionicons/icons';

type UnitKey = 'm' | 'cm' | 'mm' | 'km' | 'inch' | 'ft' | 'yd' | 'mi' | 'nm' | 'um' | 'nmile';

const unitToMeters: Record<UnitKey, number> = {
  m: 1,
  cm: 0.01,
  mm: 0.001,
  km: 1000,
  inch: 0.0254,
  ft: 0.3048,
  yd: 0.9144,
  mi: 1609.344,
  nm: 1e-9,
  um: 1e-6,
  nmile: 1852
};

const unitOptions = [
  { value: 'm', label: 'Meter (m)' },
  { value: 'cm', label: 'Centimeter (cm)' },
  { value: 'mm', label: 'Millimeter (mm)' },
  { value: 'km', label: 'Kilometer (km)' },
  { value: 'inch', label: 'Inch (in)' },
  { value: 'ft', label: 'Foot (ft)' },
  { value: 'yd', label: 'Yard (yd)' },
  { value: 'mi', label: 'Mile (mi)' },
  { value: 'nm', label: 'Nanometer (nm)' },
  { value: 'um', label: 'Micrometer (µm)' },
  { value: 'nmile', label: 'Nautical mile (nmi)' }
] as const;

const inputValue = ref<string>('');
const fromUnit = ref<UnitKey>('cm');
const toUnit = ref<UnitKey>('m');

function parseNumber(value: string): number | null {
  if (value === undefined || value === null) return null;
  const v = String(value).trim();
  if (!v) return null;
  const num = Number(v);
  return isNaN(num) ? null : num;
}

function convert(value: string | number, from: UnitKey, to: UnitKey): number {
  const n = typeof value === 'number' ? value : parseNumber(value) ?? 0;
  const meters = n * unitToMeters[from];
  return meters / unitToMeters[to];
}

function formatNumber(n: number): string {
  if (!isFinite(n)) return '';
  const abs = Math.abs(n);
  const maxFrac = abs !== 0 && (abs < 0.001 || abs >= 1e6) ? 6 : 4;
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: maxFrac }).format(n);
}

const displayResult = computed(() => {
  const n = parseNumber(inputValue.value);
  if (n === null) return 'Enter a value to convert';
  const out = convert(n, fromUnit.value, toUnit.value);
  const fromLabel = unitOptions.find(u => u.value === fromUnit.value)!.label;
  const toLabel = unitOptions.find(u => u.value === toUnit.value)!.label;
  return `${formatNumber(n)} ${fromLabel} = ${formatNumber(out)} ${toLabel}`;
});

function swapUnits() {
  const temp = fromUnit.value;
  fromUnit.value = toUnit.value;
  toUnit.value = temp;
}

function clearAll() {
  inputValue.value = '';
}

function onInput(e: CustomEvent) {
  // Ionic 7 emits detail.value for ion-input
  const value = (e as any).detail?.value ?? '';
  inputValue.value = value;
}
</script>

<style scoped>
.swap-button {
  margin-top: 12px;
}

.result-text {
  font-size: 18px;
}

.conversion-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.conversion-unit {
  color: var(--ion-color-medium);
}

.conversion-value {
  font-weight: 600;
}

/* Improve spacing and card appearance */
:root {
  --converter-gap: 12px;
}

ion-card + ion-card {
  margin-top: 16px;
}

ion-item {
  --inner-padding-end: 8px;
}

.elevated-card {
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.12), 0 3px 6px rgba(0, 0, 0, 0.08);
  border-radius: 14px;
}
</style>


