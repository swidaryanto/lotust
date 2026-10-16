import { useState, type CSSProperties } from 'react'
import { useMediaQuery } from '@astryxdesign/core/hooks'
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

const shellStyle: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  height: '100dvh',
  width: '100%',
  overflow: 'hidden',
}

const topBarStyle: CSSProperties = {
  flexShrink: 0,
  minHeight: 52,
  paddingInline: 14,
  paddingBlock: 8,
  borderBottom: '1px solid var(--color-border-subtle, rgba(255,255,255,0.1))',
  background: 'var(--color-background-body)',
  boxSizing: 'border-box',
}

const bodyStyle: CSSProperties = {
  flex: 1,
  minHeight: 0,
  overflowY: 'auto',
}

export default function App() {
  const [surface, setSurface] = useState('ai-chat')
  const [isDark, setIsDark] = useState(true)
  const isMobile = useMediaQuery('(max-width: 768px)')

  return (
    <Theme theme={neutralTheme} mode={isDark ? 'dark' : 'light'}>
      <LayerProvider>
        <div className="lab" style={shellStyle}>
          <div style={topBarStyle}>
            <HStack vAlign="center" gap={isMobile ? 2 : 3} wrap="nowrap">
              <StackItem size="fill">
                <HStack vAlign="center" gap={1.5} wrap="nowrap">
                  <Text type="body" weight="semibold">
                    W Labs
                  </Text>
                  <Text type="supporting" color="secondary">
                    {isMobile ? (
                      <>
                        · <a href="https://widaryanto.com">widaryanto.com</a>
                      </>
                    ) : (
                      <>
                        Astryx playground ·{' '}
                        <a href="https://widaryanto.com">widaryanto.com</a>
                      </>
                    )}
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
                  label={isMobile ? 'AI Chat' : 'AI Chat + Artifact'}
                />
                <SegmentedControlItem value="settings" label="Settings" />
              </SegmentedControl>
              <Switch
                label="Dark"
                isLabelHidden={isMobile}
                value={isDark}
                onChange={setIsDark}
                size="sm"
              />
            </HStack>
          </div>
          <div style={bodyStyle}>
            {surface === 'ai-chat' ? <AiChatPage /> : <SettingsTemplate />}
          </div>
        </div>
      </LayerProvider>
    </Theme>
  )
}
