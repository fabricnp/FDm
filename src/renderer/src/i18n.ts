import { useAppStore } from './store/useAppStore'
import { translateText, setLanguage } from '@shared/i18n'
import type { AppLanguage } from '@shared/types'

export { appLocale, translateText } from '@shared/i18n'
export { LANGUAGE_OPTIONS as LANGUAGES } from '@shared/languages'
setLanguage(useAppStore.getState().language)
useAppStore.subscribe((state) => setLanguage(state.language))
export function useAppLanguage(): AppLanguage {
  return useAppStore((store) => store.language)
}
export function useTranslation(): (text: string) => string {
  const language = useAppLanguage()
  return (text) => translateText(text, language)
}
