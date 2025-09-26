<template>
  <ion-page>
    <ion-header :translucent="true">
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-menu-button color="primary"></ion-menu-button>
        </ion-buttons>
        <ion-title>Month Calculator</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true">
      <div class="calc-container">
        <div class="calc-surface">
          <div class="calc-display" style="min-height: 80px;">
            <div class="expr-text text-sm">Total</div>
            <div class="result-text mt-1" style="font-size: 28px;">{{ summary }}</div>
          </div>

          <div class="mt-3" style="display:flex; gap:12px; align-items:center;">
            <span class="small-label" style="margin-top:6px;">Order</span>
            <select class="calc-input" v-model="format" style="max-width: 220px;">
              <option value="Y-M-D">Year - Month - Day</option>
              <option value="D-M-Y">Day - Month - Year</option>
              <option value="M-D-Y">Month - Day - Year</option>
            </select>
          </div>

          <ion-grid class="mt-3 rows-grid">
            <ion-row v-for="(row, idx) in rows" :key="idx" class="ion-align-items-end row-line">
              <ion-col size="4">
                <ion-item lines="none" class="time-item">
                  <ion-label position="stacked" class="small-label">{{ labelFor(0) }}</ion-label>
                  <select class="calc-input" v-model.number="bind(row, 0).val">
                    <option v-for="opt in optionsFor(labelFor(0))" :key="opt" :value="opt">{{ opt }}</option>
                  </select>
                </ion-item>
              </ion-col>
              <ion-col size="4">
                <ion-item lines="none" class="time-item">
                  <ion-label position="stacked" class="small-label">{{ labelFor(1) }}</ion-label>
                  <select class="calc-input" v-model.number="bind(row, 1).val">
                    <option v-for="opt in optionsFor(labelFor(1))" :key="opt" :value="opt">{{ opt }}</option>
                  </select>
                </ion-item>
              </ion-col>
              <ion-col size="3">
                <ion-item lines="none" class="time-item">
                  <ion-label position="stacked" class="small-label">{{ labelFor(2) }}</ion-label>
                  <select class="calc-input" v-model.number="bind(row, 2).val">
                    <option v-for="opt in optionsFor(labelFor(2))" :key="opt" :value="opt">{{ opt }}</option>
                  </select>
                </ion-item>
              </ion-col>
              <ion-col size="1" class="ion-text-right" v-if="rows.length > 1">
                <button class="row-del" @click="removeRow(idx)">×</button>
              </ion-col>
            </ion-row>
          </ion-grid>

          <div class="mt-3 actions-row">
            <button class="calc-key util btn" @click="addRow">Add Row</button>
            <button class="calc-key eq btn" @click="calculate">Calculate</button>
          </div>

          <div class="duration-panel mt-4 three">
            <div class="block-item">
              <div class="digits">{{ yearsDisplay }}</div>
              <div class="label">Years</div>
            </div>
            <div class="divider"></div>
            <div class="block-item">
              <div class="digits">{{ monthsDisplay }}</div>
              <div class="label">Months</div>
            </div>
            <div class="divider"></div>
            <div class="block-item">
              <div class="digits">{{ daysDisplay }}</div>
              <div class="label">Days</div>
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

type Row = { y: number; m: number; d: number };
const currentYear = new Date().getFullYear();
const rows = ref<Row[]>([{ y: currentYear, m: 1, d: 1 }]);

// Order format handling
const format = ref<'Y-M-D' | 'D-M-Y' | 'M-D-Y'>('Y-M-D');

function labelFor(pos: number): string {
  const f = format.value;
  const map: Record<string, string[]> = {
    'Y-M-D': ['Year', 'Month', 'Day'],
    'D-M-Y': ['Day', 'Month', 'Year'],
    'M-D-Y': ['Month', 'Day', 'Year'],
  };
  return map[f][pos];
}

function minFor(pos: number): number { return labelFor(pos) === 'Year' ? 0 : 0; }
function maxFor(pos: number): number {
  const label = labelFor(pos);
  if (label === 'Year') return currentYear;
  if (label === 'Month') return 11; // months 0..11
  if (label === 'Day') return 30;   // 30-day basis
  return 9999;
}

function bind(row: Row, pos: number) {
  const label = labelFor(pos);
  if (label === 'Year') return { get val() { return row.y; }, set val(v: number) { row.y = v; } } as any;
  if (label === 'Month') return { get val() { return row.m; }, set val(v: number) { row.m = v; } } as any;
  return { get val() { return row.d; }, set val(v: number) { row.d = v; } } as any;
}

