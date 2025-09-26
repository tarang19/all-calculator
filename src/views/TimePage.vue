<template>
  <ion-page>
    <ion-header :translucent="true">
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-menu-button color="primary"></ion-menu-button>
        </ion-buttons>
        <ion-title>Time</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true">
      <div class="calc-container">
        <div class="calc-surface">
          <div class="calc-display" style="min-height: 100px;">
            <div class="expr-text text-sm">Time Duration Calculator</div>
            <div class="result-text mt-1" style="font-size: 28px;">{{ prettyHms }}</div>
          </div>

          <!-- Inputs: Start row using Ionic grid for strict alignment -->
          <ion-grid class="time-grid">
            <ion-row class="row-head">
              <ion-col size="12"><ion-label class="row-title">Start time</ion-label></ion-col>
            </ion-row>
            <ion-row class="row-fields ion-align-items-center">
              <ion-col size="2">
                <ion-item lines="none" class="time-item">
                  <ion-label position="stacked" class="small-label">Hrs</ion-label>
                  <ion-input v-model.number="startHour" type="number" inputmode="numeric" min="1" max="12"></ion-input>
                </ion-item>
              </ion-col>
              <ion-col size="1" class="sep-col">:</ion-col>
              <ion-col size="2">
                <ion-item lines="none" class="time-item">
                  <ion-label position="stacked" class="small-label">Min</ion-label>
                  <ion-input v-model.number="startMinute" type="number" inputmode="numeric" min="0" max="59"></ion-input>
                </ion-item>
              </ion-col>
              <ion-col size="1" class="sep-col">:</ion-col>
              <ion-col size="2">
                <ion-item lines="none" class="time-item">
                  <ion-label position="stacked" class="small-label">Sec</ion-label>
                  <ion-input v-model.number="startSecond" type="number" inputmode="numeric" min="0" max="59"></ion-input>
                </ion-item>
              </ion-col>
              <ion-col size="2">
                <ion-item lines="none" class="time-item">
                  <ion-label position="stacked" class="small-label">Period</ion-label>
                  <select class="calc-input period-select" v-model="startPeriod">
                    <option value="AM">AM</option>
                    <option value="PM">PM</option>
                  </select>
                </ion-item>
              </ion-col>
            </ion-row>
          </ion-grid>

          <!-- Inputs: End row -->
          <ion-grid class="time-grid">
            <ion-row class="row-head">
              <ion-col size="12"><ion-label class="row-title">End time</ion-label></ion-col>
            </ion-row>
            <ion-row class="row-fields ion-align-items-center">
              <ion-col size="2">
                <ion-item lines="none" class="time-item">
                  <ion-label position="stacked" class="small-label">Hrs</ion-label>
                  <ion-input v-model.number="endHour" type="number" inputmode="numeric" min="1" max="12"></ion-input>
                </ion-item>
              </ion-col>
              <ion-col size="1" class="sep-col">:</ion-col>
              <ion-col size="2">
                <ion-item lines="none" class="time-item">
                  <ion-label position="stacked" class="small-label">Min</ion-label>
                  <ion-input v-model.number="endMinute" type="number" inputmode="numeric" min="0" max="59"></ion-input>
                </ion-item>
              </ion-col>
              <ion-col size="1" class="sep-col">:</ion-col>
              <ion-col size="2">
                <ion-item lines="none" class="time-item">
                  <ion-label position="stacked" class="small-label">Sec</ion-label>
                  <ion-input v-model.number="endSecond" type="number" inputmode="numeric" min="0" max="59"></ion-input>
                </ion-item>
              </ion-col>
              <ion-col size="2">
                <ion-item lines="none" class="time-item">
                  <ion-label position="stacked" class="small-label">Period</ion-label>
                  <select class="calc-input period-select" v-model="endPeriod">
                    <option value="AM">AM</option>
                    <option value="PM">PM</option>
                  </select>
                </ion-item>
              </ion-col>
            </ion-row>
          </ion-grid>

          <div class="mt-3 actions-row">
            <button class="calc-key util clear-btn btn" @click="clearAll">Clear</button>
            <button class="calc-key eq calc-btn btn" @click="calculateAnimated">Calculate</button>
          </div>

          <!-- Results like counter blocks -->
          <div class="duration-panel mt-4 three">
            <div class="block-item">
              <div class="digits">{{ hoursDisplay }}</div>
              <div class="label">Hours</div>
            </div>
            <div class="divider"></div>
            <div class="block-item">
              <div class="digits">{{ minutesDisplay }}</div>
              <div class="label">Minutes</div>
            </div>
            <div class="divider"></div>
            <div class="block-item">
              <div class="digits">{{ secondsDisplay }}</div>
              <div class="label">Seconds</div>
            </div>
          </div>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonButtons, IonContent, IonHeader, IonMenuButton, IonPage, IonTitle, IonToolbar, IonGrid, IonRow, IonCol, IonItem, IonInput, IonLabel } from '@ionic/vue';
