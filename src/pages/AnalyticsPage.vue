<script setup lang="ts">
import { ref, computed } from 'vue'
import { Users, Eye, Clock, MousePointerClick } from '@lucide/vue'
import {
  StatCard,
  BaseCard,
  BaseTable,
  BaseBadge,
  BaseSelect,
  BaseProgress,
} from '@purdia/ui'
import { LineChart, BarChart, DoughnutChart } from '@purdia/charts'
import type { TableColumn } from '@purdia/ui'

type RangeKey = '7d' | '30d' | '90d'

const range = ref<RangeKey>('30d')

const rangeOptions = [
  { label: 'Last 7 days', value: '7d' },
  { label: 'Last 30 days', value: '30d' },
  { label: 'Last 90 days', value: '90d' },
]

const rangeData: Record<
  RangeKey,
  {
    labels: string[]
    visitors: number[]
    pageViews: number[]
    stats: {
      visitors: string
      pageViews: string
      avgSession: string
      bounceRate: string
    }
  }
> = {
  '7d': {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    visitors: [420, 510, 480, 620, 590, 710, 680],
    pageViews: [980, 1200, 1100, 1420, 1350, 1680, 1590],
    stats: {
      visitors: '4,010',
      pageViews: '9,320',
      avgSession: '2m 48s',
      bounceRate: '38.2%',
    },
  },
  '30d': {
    labels: ['1', '4', '7', '10', '13', '16', '19', '22', '25', '28'],
    visitors: [420, 510, 480, 620, 590, 710, 680, 760, 720, 810],
    pageViews: [980, 1200, 1100, 1420, 1350, 1680, 1590, 1740, 1650, 1890],
    stats: {
      visitors: '18,420',
      pageViews: '42,860',
      avgSession: '2m 56s',
      bounceRate: '36.8%',
    },
  },
  '90d': {
    labels: [
      'W1',
      'W2',
      'W3',
      'W4',
      'W5',
      'W6',
      'W7',
      'W8',
      'W9',
      'W10',
      'W11',
      'W12',
    ],
    visitors: [3100, 3400, 3250, 3900, 4100, 3800, 4300, 4600, 4400, 4900, 5100, 5300],
    pageViews: [7100, 7800, 7500, 8900, 9300, 8700, 9800, 10500, 10100, 11200, 11700, 12200],
    stats: {
      visitors: '54,800',
      pageViews: '128,400',
      avgSession: '3m 04s',
      bounceRate: '35.4%',
    },
  },
}

const current = computed(() => rangeData[range.value])

const trafficData = computed(() => ({
  labels: current.value.labels,
  datasets: [
    {
      label: 'Visitors',
      data: current.value.visitors,
      borderColor: '#6366f1',
      backgroundColor: 'rgba(99, 102, 241, 0.1)',
      fill: true,
      tension: 0.4,
    },
    {
      label: 'Page Views',
      data: current.value.pageViews,
      borderColor: '#10b981',
      backgroundColor: 'rgba(16, 185, 129, 0.05)',
      fill: true,
      tension: 0.4,
    },
  ],
}))

const sourceData = {
  labels: ['Organic Search', 'Direct', 'Social', 'Referral', 'Email'],
  datasets: [
    {
      data: [42, 26, 16, 10, 6],
      backgroundColor: ['#6366f1', '#10b981', '#f59e0b', '#06b6d4', '#8b5cf6'],
      borderWidth: 0,
    },
  ],
}

const deviceData = {
  labels: ['Desktop', 'Mobile', 'Tablet'],
  datasets: [
    {
      label: 'Sessions',
      data: [58, 34, 8],
      backgroundColor: ['#6366f1', '#10b981', '#f59e0b'],
      borderRadius: 6,
    },
  ],
}

const topPageColumns: TableColumn[] = [
  { key: 'page', label: 'Page' },
  { key: 'views', label: 'Views', align: 'right', sortable: true },
  { key: 'avgTime', label: 'Avg. Time', align: 'right' },
  { key: 'bounceRate', label: 'Bounce Rate', align: 'right' },
  { key: 'change', label: 'Change', align: 'center' },
]

const topPages = [
  { page: '/', views: 12480, avgTime: '3m 12s', bounceRate: '32.4%', change: 12.5 },
  { page: '/inventory/products', views: 6840, avgTime: '2m 41s', bounceRate: '35.8%', change: 8.2 },
  { page: '/invoices', views: 5290, avgTime: '2m 05s', bounceRate: '39.1%', change: 4.6 },
  { page: '/crm/leads', views: 4120, avgTime: '1m 52s', bounceRate: '41.7%', change: -2.3 },
  { page: '/pos/terminal', views: 3870, avgTime: '4m 18s', bounceRate: '28.9%', change: 15.1 },
  { page: '/accounting/journals', views: 2940, avgTime: '2m 27s', bounceRate: '37.5%', change: -1.8 },
]