function range(n: number): number[] { return Array.from({ length: n }, (_, i) => i); }
function optionsFor(label: string): number[] {
  if (label === 'Year') {
    const start = 1970;
    return Array.from({ length: currentYear - start + 1 }, (_, i) => start + i);
  }
  if (label === 'Month') return Array.from({ length: 12 }, (_, i) => i + 1); // 1..12
  if (label === 'Day') return Array.from({ length: 31 }, (_, i) => i + 1); // 1..31
  return [];
}

function addRow() {
  rows.value.push({ y: currentYear, m: 1, d: 1 });
}

function removeRow(idx: number) {
  rows.value.splice(idx, 1);
}

const totalMonths = ref<number>(0);
const days = ref<number>(0);
const months = computed(() => totalMonths.value % 12);
const years = computed(() => Math.floor(totalMonths.value / 12));
const anim = ref<{y:number,m:number,d:number}>({ y: 0, m: 0, d: 0 });

const summary = computed(() => `${years.value} years, ${months.value} months, ${days.value} days`);

function calculate() {
  // If user provided at least two entries, compute difference between
  // latest and earliest dates after sorting descending.
  const normalized = rows.value.map(r => ({
    y: Math.max(0, Math.floor(r.y || 0)),
    m: Math.max(1, Math.min(12, Math.floor(r.m || 1))) - 1, // convert to 0..11
    d: Math.max(1, Math.min(31, Math.floor(r.d || 1))) - 1, // convert to 0..30
  }));

  if (normalized.length >= 2) {
    normalized.sort((a, b) => {
      const ta = new Date(a.y, a.m, a.d).getTime();
      const tb = new Date(b.y, b.m, b.d).getTime();
      return tb - ta; // descending
    });
    const start = normalized[0];
    const end = normalized[normalized.length - 1];
    let monthsDiff = (start.y - end.y) * 12 + (start.m - end.m);
    let daysDiff = start.d - end.d;
    // If days negative, borrow one month (30-day basis for consistency)
    if (daysDiff < 0) {
      monthsDiff -= 1;
      daysDiff += 30;
    }
    if (monthsDiff < 0) monthsDiff = 0;
    totalMonths.value = monthsDiff;
    days.value = daysDiff;
    animateDisplays();
    return;
  }

  // Fallback: single row behaves as a simple Y/M/D -> months+days conversion
  const r = normalized[0] || { y: 0, m: 0, d: 0 };
  totalMonths.value = r.y * 12 + r.m + Math.floor(r.d / 30);
  days.value = r.d % 30;
  animateDisplays();
}

function animateDisplays() {
  const target = { y: years.value, m: months.value, d: days.value };
  const start = { ...anim.value };
  const duration = 600;
  const t0 = performance.now();
  function tick(ts: number) {
    const t = Math.min(1, (ts - t0) / duration);
    anim.value.y = Math.round(start.y + (target.y - start.y) * t);
    anim.value.m = Math.round(start.m + (target.m - start.m) * t);
    anim.value.d = Math.round(start.d + (target.d - start.d) * t);
    if (t < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

const yearsDisplay = computed(() => String(anim.value.y).padStart(2, '0'));
const monthsDisplay = computed(() => String(anim.value.m).padStart(2, '0'));
const daysDisplay = computed(() => String(anim.value.d).padStart(2, '0'));
</script>

<style scoped>
.actions-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.btn { height: 48px; display: inline-flex; align-items: center; justify-content: center; border-radius: 14px; }
.time-item { --background: transparent; --inner-padding-start: 0; --inner-padding-end: 0; }
.rows-grid { max-height: 340px; overflow-y: auto; padding-right: 4px; }
.row-line { margin-bottom: 8px; }
.row-del { width: 36px; height: 36px; border-radius: 9999px; border: 1px solid #e5e7eb; background: #fff; box-shadow: 0 1px 2px rgba(0,0,0,.06); }
body.dark .row-del { background: #2c333d; border-color: rgba(255,255,255,.1); }

/* Landscape breakdown like Time page */
.duration-panel { display: grid; grid-template-columns: 1fr auto 1fr auto 1fr; align-items: center; gap: 12px; }
.duration-panel .divider { width: 1px; height: 46px; background: rgba(0,0,0,0.15); }
body.dark .duration-panel .divider { background: rgba(255,255,255,0.15); }
.block-item { text-align: center; }
.block-item .digits { font-size: 44px; font-weight: 800; letter-spacing: 2px; }
.block-item .label { margin-top: 4px; font-size: 12px; letter-spacing: 3px; text-transform: uppercase; opacity: .8; }
</style>


