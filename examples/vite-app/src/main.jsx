import React from 'react'
import { createRoot } from 'react-dom/client'
import 'kinetic-ui/kinetic.css'
import {
  ThemeProvider,
  ThemeSwitcher,
  Card,
  CardHead,
  CardBody,
  Button,
  Badge,
  CountUp,
  LikeCount,
  NumberStepper,
} from 'kinetic-ui'

function App() {
  const [n, setN] = React.useState(3)
  return (
    <ThemeProvider defaultPalette="indigo" defaultFont="office" defaultScale="compact">
      <div className="k-scope" style={{ padding: 24, display: 'grid', gap: 12, maxWidth: 420 }}>
        <Card>
          <CardHead title="Kinetic UI works here" right={<Badge tone="lime">packaged</Badge>} />
          <CardBody>
            <p style={{ marginTop: 0 }}>
              <CountUp value={1284} /> installs · <LikeCount count={94} />
            </p>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <Button variant="solid">Save</Button>
              <Button variant="ghost">Cancel</Button>
              <NumberStepper value={n} onChange={setN} />
            </div>
          </CardBody>
        </Card>
      </div>
      <ThemeSwitcher />
    </ThemeProvider>
  )
}

createRoot(document.getElementById('root')).render(<App />)