import { ref, computed } from 'vue';

const startHour = ref<string>('9');
const startMinute = ref<string>('0');
const startSecond = ref<string>('0');
const startPeriod = ref<'AM' | 'PM'>('AM');

const endHour = ref<string>('6');
const endMinute = ref<string>('0');
const endSecond = ref<string>('0');
const endPeriod = ref<'AM' | 'PM'>('PM');

const totalSeconds = ref<number>(0);
const animSeconds = ref<number>(0);

function toSeconds(hs: string, ms: string, ss: string, period: 'AM' | 'PM'): number {
  let h = parseInt(hs || '0', 10);
  let m = parseInt(ms || '0', 10);
  let s = parseInt(ss || '0', 10);
  if (!Number.isFinite(h)) h = 0;
  if (!Number.isFinite(m)) m = 0;
  if (!Number.isFinite(s)) s = 0;
  h = Math.max(0, Math.min(12, h)) % 12;
  m = Math.max(0, Math.min(59, m));
  s = Math.max(0, Math.min(59, s));
  let hour24 = h;
  if (period === 'PM') hour24 += 12;
  return hour24 * 3600 + m * 60 + s;
}

function clampValues() {
  // keep inputs as strings but ensure they remain within ranges when present
  const clamp = (v: string, min: number, max: number) => {
    if (v === '' || v === undefined || v === null as unknown as string) return '';
    const n = Math.floor(parseInt(v, 10));
    if (!Number.isFinite(n)) return '';
    return String(Math.max(min, Math.min(max, n)));
  };
  startHour.value = clamp(startHour.value, 1, 12);
  endHour.value = clamp(endHour.value, 1, 12);
  startMinute.value = clamp(startMinute.value, 0, 59);
  endMinute.value = clamp(endMinute.value, 0, 59);
  startSecond.value = clamp(startSecond.value, 0, 59);
  endSecond.value = clamp(endSecond.value, 0, 59);
}

function calculate() {
  clampValues();
  const s = toSeconds(startHour.value, startMinute.value, startSecond.value, startPeriod.value);
  const e = toSeconds(endHour.value, endMinute.value, endSecond.value, endPeriod.value);
  let diff = e - s;
  if (diff < 0) diff += 24 * 3600; // cross midnight
  totalSeconds.value = diff;
}

