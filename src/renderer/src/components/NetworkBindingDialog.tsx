import { translateText as tr, useAppLanguage } from '../i18n'
import { useEffect, useState } from 'react'
import { useAppStore } from '../store/useAppStore'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from './ui/alert-dialog'

/** Only warn once there's a second network that won't get used. */
export function NetworkBindingDialog(): React.JSX.Element {
  useAppLanguage()
  const networkCount = useAppStore((store) => store.interfaces.length)
  const [supported, setSupported] = useState(true)
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    window.plexo.deviceBindingSupported().then(setSupported, () => {})
  }, [])

  return (
    <AlertDialog
      open={!supported && !dismissed && networkCount > 1}
      onOpenChange={(open) => {
        if (!open) setDismissed(true)
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{tr('Only your default network can be used')}</AlertDialogTitle>
          <AlertDialogDescription>
            {tr(
              "FDm couldn't bind connections to individual networks. Downloads will use your system's routing instead, so the other networks may not add speed."
            )}
            {window.plexo.platform === 'linux' &&
              tr(' On Linux, this requires kernel 5.7 or newer.')}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogAction>{tr('Got it')}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
