/** Language labels are native names and stay readable while switching languages. */
export const LANGUAGE_OPTIONS = [
  {
    value: 'en',
    label: 'English',
    locale: 'en-US'
  },
  {
    value: 'es',
    label: 'Español',
    locale: 'es-ES'
  },
  {
    value: 'zh',
    label: '简体中文',
    locale: 'zh-CN'
  },
  {
    value: 'ja',
    label: '日本語',
    locale: 'ja-JP'
  },
  {
    value: 'ar',
    label: 'العربية',
    locale: 'ar-EG'
  },
  {
    value: 'hi',
    label: 'हिन्दी',
    locale: 'hi-IN'
  },
  {
    value: 'de',
    label: 'Deutsch',
    locale: 'de-DE'
  },
  {
    value: 'ne',
    label: 'नेपाली',
    locale: 'ne-NP'
  },
  {
    value: 'sq',
    label: 'Shqip',
    locale: 'sq-AL'
  },
  {
    value: 'hy',
    label: 'Հայերեն',
    locale: 'hy-AM'
  },
  {
    value: 'ms',
    label: 'Bahasa Melayu',
    locale: 'ms-MY'
  },
  {
    value: 'bs',
    label: 'bosanski',
    locale: 'bs-BA'
  },
  {
    value: 'my',
    label: 'မြန်မာ',
    locale: 'my-MM'
  },
  {
    value: 'ca',
    label: 'català',
    locale: 'ca-ES'
  },
  {
    value: 'cs',
    label: 'čeština',
    locale: 'cs-CZ'
  },
  {
    value: 'da',
    label: 'dansk',
    locale: 'da-DK'
  },
  {
    value: 'et',
    label: 'eesti',
    locale: 'et-EE'
  },
  {
    value: 'fr',
    label: 'Français',
    locale: 'fr-FR'
  },
  {
    value: 'it',
    label: 'Italiano',
    locale: 'it-IT'
  },
  {
    value: 'pt',
    label: 'Português',
    locale: 'pt-PT'
  },
  {
    value: 'pt-BR',
    label: 'Português (Brasil)',
    locale: 'pt-BR'
  },
  {
    value: 'ru',
    label: 'Русский',
    locale: 'ru-RU'
  },
  {
    value: 'uk',
    label: 'Українська',
    locale: 'uk-UA'
  },
  {
    value: 'pl',
    label: 'Polski',
    locale: 'pl-PL'
  },
  {
    value: 'nl',
    label: 'Nederlands',
    locale: 'nl-NL'
  },
  {
    value: 'sv',
    label: 'Svenska',
    locale: 'sv-SE'
  },
  {
    value: 'nb',
    label: 'Norsk bokmål',
    locale: 'nb-NO'
  },
  {
    value: 'fi',
    label: 'Suomi',
    locale: 'fi-FI'
  },
  {
    value: 'el',
    label: 'Ελληνικά',
    locale: 'el-GR'
  },
  {
    value: 'tr',
    label: 'Türkçe',
    locale: 'tr-TR'
  },
  {
    value: 'ko',
    label: '한국어',
    locale: 'ko-KR'
  },
  {
    value: 'id',
    label: 'Bahasa Indonesia',
    locale: 'id-ID'
  },
  {
    value: 'vi',
    label: 'Tiếng Việt',
    locale: 'vi-VN'
  },
  {
    value: 'th',
    label: 'ไทย',
    locale: 'th-TH'
  },
  {
    value: 'bn',
    label: 'বাংলা',
    locale: 'bn-BD'
  },
  {
    value: 'ta',
    label: 'தமிழ்',
    locale: 'ta-IN'
  },
  {
    value: 'te',
    label: 'తెలుగు',
    locale: 'te-IN'
  },
  {
    value: 'ur',
    label: 'اردو',
    locale: 'ur-PK'
  },
  {
    value: 'fa',
    label: 'فارسی',
    locale: 'fa-IR'
  },
  {
    value: 'he',
    label: 'עברית',
    locale: 'he-IL'
  },
  {
    value: 'ro',
    label: 'Română',
    locale: 'ro-RO'
  },
  {
    value: 'hu',
    label: 'Magyar',
    locale: 'hu-HU'
  },
  {
    value: 'bg',
    label: 'Български',
    locale: 'bg-BG'
  },
  {
    value: 'hr',
    label: 'Hrvatski',
    locale: 'hr-HR'
  },
  {
    value: 'sr',
    label: 'Српски',
    locale: 'sr-RS'
  },
  {
    value: 'sk',
    label: 'Slovenčina',
    locale: 'sk-SK'
  },
  {
    value: 'sl',
    label: 'Slovenščina',
    locale: 'sl-SI'
  },
  {
    value: 'lt',
    label: 'Lietuvių',
    locale: 'lt-LT'
  },
  {
    value: 'lv',
    label: 'Latviešu',
    locale: 'lv-LV'
  },
  {
    value: 'sw',
    label: 'Kiswahili',
    locale: 'sw-KE'
  },
  {
    value: 'fil',
    label: 'Filipino',
    locale: 'fil-PH'
  },
  {
    value: 'gu',
    label: 'ગુજરાતી',
    locale: 'gu-IN'
  },
  {
    value: 'mr',
    label: 'मराठी',
    locale: 'mr-IN'
  },
  {
    value: 'pa',
    label: 'ਪੰਜਾਬੀ',
    locale: 'pa-IN'
  },
  {
    value: 'kn',
    label: 'ಕನ್ನಡ',
    locale: 'kn-IN'
  },
  {
    value: 'zh-TW',
    label: '繁體中文',
    locale: 'zh-TW'
  }
] as const

export type SupportedLanguage = (typeof LANGUAGE_OPTIONS)[number]['value']
export const APP_LANGUAGES = LANGUAGE_OPTIONS.map(({ value }) => value)
export const RTL_LANGUAGES: readonly SupportedLanguage[] = ['ar', 'fa', 'he', 'ur']