const sources = [
  { label: 'Organic Search', value: 42 },
  { label: 'Direct', value: 26 },
  { label: 'Social', value: 16 },
  { label: 'Referral', value: 10 },
  { label: 'Email', value: 6 },
]
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="text-2xl font-bold text-gray-900 dark:text-gray-100">Analytics</h1>
        <p class="text-gray-500 mt-1 dark:text-gray-400">
          Traffic, engagement and top pages across your site.
        </p>
      </div>
      <div class="w-44">
        <BaseSelect
          v-model="range"
          :options="rangeOptions"
          :searchable="false"
          :clearable="false"
          size="sm"
        />
      </div>
    </div>

    <!-- Stats -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard
        title="Visitors"
        :value="current.stats.visitors"
        trend="up"
        trendValue="+12.4%"
        subtitle="from last period"
        :icon="Users"
      />
      <StatCard
        title="Page Views"
        :value="current.stats.pageViews"
        trend="up"
        trendValue="+9.1%"
        subtitle="from last period"
        :icon="Eye"
      />
      <StatCard
        title="Avg. Session"
        :value="current.stats.avgSession"
        trend="up"
        trendValue="+18s"
        subtitle="from last period"
        :icon="Clock"
      />
      <StatCard
        title="Bounce Rate"
        :value="current.stats.bounceRate"
        trend="down"
        trendValue="-2.3%"
        subtitle="from last period"
        :icon="MousePointerClick"
      />
    </div>

    <!-- Traffic chart -->
    <BaseCard>
      <template #header>
        <h4 class="font-semibold text-gray-900 dark:text-gray-100">Traffic Overview</h4>
      </template>
      <LineChart :data="trafficData" :height="300" />
    </BaseCard>

    <!-- Sources + Devices -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <BaseCard>
        <template #header>
          <h4 class="font-semibold text-gray-900 dark:text-gray-100">Traffic Sources</h4>
        </template>
        <DoughnutChart :data="sourceData" :height="240" />
        <div class="mt-4 space-y-2">
          <div v-for="source in sources" :key="source.label">
            <div class="flex justify-between text-xs mb-1">
              <span class="text-gray-600 dark:text-gray-400">{{ source.label }}</span>
              <span class="font-medium text-gray-800 dark:text-gray-200">{{ source.value }}%</span>
            </div>
            <BaseProgress :value="source.value" variant="primary" size="sm" />
          </div>
        </div>
      </BaseCard>

      <BaseCard>
        <template #header>
          <h4 class="font-semibold text-gray-900 dark:text-gray-100">Sessions by Device</h4>
        </template>
        <BarChart :data="deviceData" :height="240" />
        <div class="mt-4 grid grid-cols-3 gap-3 text-center">
          <div class="rounded-lg bg-gray-50 p-3 dark:bg-gray-700/40">
            <p class="text-xs text-gray-500 dark:text-gray-400">Desktop</p>
            <p class="text-lg font-semibold text-gray-900 dark:text-gray-100">58%</p>
          </div>
          <div class="rounded-lg bg-gray-50 p-3 dark:bg-gray-700/40">
            <p class="text-xs text-gray-500 dark:text-gray-400">Mobile</p>
            <p class="text-lg font-semibold text-gray-900 dark:text-gray-100">34%</p>
          </div>
          <div class="rounded-lg bg-gray-50 p-3 dark:bg-gray-700/40">
            <p class="text-xs text-gray-500 dark:text-gray-400">Tablet</p>
            <p class="text-lg font-semibold text-gray-900 dark:text-gray-100">8%</p>
          </div>
        </div>
      </BaseCard>
    </div>

    <!-- Top pages -->
    <BaseCard :padding="false">
      <template #header>
        <h4 class="font-semibold text-gray-900 dark:text-gray-100">Top Pages</h4>
      </template>
      <BaseTable :columns="topPageColumns" :data="topPages" :compact="true">
        <template #cell-page="{ value }">
          <span class="font-medium text-gray-900 dark:text-gray-100">{{ value }}</span>
        </template>
        <template #cell-views="{ value }">
          {{ Number(value).toLocaleString('en-US') }}
        </template>
        <template #cell-change="{ value }">
          <BaseBadge
            :variant="Number(value) >= 0 ? 'success' : 'danger'"
            size="sm"
          >
            {{ Number(value) >= 0 ? '+' : '' }}{{ value }}%
          </BaseBadge>
        </template>
      </BaseTable>
    </BaseCard>
  </div>
</template>