function calculateAnimated() {
  calculate();
  const start = animSeconds.value;
  const end = totalSeconds.value;
  const durationMs = 600; // animation duration
  const startTime = performance.now();
  function step(now: number) {
    const t = Math.min(1, (now - startTime) / durationMs);
    animSeconds.value = Math.round(start + (end - start) * t);
    if (t < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

function clearAll() {
  startHour.value = '';
  startMinute.value = '';
  startSecond.value = '';
  startPeriod.value = 'AM';

  endHour.value = '';
  endMinute.value = '';
  endSecond.value = '';
  endPeriod.value = 'AM';

  totalSeconds.value = 0;
  animSeconds.value = 0;
}

const totalMinutes = computed(() => Math.floor(totalSeconds.value / 60));
const totalHours = computed(() => +(totalSeconds.value / 3600).toFixed(2));

const prettyHms = computed(() => {
  const h = Math.floor(totalSeconds.value / 3600);
  const m = Math.floor((totalSeconds.value % 3600) / 60);
  const s = totalSeconds.value % 60;
  const parts: string[] = [];
  if (h) parts.push(`${h} hour${h !== 1 ? 's' : ''}`);
  if (m) parts.push(`${m} minute${m !== 1 ? 's' : ''}`);
  if (s || parts.length === 0) parts.push(`${s} second${s !== 1 ? 's' : ''}`);
  return parts.join(', ');
});

// Animated split values for panel
const daysDisplay = computed(() => String(Math.floor(animSeconds.value / 86400)).padStart(2, '0'));
const hoursDisplay = computed(() => String(Math.floor((animSeconds.value % 86400) / 3600)).padStart(2, '0'));
const minutesDisplay = computed(() => String(Math.floor((animSeconds.value % 3600) / 60)).padStart(2, '0'));
const secondsDisplay = computed(() => String(animSeconds.value % 60).padStart(2, '0'));
</script>

<style scoped>
.calc-input {
	border-radius: 12px;
	border: 1px solid #cfd6e0;
	background: #ffffff;
	padding: 10px 12px;
	font-size: 16px;
	box-shadow: 0 1px 0 #ffffff inset, 6px 6px 12px rgba(0,0,0,0.06), -6px -6px 12px rgba(255,255,255,0.8);
}
body.dark .calc-input {
	background: #2c333d;
	color: #e5e7eb;
	border: 1px solid rgba(255,255,255,0.08);
	box-shadow: 8px 8px 16px rgba(0,0,0,0.5), -6px -6px 12px rgba(255,255,255,0.05);
}

.field { display: flex; flex-direction: column; gap: 4px; }
.small-label { font-size: 11px; color: #6b7280; }
body.dark .small-label { color: #cbd5e1; }
.sep { text-align: center; font-size: 20px; opacity: 0.6; }

.inputs-row { display: grid; grid-template-columns: 110px 1fr auto 1fr auto 1fr 110px; gap: 10px; align-items: end; }
.row-title { font-size: 12px; color: #374151; font-weight: 600; line-height: 1; margin-bottom: 2px; }
body.dark .row-title { color: #e5e7eb; }
.period-select { width: 100%; min-width: 100px; }
.time-grid .sep-col { text-align: center; font-size: 22px; opacity: .6; }
.time-grid { --ion-grid-padding: 0; --ion-grid-column-padding: 2px; margin: 0; }
.time-grid .ion-align-items-end { align-items: end; }
.time-grid ion-col { padding-top: 0; padding-bottom: 0; }

/* Ionic input styling alignment with calculator look */
.time-item { --background: transparent; --inner-padding-start: 0; --inner-padding-end: 0; }
.time-item ion-input, .time-item select { 
	border-radius: 12px; 
	border: 1px solid #cfd6e0; 
	background: #ffffff; 
	padding: 6px 10px; 
}
body.dark .time-item ion-input, body.dark .time-item select { 
	background: #2c333d; 
	border-color: rgba(255,255,255,0.08); 
}

.actions-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.clear-btn { background: #ffd89a; color: #92400e; border-color: #ffb84d; }
.calc-btn { height: 52px; border-radius: 14px; }
.btn { height: 52px; display: inline-flex; align-items: center; justify-content: center; }

.duration-panel { display: grid; grid-template-columns: 1fr auto 1fr auto 1fr auto 1fr; align-items: center; gap: 12px; }
.duration-panel.three { grid-template-columns: 1fr auto 1fr auto 1fr; }
.duration-panel .divider { width: 1px; height: 46px; background: rgba(0,0,0,0.15); }
body.dark .duration-panel .divider { background: rgba(255,255,255,0.15); }
.block-item { text-align: center; }
.block-item .digits { font-size: 44px; font-weight: 800; letter-spacing: 2px; }
.block-item .label { margin-top: 4px; font-size: 12px; letter-spacing: 3px; text-transform: uppercase; opacity: .8; }

@media (max-width: 480px) {
	.inputs-row { grid-template-columns: 90px 1fr auto 1fr auto 1fr 90px; }
	.period-select { min-width: 80px; }
}
</style>


