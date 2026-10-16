import { LayerProvider } from '@astryxdesign/core/Layer'
import { Theme } from '@astryxdesign/core/theme'
import { neutralTheme } from '@astryxdesign/theme-neutral'
import SettingsTemplate from './pages/page.tsx'

export default function App() {
  return (
    <Theme theme={neutralTheme} mode="dark">
      <LayerProvider>
        <SettingsTemplate />
      </LayerProvider>
    </Theme>
  )
}
