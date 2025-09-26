<template>
  <ion-page>
    <ion-header :translucent="true">
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-menu-button color="primary"></ion-menu-button>
        </ion-buttons>
        <ion-title>Calculator</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true">
      <div class="calc-container">
        <div class="calc-surface">
          <div class="flex items-center justify-between mb-3">
            <button type="button" :class="['theme-toggle', { active: isDark }]" @click="toggleTheme">
              <span class="knob"></span>
            </button>
            <span class="ml-3 text-sm text-gray-500 dark:text-gray-300">{{ isDark ? 'Switch to light theme' : 'Switch to dark theme' }}</span>
          </div>

          <div class="calc-display bg-gray-50 dark:bg-gray-900">
            <div class="expr-text text-right text-sm leading-7">
              <div class="truncate">{{ expression }}</div>
            </div>
            <div class="result-text text-right mt-2">{{ formattedResult }}</div>
          </div>

          <div class="mt-5 calc-grid">
            <button class="calc-key util area-c" @click="clearAll">C</button>
            <button class="calc-key util area-lparen" @click="append('(')">(</button>
            <button class="calc-key util area-rparen" @click="append(')')">)</button>
            <button class="calc-key op area-mul" @click="append('×')">×</button>

            <button class="calc-key util area-sign" @click="toggleSign">±</button>
            <button class="calc-key util area-perc" @click="append('%')">%</button>
            <button class="calc-key op area-div" @click="append('÷')">÷</button>
            <button class="calc-key op area-sub" @click="append('−')">−</button>

            <button class="calc-key num area-seven" @click="append('7')">7</button>
            <button class="calc-key num area-eight" @click="append('8')">8</button>
            <button class="calc-key num area-nine" @click="append('9')">9</button>
            <button class="calc-key op area-pow" @click="append('^')">^</button>

            <button class="calc-key num area-four" @click="append('4')">4</button>
            <button class="calc-key num area-five" @click="append('5')">5</button>
            <button class="calc-key num area-six" @click="append('6')">6</button>
            <button class="calc-key op area-add" @click="append('+')">+</button>

            <button class="calc-key num area-one" @click="append('1')">1</button>
            <button class="calc-key num area-two" @click="append('2')">2</button>
            <button class="calc-key num area-three" @click="append('3')">3</button>
            <button class="calc-key eq area-eq" @click="evaluateExpr">=</button>

            <button class="calc-key area-dot" @click="append('.')">.</button>
            <button class="calc-key num area-zero" @click="append('0')">0</button>
            <button class="calc-key area-back" @click="backspace">⌫</button>
          </div>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonButtons, IonContent, IonHeader, IonMenuButton, IonPage, IonTitle, IonToolbar } from '@ionic/vue';
import { ref, computed, watch, onMounted } from 'vue';

const isDark = ref<boolean>(document.body.classList.contains('dark'));

function applyTheme() {
  document.body.classList.toggle('dark', isDark.value);
  localStorage.setItem('theme', isDark.value ? 'dark' : 'light');
}

function toggleTheme() {
  isDark.value = !isDark.value;
  applyTheme();
}

watch(isDark, () => applyTheme());

onMounted(() => {
  const saved = localStorage.getItem('theme');
  if (saved === 'dark') {
    isDark.value = true;
  } else if (saved === 'light') {
    isDark.value = false;
  }
  applyTheme();
});

const expression = ref<string>('');
const lastExpression = ref<string>('');
const result = ref<number>(0);

const formattedResult = computed(() => {
  return Number.isFinite(result.value) ? new Intl.NumberFormat().format(result.value) : 'Error';
});

function append(token: string) {
  expression.value += token;
}

function clearAll() {
  expression.value = '';
  result.value = 0;
}

function backspace() {
  expression.value = expression.value.slice(0, -1);
}

function toggleSign() {
  if (expression.value.trim().length === 0) return;
  expression.value = `(${expression.value})*-1`;
}

function normalize(expr: string): string {
  return expr
    .replace(/×/g, '*')
    .replace(/[−–—]/g, '-')
    .replace(/÷/g, '/')
    .replace(/\^/g, '**');
}

function isSafe(expr: string): boolean {
  return /^[0-9+\-*/().%\s*]*\**$/.test(expr.replace(/\*\*/g, '**'));
}

function evaluateExpr() {
  const expr = normalize(expression.value);
  if (!isSafe(expr)) {
    result.value = NaN as unknown as number;
    return;
  }
  try {
    // eslint-disable-next-line no-new-func
    const value = Function(`"use strict"; return (${expr})`)();
    result.value = typeof value === 'number' && Number.isFinite(value) ? value : NaN as unknown as number;
    lastExpression.value = expression.value;
  } catch (e) {
    result.value = NaN as unknown as number;
  }
}

// repeatLast removed with the arrow button
</script>

<style scoped>
/* No page-scoped styles. Visuals come from global calculator.css and Tailwind */
</style>
