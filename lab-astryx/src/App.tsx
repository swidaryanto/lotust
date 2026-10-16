import { useState, type CSSProperties } from 'react'
import { LayerProvider } from '@astryxdesign/core/Layer'
import { HStack, StackItem } from '@astryxdesign/core/Layout'
import {
  SegmentedControl,
  SegmentedControlItem,
} from '@astryxdesign/core/SegmentedControl'
import { Switch } from '@astryxdesign/core/Switch'
import { Text } from '@astryxdesign/core/Text'
import { Theme } from '@astryxdesign/core/theme'
import { neutralTheme } from '@astryxdesign/theme-neutral'
import AiChatPage from './pages/ai-chat/page.tsx'
import SettingsTemplate from './pages/page.tsx'

const topBarStyle: CSSProperties = {
  minHeight: 52,
  paddingInline: 20,
  paddingBlock: 8,
  borderBottom: '1px solid var(--color-border-subtle, rgba(255,255,255,0.1))',
  background: 'var(--color-background-body)',
  boxSizing: 'border-box',
}

export default function App() {
  const [surface, setSurface] = useState('ai-chat')
  const [isDark, setIsDark] = useState(true)

  return (
    <Theme theme={neutralTheme} mode={isDark ? 'dark' : 'light'}>
      <LayerProvider>
        <div className="lab">
          <div style={topBarStyle}>
            <HStack vAlign="center" gap={3} wrap="wrap">
              <StackItem size="fill">
                <HStack vAlign="center" gap={2} wrap="wrap">
                  <Text type="body" weight="semibold">
                    W Labs
                  </Text>
                  <Text type="supporting" color="secondary">
                    Astryx playground ·{' '}
                    <a href="https://widaryanto.com">widaryanto.com</a>
                  </Text>
                </HStack>
              </StackItem>
              <SegmentedControl
                label="View"
                value={surface}
                onChange={setSurface}
                size="sm"
              >
                <SegmentedControlItem
                  value="ai-chat"
                  label="AI Chat + Artifact"
                />
                <SegmentedControlItem value="settings" label="Settings" />
              </SegmentedControl>
              <Switch
                label="Dark"
                value={isDark}
                onChange={setIsDark}
                size="sm"
              />
            </HStack>
          </div>
          {surface === 'ai-chat' ? <AiChatPage /> : <SettingsTemplate />}
        </div>
      </LayerProvider>
    </Theme>
  )
}
