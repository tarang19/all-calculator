import { createRouter, createWebHistory } from '@ionic/vue-router';
import { RouteRecordRaw } from 'vue-router';

const routes: Array<RouteRecordRaw> = [
  {
    path: '',
    redirect: '/folder/Calculator'
  },
  // Explicit routes for menu items
  {
    path: '/folder/Calculator',
    name: 'Calculator',
    component: () => import('../views/CalculatorPage.vue'),
    meta: { title: 'Calculator', defaultData: 'Use the calculator for basic arithmetic operations.' }
  },
  {
    path: '/folder/Time',
    name: 'Time',
    component: () => import('../views/TimePage.vue'),
    meta: { title: 'Time', defaultData: 'View current time and perform time calculations.' }
  },
  {
    path: '/folder/Date',
    name: 'Date',
    component: () => import('../views/DatePage.vue'),
    meta: { title: 'Date', defaultData: 'Work with dates: format, add/subtract days, and more.' }
  },
  {
    path: '/folder/Year',
    name: 'Year',
    component: () => import('../views/YearPage.vue'),
    meta: { title: 'Year', defaultData: 'Year-related tools: leap year check, day counts, etc.' }
  },
  {
    path: '/folder/Length',
    name: 'Length',
    component: () => import('../views/LengthPage.vue'),
    meta: { title: 'Length', defaultData: 'Convert between length units (m, cm, inch, ft, etc.).' }
  },
  // Fallback dynamic route for any other folder
  {
    path: '/folder/:id',
    component: () => import('../views/FolderPage.vue')
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

export default router
