import { api } from './api'
import { localizeDocument, setExtensionLanguage } from './i18n'
import { loadSettings } from './settings'

async function render(): Promise<void> {
  setExtensionLanguage((await loadSettings()).language)
  localizeDocument()
}
api.storage.onChanged.addListener(() => void render())
void render()
