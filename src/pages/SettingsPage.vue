<script setup lang="ts">
import { ref, onMounted, type Component } from 'vue'
import { Sun, Moon, Monitor, Check } from '@lucide/vue'
import {
  BaseCard,
  BaseInput,
  BaseSelect,
  BaseToggle,
  BaseButton,
} from '@purdia/ui'
import { useToast } from '@purdia/toast'
import { useThemeStore, colorOptions, type Theme } from '@/stores/theme'

interface SettingsForm {
  siteName: string
  supportEmail: string
  language: string
  timezone: string
  dateFormat: string
  emailNotifications: boolean
  pushNotifications: boolean
  weeklyReport: boolean
}

const STORAGE_KEY = 'app_settings'

const themeStore = useThemeStore()
const toast = useToast()

const defaults: SettingsForm = {
  siteName: 'Vellyzium',
  supportEmail: 'support@vellyzium.dev',
  language: localStorage.getItem('app_locale') ?? 'en',
  timezone: 'Asia/Jakarta',
  dateFormat: 'DD/MM/YYYY',
  emailNotifications: true,
  pushNotifications: false,
  weeklyReport: true,
}

const form = ref<SettingsForm>({ ...defaults })

const themeOptions: { value: Theme; label: string; icon: Component }[] = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'System', icon: Monitor },
]

const languageOptions = [
  { label: 'English', value: 'en' },
  { label: 'Bahasa Indonesia', value: 'id' },
  { label: '日本語', value: 'ja' },
]

const timezoneOptions = [
  { label: 'Asia/Jakarta (GMT+7)', value: 'Asia/Jakarta' },
  { label: 'Asia/Makassar (GMT+8)', value: 'Asia/Makassar' },
  { label: 'Asia/Jayapura (GMT+9)', value: 'Asia/Jayapura' },
  { label: 'Asia/Singapore (GMT+8)', value: 'Asia/Singapore' },
  { label: 'UTC (GMT+0)', value: 'UTC' },
]

const dateFormatOptions = [
  { label: 'DD/MM/YYYY', value: 'DD/MM/YYYY' },
  { label: 'MM/DD/YYYY', value: 'MM/DD/YYYY' },
  { label: 'YYYY-MM-DD', value: 'YYYY-MM-DD' },
]

const notificationOptions: {
  key: 'emailNotifications' | 'pushNotifications' | 'weeklyReport'
  label: string
  description: string
}[] = [
  {
    key: 'emailNotifications',
    label: 'Email notifications',
    description: 'Send an email for new orders, invoices and mentions.',
  },
  {
    key: 'pushNotifications',
    label: 'Push notifications',
    description: 'Show browser notifications for important events.',
  },
  {
    key: 'weeklyReport',
    label: 'Weekly report',
    description: 'Send a summary of sales and traffic every Monday.',
  },
]

onMounted(() => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      form.value = { ...defaults, ...JSON.parse(saved) }
    }
  } catch {
    // Ignore broken saved data and keep the defaults.
  }
})

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(form.value))
  localStorage.setItem('app_locale', form.value.language)
  toast.success('Settings saved.')
}
</script>

<template>
  <div class="space-y-6 max-w-3xl">
    <div>
      <h1 class="text-2xl font-bold text-gray-900 dark:text-gray-100">Settings</h1>
      <p class="text-gray-500 mt-1 dark:text-gray-400">
        Manage appearance, general preferences and notifications.
      </p>
    </div>

    <!-- Appearance -->
    <BaseCard>
      <template #header>
        <h3 class="font-semibold text-gray-900 dark:text-white">Appearance</h3>
      </template>
      <div class="space-y-5">
        <div>
          <p class="text-sm font-medium text-gray-700 mb-2 dark:text-gray-300">Theme</p>
          <div class="grid grid-cols-3 gap-3 max-w-md">
            <button
              v-for="option in themeOptions"
              :key="option.value"
              type="button"
              class="flex flex-col items-center gap-2 rounded-lg border px-3 py-3 text-sm font-medium cursor-pointer transition-colors"
              :class="
                themeStore.theme === option.value
                  ? 'border-primary-500 bg-primary-50 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400'
                  : 'border-gray-200 text-gray-600 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-700/50'
              "
              @click="themeStore.setTheme(option.value)"
            >
              <component :is="option.icon" class="w-5 h-5" />
              {{ option.label }}
            </button>
          </div>
        </div>

        <div>
          <p class="text-sm font-medium text-gray-700 mb-2 dark:text-gray-300">Primary color</p>
          <div class="flex flex-wrap gap-2">
            <button
              v-for="color in colorOptions"
              :key="color.name"
              type="button"
              class="w-8 h-8 rounded-full cursor-pointer transition-transform hover:scale-110 ring-offset-2 ring-offset-white dark:ring-offset-gray-800"
              :class="
                themeStore.primaryColor === color.name
                  ? 'ring-2 ring-gray-900 dark:ring-white scale-110'
                  : ''
              "
              :style="{ backgroundColor: color.swatch }"
              :title="color.label"
              :aria-label="`Set primary color to ${color.label}`"
              @click="themeStore.setColor(color.name)"
            />
          </div>
        </div>
      </div>
    </BaseCard>

    <!-- General -->
    <BaseCard>
      <template #header>
        <h3 class="font-semibold text-gray-900 dark:text-white">General</h3>
      </template>
      <div class="space-y-4">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <BaseInput v-model="form.siteName" label="Site name" />
          <BaseInput v-model="form.supportEmail" label="Support email" type="email" />
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <BaseSelect
            v-model="form.language"
            label="Language"
            :options="languageOptions"
            :searchable="false"
          />
          <BaseSelect
            v-model="form.timezone"
            label="Timezone"
            :options="timezoneOptions"
          />
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <BaseSelect
            v-model="form.dateFormat"
            label="Date format"
            :options="dateFormatOptions"
            :searchable="false"
          />
        </div>
      </div>
    </BaseCard>

    <!-- Notifications -->
    <BaseCard>
      <template #header>
        <h3 class="font-semibold text-gray-900 dark:text-white">Notifications</h3>
      </template>
      <div class="space-y-4">
        <div
          v-for="option in notificationOptions"
          :key="option.key"
          class="flex items-center justify-between gap-4"
        >
          <div>
            <p class="text-sm font-medium text-gray-900 dark:text-white">{{ option.label }}</p>
            <p class="text-xs text-gray-500 dark:text-gray-400">{{ option.description }}</p>
          </div>
          <BaseToggle v-model="form[option.key]" />
        </div>
      </div>
    </BaseCard>

    <div class="flex justify-end">
      <BaseButton variant="primary" :icon="Check" @click="save">Save settings</BaseButton>
    </div>
  </div>
</template>
