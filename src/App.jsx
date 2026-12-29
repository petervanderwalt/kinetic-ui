import React, { useEffect, useRef, useState } from 'react'
import {
  Button,
  IconButton,
  Kbd,
  Label,
  Field,
  Input,
  Textarea,
  Select,
  Checkbox,
  Switch,
  Slider,
  Segmented,
  Tabs,
  Accordion,
  Card,
  CardHead,
  CardBody,
  Badge,
  Avatar,
  AvatarGroup,
  Tooltip,
  Progress,
  Menu,
  ToastProvider,
  useToast,
  ThemeProvider,
  ThemeSwitcher,
  TypePanel,
  useTheme,
  PALETTES,
  FONTS,
  SCALES,
} from './lib/index.js'
import catalog from './catalog.json'
import { DocsPage } from './Docs.jsx'
import {
  ChatThread,
  ChatMessage,
  Composer,
  ToolCall,
  Reasoning,
  Suggest,
  Citation,
  TypingDots,
  TokenMeter,
  Scene3D,
  ViewportControls,
  LayerStack,
  DrawToolbar,
  ToolOptionsBar,
  PaletteStrip,
  Ruler,
  DRAW_TOOLS,
  StatTile,
  Gauge,
  Meter,
  Heatcells,
  ActionTile,
  KeyValue,
  CopyField,
  Knob,
  Odometer,
  PatchBay,
  Spectrum,
  Compass,
  RouteBay,
  Waveform,
  Transport,
  VideoPlayer,
  Playlist,
  Jukebox,
  HighScores,
  TRACKS,
  MixerBank,
  LevelMeter,
  GraphicEq,
  StepSequencer,
  Arrangement,
  AutomationLane,
  SendRack,
  PianoKeys,
  Metronome,
  Calendar,
  DatePicker,
  DateRange,
  ScheduleRow,
  RelativeTime,
  Countdown,
  DataGrid,
  TreeView,
  Pagination,
  FilterChips,
  Skeleton,
  SkeletonCard,
  EmptyState,
  Banner,
  ConfirmDialog,
  Drawer,
  Popover,
  CommandPalette,
  Breadcrumb,
  Stepper,
  NavTree,
  Dropzone,
  TagInput,
  OtpField,
  PasswordMeter,
  Rating,
  LogViewer,
  DiffBlock,
  JsonTree,
  SignaturePad,
  CompareSlider,
  QrBlock,
  LineChart,
  BarChart,
  DonutChart,
  ScatterPlot,
  Candles,
  LINE_SERIES,
  LINE_LABELS,
  BAR_SERIES,
  BAR_LABELS,
  DONUT_DATA,
  PIE_DATA,
  SCATTER_DATA,
  CANDLE_DATA,
  Kanban,
  Presence,
  CommentPins,
  StickerWall,
  OrbitCloud,
  NumberWall,
  WorkspaceBar,
  BulkBar,
  Timeline,
  Tour,
  SoundSwitch,
  BrandSurface,
  MobileShell,
  DensitySwitch,
  ThemeLink,
  playCue,
  FEEL_CUES,
  SplitPane,
  VirtualList,
  MasonryGrid,
  Combobox,
  ColorPicker,
  RangeSlider,
  MentionInput,
  RadialChart,
  FunnelChart,
  HeatmapGrid,
  Treemap,
  NotificationCenter,
  BottomSheet,
  PullToRefresh,
  ScrollReveal,
  TiltCard,
  MagneticButton,
  FlipList,
  CodeBlock,
  Markdown,
  Lightbox,
  ClipboardButton,
  FullscreenToggle,
  PrintView,
  FocusTrap,
  LiveRegion,
  SkipLink,
  RibbonMenu,
  RIBBON_TABS,
  Wizard,
  WIZARD_STEPS,
  ImageCropper,
  CROP_PRESETS,
  RichTextEditor,
  RTE_SAMPLE,
  ParallaxScene,
  PARALLAX_LAYERS,
  ScrambleText,
  SCRAMBLE_TEXT,
  ConfettiBurst,
  CONFETTI_COLORS,
  RippleCard,
  SpringBox,
  MorphShape,
  WaveText,
  WAVE_TEXT,
  ProgressRing,
  TextReveal,
  REVEAL_TEXT,
  Marquee,
  MARQUEE_ITEMS,
  FlipCard3D,
  ParticleField,
  Aurora,
  CursorTrail,
  ElasticToggle,
  DragList,
  DRAG_ITEMS,
  BorderBeam,
  Meteors,
  Shimmer,
  SHIMMER_TEXT,
  Typewriter,
  TYPEWRITER_TEXT,
  StackedCards,
  STACKED_CARDS,
  Orbit,
  GradientText,
  GRADIENT_TEXT,
  NumberTicker,
  FileBrowser,
  FILE_TREE,
  WeekCalendar,
  WEEK_EVENTS,
  TourBuilder,
  TOUR_BUILDER_STEPS,
  ChatInput,
  ColorWheel,
  Gantt,
  GANTT_TASKS,
  GlitchText,
  GLITCH_TEXT,
  NeonText,
  NEON_TEXT,
  BounceBall,
  HoverReveal,
  Navbar,
  NAV_LINKS,
  Footer,
  FOOTER_COLS,
  Cart,
  CART_ITEMS,
  Carousel3D,
  CAROUSEL_ITEMS,
  Kaleidoscope,
  FractalTree,
  AudioBars,
  LadderLogic,
  LADDER_RUNGS,
  LogicGates,
  StateMachine,
  SM_STATES,
  SM_TRANSITIONS,
  CircuitBoard,
  PipeNetwork,
  Breadboard,
  Stack,
  Grid,
  Container,
  Divider,
  Spacer,
} from './lib/index.js'
import {
  Plus,
  Search,
  More,
  Arrow,
  Trash,
  Copy,
  Sliders,
  Sparkle,
  Bell,
  Layers,
  Note,
} from './lib/icons.jsx'

const rows = [
  { name: 'Orbit sync', owner: 'AM', state: ['Live', 'accent'], updated: '2m', load: '18%' },
  { name: 'Draft review', owner: 'KL', state: ['Queued', 'lime'], updated: '14m', load: '42%' },
  { name: 'Pricing test', owner: 'JD', state: ['Live', 'accent'], updated: '1h', load: '7%' },
  { name: 'Onboarding v3', owner: 'RT', state: ['Paused'], updated: '3h', load: '0%' },
]

function Section({ id, index, title, note, children }) {
  return (
    <section className="sec" id={id}>
      <div className="sec__head">
        <span className="sec__index">{index}</span>
        <h2 className="sec__title">{title}</h2>
        <p className="sec__note">{note}</p>
      </div>
      <div className="grid">{children}</div>
    </section>
  )
}

function PaletteWall() {
  const { paletteId, setPalette } = useTheme()
  return (
    <div className="palettewall">
      {PALETTES.map((p) => (
        <button
          key={p.id}
          type="button"
          className="palettewall__item"
          data-active={p.id === paletteId}
          title={p.name}
          onClick={() => setPalette(p.id)}
        >
          <span
            className="palettewall__strip"
            style={{ background: p.surface }}
            aria-hidden="true"
          >
            <i style={{ background: p.paper }} />
            <i style={{ background: p.ink }} />
            <i style={{ background: p.accent }} />
            <i style={{ background: p.lime }} />
          </span>
          <span className="palettewall__name">{p.name}</span>
        </button>
      ))}
    </div>
  )
}

const REPLIES = [
  'The rail reads well at 24px. Keep Select and Edit nodes together, then a hairline, then the drawing tools.',
  'I would widen the rail to 28px only when labels are on. Otherwise the shortcut tip does the work on hover.',
  'Palette is wired: click sets fill, Shift-click sets stroke. The active fill keeps a dark ring so it reads at 13px.',
]

function ChatDemo() {
  const [msgs, setMsgs] = useState([
    {
      role: 'assistant',
      time: '09:41',
      tool: {
        name: 'read_scene',
        status: 'done',
        duration: '48ms',
        args: '{ "layer": "toolbar", "depth": 2 }',
        result:         '3 groups · 10 tools · 24 px rail',
      },
      text: (
        <>
          The toolbar has three groups and ten tools. The shape tools sit after the pen, which buries
          Rectangle one level too deep for a 24px rail. <Citation n={1} source="toolbar.spec.md" />
          Want me to fold the pen and pencil into one flyout?
        </>
      ),
    },
    { role: 'user', time: '09:42', text: 'Yes. And move text next to the shapes.' },
  ])
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState(false)
  const [count, setCount] = useState(0)
  const endRef = useRef(null)
  const timer = useRef(null)

  useEffect(() => () => clearInterval(timer.current), [])
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end', behavior: 'smooth' })
  }, [msgs, busy])

  const stop = () => {
    clearInterval(timer.current)
    timer.current = null
    setBusy(false)
    setMsgs((m) => {
      const next = [...m]
      const last = next.length - 1
      if (next[last]?.streaming) next[last] = { ...next[last], streaming: false }
      return next
    })
  }

  const send = (raw) => {
    const text = String(raw || '').trim()
    if (!text || busy) return
    setDraft('')
    setBusy(true)
    setMsgs((m) => [...m, { role: 'user', time: 'now', text }])
    const reply = REPLIES[count % REPLIES.length]
    setCount((c) => c + 1)
    setTimeout(() => {
      setMsgs((m) => [...m, { role: 'assistant', time: 'now', text: '', streaming: true }])
      let i = 0
      timer.current = setInterval(() => {
        i += 4
        setMsgs((m) => {
          const next = [...m]
          const last = next.length - 1
          next[last] = { ...next[last], text: reply.slice(0, i) }
          return next
        })
        if (i >= reply.length) {
          clearInterval(timer.current)
          timer.current = null
          setMsgs((m) => {
            const next = [...m]
            const last = next.length - 1
            next[last] = { ...next[last], streaming: false }
            return next
          })
          setBusy(false)
        }
      }, 26)
    }, 520)
  }

  return (
    <div className="chatdemo">
      <ChatThread
        title="Scout"
        meta="kinetic-4 · 128k"
        right={
          <Badge dot tone="lime">
            live
          </Badge>
        }
        footer={
          <div className="chatdemo__foot">
            <Suggest
              title=""
              items={['Fold the pen and pencil', 'Widen the rail', 'Wire the strip']}
              onPick={send}
            />
            <Composer
              value={draft}
              onChange={setDraft}
              onSend={send}
              onStop={stop}
              busy={busy}
              model="Kinetic 4"
              tokens={41800}
            />
          </div>
        }
      >
        {msgs.map((m, i) => (
          <ChatMessage
            key={i}
            role={m.role}
            time={m.time}
            streaming={m.streaming}
            actions={
              m.role === 'assistant' && !m.streaming ? (
                <>
                  <IconButton label="Copy" size="sm">
                    <Copy width={11} height={11} />
                  </IconButton>
                  <IconButton label="Regenerate" size="sm">
                    <Sliders width={11} height={11} />
                  </IconButton>
                </>
              ) : null
            }
          >
            {m.tool && <ToolCall {...m.tool} />}
            {m.text}
          </ChatMessage>
        ))}
        <span ref={endRef} />
      </ChatThread>
    </div>
  )
}

function Demo() {
  const toast = useToast()
  const { palette, font, scale } = useTheme()
  const [seg, setSeg] = useState('grid')
  const [tab, setTab] = useState('overview')
  const [live, setLive] = useState(true)
  const [auto, setAuto] = useState(false)
  const [density, setDensity] = useState(62)
  const [email, setEmail] = useState('studio@kinetic.dev')
  const [count, setCount] = useState(1)
  const [saved, setSaved] = useState(false)
  const [kind, setKind] = useState('ico')
  const [zoom, setZoom] = useState(100)
  const [layer, setLayer] = useState('edges')
  const [tool, setTool] = useState('rect')
  const [fill, setFill] = useState('#4f46e5')
  const [stroke, setStroke] = useState('#15171c')
  const [drive, setDrive] = useState(46)
  const [tone, setTone] = useState(2)
  const [heading, setHeading] = useState(42)
  const [playing, setPlaying] = useState(true)
  const [elapsed, setElapsed] = useState(83)
  const [volume, setVolume] = useState(64)
  const [track, setTrack] = useState(0)
  const [shuffle, setShuffle] = useState(false)
  const [repeat, setRepeat] = useState(false)
  const [monitor, setMonitor] = useState(true)
  const [confirm, setConfirm] = useState(false)
  const [drawer, setDrawer] = useState(false)
  const [cmd, setCmd] = useState(false)
  const [step, setStep] = useState(1)
  const [nav, setNav] = useState('components')
  const [tour, setTour] = useState(false)
  const [bulkRows, setBulkRows] = useState([false, false, false, false])
  const [mob, setMob] = useState('home')
  const [ws, setWs] = useState({ view: 'all', query: '' })
  const [brandSeed, setBrandSeed] = useState('kinetic')
  const [calDay, setCalDay] = useState('2026-12-27')
  const [due, setDue] = useState('2026-12-27')
  const [review, setReview] = useState('2027-01-08')
  const [combo, setCombo] = useState('indigo')
  const [swatch, setSwatch] = useState('#4f46e5')
  const [range, setRange] = useState([24, 76])
  const [sheet, setSheet] = useState(false)
  const [light, setLight] = useState(false)
  const [liveMsg, setLiveMsg] = useState('Ready')
  const bigRef = useRef(null)

  useEffect(() => {
    const onKey = (e) => {
      if (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setCmd(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    if (!playing) return undefined
    const id = setInterval(() => setElapsed((v) => (v + 0.5 >= 214 ? 0 : v + 0.5)), 500)
    return () => clearInterval(id)
  }, [playing])

  return (
    <div className="shell">
      <aside className="rail">
        <div className="brand">
          <span className="brand__mark">
            <Layers width={13} height={13} />
          </span>
          <span className="brand__name">Kinetic</span>
          <span className="brand__ver">v0.1</span>
        </div>
        <nav className="railnav">
          {[
            ['—', 'Foundations', 'foundations'],
            ['01', 'Controls', 'controls'],
            ['02', 'Fields', 'fields'],
            ['03', 'Motion', 'motion'],
            ['04', 'Data', 'data'],
            ['05', 'Depth', 'depth'],
            ['06', 'Palette', 'palette'],
            ['07', 'Chat', 'chat'],
            ['08', 'Canvas', 'canvas'],
            ['09', 'Tools', 'tools'],
            ['10', 'Widgets', 'widgets'],
            ['11', 'Curious', 'curious'],
            ['12', 'Sound', 'audio'],
            ['13', 'Video', 'video'],
            ['14', 'Arcade', 'arcade'],
            ['15', 'Routes', 'routes'],
            ['16', 'Studio', 'studio'],
            ['17', 'Time', 'time'],
            ['18', 'Grid', 'grid'],
            ['19', 'States', 'states'],
            ['20', 'Nav', 'nav'],
            ['21', 'Forms+', 'forms'],
            ['22', 'Dev', 'dev'],
            ['23', 'Charts', 'charts'],
            ['24', 'Boards', 'boards'],
            ['25', 'Numbers', 'numbers'],
            ['27', 'Workspace', 'workspace'],
            ['28', 'Grid+', 'gridpro'],
            ['29', 'Shell', 'shell'],
            ['30', 'Link', 'themelink'],
            ['31', 'Tour', 'tour'],
            ['32', 'Feel', 'feel'],
            ['33', 'Brand', 'brand'],
            ['35', 'Layout', 'layout'],
            ['36', 'Fields+', 'fields2'],
            ['37', 'Charts+', 'charts2'],
            ['38', 'Notify', 'notify'],
            ['39', 'Feel+', 'motion2'],
            ['40', 'Content', 'content'],
            ['41', 'Util', 'util'],
            ['42', 'A11y', 'a11y'],
            ['43', 'Ribbon', 'ribbon'],
            ['44', 'Wizard', 'wizard'],
            ['45', 'Cropper', 'cropper'],
            ['46', 'Rich text', 'richtext'],
            ['48', 'Parallax', 'parallax'],
            ['49', 'Scramble', 'scramble'],
            ['50', 'Confetti', 'confetti'],
            ['51', 'Ripple', 'ripple'],
            ['52', 'Spring', 'springbox'],
            ['53', 'Morph', 'morph'],
            ['54', 'Wave', 'wave'],
            ['55', 'Ring', 'ring'],
            ['57', 'Reveal', 'reveal'],
            ['58', 'Marquee', 'marquee'],
            ['59', 'Flip3D', 'flip3d'],
            ['60', 'Particles', 'particles'],
            ['61', 'Aurora', 'aurora'],
            ['62', 'Trail', 'trail'],
            ['63', 'Elastic', 'elastic'],
            ['64', 'Draglist', 'draglist'],
            ['66', 'Beam', 'beam'],
            ['67', 'Meteors', 'meteors'],
            ['68', 'Shimmer', 'shimmer'],
            ['69', 'Typewriter', 'typewriter'],
            ['70', 'Stacked', 'stacked'],
            ['71', 'Orbit', 'orbit'],
            ['72', 'Gradtext', 'gradtext'],
            ['73', 'Ticker', 'ticker'],
            ['75', 'Files', 'files'],
            ['76', 'Weekcal', 'weekcal'],
            ['77', 'Tourbld', 'tourbld'],
            ['78', 'Chatin', 'chatin'],
            ['79', 'Colorwh', 'colorwh'],
            ['80', 'Gantt', 'gantt'],
            ['82', 'Glitch', 'glitch'],
            ['83', 'Neon', 'neon'],
            ['84', 'Bounce', 'bounce'],
            ['85', 'Hoverrev', 'hoverrev'],
            ['87', 'Navbar', 'navbar'],
            ['88', 'Footer', 'footer'],
            ['89', 'Cart', 'cart'],
            ['90', 'Carousel', 'carousel'],
            ['91', 'Kaleido', 'kaleido'],
            ['92', 'Fractal', 'fractal'],
            ['93', 'Audiobars', 'audiobars'],
            ['95', 'Ladder', 'ladder'],
            ['96', 'Gates', 'gates'],
            ['97', 'Statem', 'statem'],
            ['98', 'Circuit', 'circuit'],
            ['99', 'Pipes', 'pipes'],
            ['100', 'Bread', 'bread'],
            ['102', 'Stack', 'stack'],
            ['103', 'Grid', 'grid'],
            ['104', 'Container', 'container'],
            ['105', 'Divider', 'divider'],
            ['106', 'Spacer', 'spacer'],
            ['107', 'Docs', 'docs'],
          ].map(([num, name, id]) => (
            <a key={id} href={`#${id}`} className="railnav__link">
              <span className="railnav__num">{num}</span>
              {name}
            </a>
          ))}
        </nav>
        <div className="rail__foot">
          <Badge dot pulse>
            Live
          </Badge>
          <span className="rail__hint">
            {catalog.components.length} components · {PALETTES.length} palettes
          </span>
        </div>
      </aside>

      <main className="main">
        <header className="hero" id="foundations">
          <div className="hero__copy">
            <Label>Interface system · compact · kinetic</Label>
            <h1 className="hero__title">
              Small type.
              <br />
              <span className="hero__mark">Big response.</span>
            </h1>
            <p className="hero__text">
              A dense React + CSS kit for tools that feel alive. Every surface reacts to the
              cursor, every press has weight, every panel arrives with intent. 12.5px base,
              28px controls, zero wasted pixels.
            </p>
            <div className="hero__actions">
              <Button variant="solid" icon={<Sparkle width={13} height={13} />}>
                Get started
              </Button>
              <Button iconRight={<Arrow width={13} height={13} />}>Read the docs</Button>
              <Tooltip tip="Copy install command">
                <Button
                  variant="ghost"
                  onClick={() => toast.push({ title: 'Copied', message: 'npm i kinetic-ui' })}
                >
                  <code className="hero__code">npm i kinetic-ui</code>
                </Button>
              </Tooltip>
            </div>
          </div>

          <div className="hero__panel">
            <div className="console">
              <div className="console__bar">
                <span className="console__dots">
                  <i />
                  <i />
                  <i />
                </span>
                <span className="console__file">deck / texture — 08</span>
                <Badge tone="lime">draft</Badge>
              </div>
              <div className="console__body">
                <Tabs
                  tabs={[
                    { label: 'Overview', value: 'overview' },
                    { label: 'Layers', value: 'layers' },
                    { label: 'Export', value: 'export' },
                  ]}
                  value={tab}
                  onChange={setTab}
                />
                <div className="console__row">
                  <div>
                    <div className="console__h">Live preview</div>
                    <div className="console__sub">Realtime render, 4 layers</div>
                  </div>
                  <Switch checked={live} onChange={setLive} aria-label="Live preview" />
                </div>
                <Slider
                  label="Opacity"
                  value={density}
                  suffix="%"
                  onChange={setDensity}
                />
                <div className="console__row">
                  <span className="console__sub">Uploading texture…</span>
                  <Badge tone="accent">62%</Badge>
                </div>
                <Progress value={62} />
                <div className="console__row">
                  <AvatarGroup people={['AM', 'KL', 'JD', 'RT']} />
                  <div className="console__btns">
                    <IconButton label="More" size="sm">
                      <More width={13} height={13} />
                    </IconButton>
                    <Button
                      size="sm"
                      variant="solid"
                      onClick={() =>
                        toast.push({
                          title: 'Preview exported',
                          message: 'texture-deck-v08.png is in your downloads.',
                          tone: 'done',
                        })
                      }
                    >
                      Export
                    </Button>
                  </div>
                </div>
              </div>
            </div>
            <div className="hero__chips">
              <span className="chip">hairline surfaces</span>
              <span className="chip">cursor spotlight</span>
              <span className="chip">spring weights</span>
            </div>
          </div>
        </header>

        <Section
          index="01"
          title="Controls"
          note="Buttons carry a cursor spotlight and a 97.5% press. Nothing overshoots into noise."
        >
          <Card className="span3">
            <CardHead title="Buttons" right={<Badge tone="accent">6 variants</Badge>} />
            <CardBody className="stack">
              <div className="row">
                <Button variant="solid">Primary</Button>
                <Button>Secondary</Button>
                <Button variant="soft">Soft</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="lime">Accent</Button>
                <Button variant="danger" icon={<Trash width={13} height={13} />}>
                  Delete
                </Button>
              </div>
              <div className="row">
                <Button size="sm" icon={<Plus width={12} height={12} />}>
                  Small
                </Button>
                <Button size="sm" loading>
                  Saving
                </Button>
                <Button size="sm" disabled>
                  Disabled
                </Button>
                <IconButton label="Search">
                  <Search width={13} height={13} />
                </IconButton>
                <IconButton label="Sliders" round>
                  <Sliders width={13} height={13} />
                </IconButton>
                <span className="row__keys">
                  <Kbd>⌘</Kbd>
                  <Kbd>K</Kbd>
                </span>
              </div>
            </CardBody>
          </Card>

          <Card className="span2">
            <CardHead title="Signals" />
            <CardBody className="stack">
              <div className="row">
                <Badge dot pulse>
                  Operational
                </Badge>
                <Badge tone="accent" dot>
                  Synced
                </Badge>
                <Badge tone="lime">New</Badge>
                <Badge tone="danger">3 alerts</Badge>
              </div>
              <div className="row row--between">
                <AvatarGroup people={['AM', 'KL', 'JD', 'RT', 'PN']} size="sm" />
                <Tooltip tip="Assign to me">
                  <button className="k-btn k-btn--ghost k-btn--sm">
                    <Avatar initials="YO" size="sm" />
                    Assign
                  </button>
                </Tooltip>
              </div>
            </CardBody>
          </Card>
        </Section>

        <Section
          index="02"
          title="Fields"
          note="Labels are 10px and tracked wide so values stay the loudest thing in the row."
        >
          <Card className="span3">
            <CardHead
              title="Project settings"
              right={
                <Badge>
                  <Bell width={10} height={10} /> autosaved
                </Badge>
              }
            />
            <CardBody className="form">
              <Field label="Workspace" hint="Primary">
                <Select defaultValue="studio">
                  <option value="studio">Kinetic Studio</option>
                  <option value="lab">Kinetic Lab</option>
                  <option value="oss">Open source</option>
                </Select>
              </Field>
              <Field label="Contact email">
                <Input
                  icon={<Search width={12} height={12} />}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@studio.dev"
                />
              </Field>
              <Field label="Notes">
                <Textarea placeholder="What changed in this pass?" rows={2} />
              </Field>
              <div className="row row--between">
                <div className="stack stack--tight">
                  <Checkbox label="Ship notifications" defaultChecked />
                  <Checkbox label="Beta channel" />
                </div>
                <div className="stack stack--tight">
                  <Switch checked={auto} onChange={setAuto} label="Auto-export" />
                  <Switch checked={live} onChange={setLive} label="Live preview" />
                </div>
                <Button
                  variant="solid"
                  size="sm"
                  loading={saved}
                  onClick={() => {
                    setSaved(true)
                    setTimeout(() => setSaved(false), 1400)
                    toast.push({
                      title: 'Settings saved',
                      message: `${email} will get the digest.`,
                      tone: 'done',
                    })
                  }}
                >
                  Save changes
                </Button>
              </div>
            </CardBody>
          </Card>

          <Card className="span2">
            <CardHead title="Quick add" right={<span className="muted mono">⌘N</span>} />
            <CardBody className="stack">
              <Input placeholder="New project name" icon={<Plus width={12} height={12} />} />
              <Slider label="Density" value={density} onChange={setDensity} suffix="%" />
              <div className="row">
                <Button size="sm" variant="solid" onClick={() => toast.push({ title: 'Project created', message: 'Linked to Kinetic Studio.', tone: 'done' })}>
                  Create
                </Button>
                <Button size="sm" variant="ghost">
                  Cancel
                </Button>
              </div>
            </CardBody>
          </Card>
        </Section>

        <Section
          index="03"
          title="Motion"
          note="Indicators measure themselves and slide on a spring. Panels open by row height, never by max-height."
        >
          <Card className="span2">
            <CardHead title="View switch" />
            <CardBody className="stack stack--lg">
              <Segmented
                options={[
                  { label: 'Grid', value: 'grid' },
                  { label: 'List', value: 'list' },
                  { label: 'Board', value: 'board' },
                ]}
                value={seg}
                onChange={setSeg}
              />
              <Tabs
                tabs={[
                  { label: 'Overview', value: 'overview' },
                  { label: 'Layers', value: 'layers' },
                  { label: 'Export', value: 'export' },
                ]}
                value={tab}
                onChange={setTab}
              />
              <div className="stack stack--tight">
                <div className="row row--between muted">
                  <span>Render queue</span>
                  <span className="mono">{count} of 4</span>
                </div>
                <Progress value={count * 25} />
                <div className="row">
                  <Button
                    size="sm"
                    onClick={() => setCount((c) => Math.min(4, c + 1))}
                    icon={<Plus width={12} height={12} />}
                  >
                    Advance queue
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setCount(1)}>
                    Reset
                  </Button>
                </div>
              </div>
            </CardBody>
          </Card>

          <Card className="span3">
            <CardHead title="Release notes" right={<Badge tone="accent">2 new</Badge>} />
            <CardBody>
              <Accordion
                items={[
                  {
                    title: 'Spotlight follows the pointer',
                    body: 'Radial highlights are drawn from the cursor position with CSS custom properties. No JavaScript animation loop, no repaint storm — only two variables per move.',
                  },
                  {
                    title: 'Indicators stretch while they travel',
                    body: 'Segmented pills and tab bars measure their target, then move on a 300ms spring. Width and position ease apart so the eye reads direction.',
                  },
                  {
                    title: 'Press feedback is short on purpose',
                    body: 'The active state runs at 55ms. Slow presses feel heavy; anything under 80ms reads as instant, which is what a dense tool needs.',
                  },
                ]}
              />
            </CardBody>
          </Card>
        </Section>

        <Section
          index="04"
          title="Data"
          note="Sticky headers, tabular numerals, and hover rows that lift the text instead of the border."
        >
          <Card className="span3" lift={false}>
            <CardHead
              title="Pipelines"
              right={
                <div className="row">
                  <Badge>{rows.length} active</Badge>
                  <Menu
                    align="right"
                    trigger={
                      <IconButton label="Pipeline actions" size="sm">
                        <More width={13} height={13} />
                      </IconButton>
                    }
                    items={[
                      { heading: 'Pipeline' },
                      { label: 'Duplicate', key: '⌘D', icon: <Copy width={12} height={12} /> },
                      { label: 'Rename', icon: <Sliders width={12} height={12} /> },
                      'sep',
                      { label: 'Delete', key: '⌫', danger: true, icon: <Trash width={12} height={12} /> },
                    ]}
                  />
                </div>
              }
            />
            <CardBody style={{ padding: 0 }}>
              <table className="k-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Owner</th>
                    <th>State</th>
                    <th>Updated</th>
                    <th style={{ textAlign: 'right' }}>Load</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.name}>
                      <td>{r.name}</td>
                      <td>
                        <Avatar initials={r.owner} size="sm" />
                      </td>
                      <td>
                        <Badge tone={r.state[1]} dot>
                          {r.state[0]}
                        </Badge>
                      </td>
                      <td>{r.updated} ago</td>
                      <td className="k-num">{r.load}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardBody>
          </Card>

          <Card className="span2">
            <CardHead title="Activity" />
            <CardBody className="stack stack--tight">
              {[
                ['AM', 'Promoted build 48', '2m'],
                ['KL', 'Left a note on Orbit sync', '14m'],
                ['JD', 'Changed pricing rules', '1h'],
              ].map(([who, what, when]) => (
                <div className="activity" key={what}>
                  <Avatar initials={who} size="sm" />
                  <span className="activity__text">{what}</span>
                  <span className="activity__when mono">{when}</span>
                </div>
              ))}
            </CardBody>
          </Card>
        </Section>

        <Section
          index="05"
          title="Depth"
          note="Three surface levels, one hairline. Elevation only appears when something needs attention."
        >
          {[
            ['Surface', 'Base panels sit flat with a single 1px hairline.', 'default'],
            ['Raised', 'Hover adds 2px of lift and a long soft shadow.', 'lift'],
            ['Signal', 'Accent panels borrow the spotlight for emphasis.', 'signal'],
          ].map(([title, text, kind]) => (
            <Card key={title} className="span2 depthcard" lift={kind !== 'signal'}>
              <CardBody>
                <div className="depthcard__top">
                  <Badge tone={kind === 'signal' ? 'accent' : undefined}>{title}</Badge>
                  <IconButton label="Open" size="sm">
                    <Arrow width={12} height={12} />
                  </IconButton>
                </div>
                <p className="depthcard__text">{text}</p>
                <div className="depthcard__bars" aria-hidden="true">
                  <span style={{ height: 6, opacity: 1 }} />
                  <span style={{ height: kind === 'lift' ? 14 : 10 }} />
                  <span style={{ height: kind === 'signal' ? 22 : 16 }} />
                </div>
              </CardBody>
            </Card>
          ))}
        </Section>

        <Section
          id="palette"
          index="06"
          title="Palette"
          note="Twenty-four palettes and eight font faces, one token set. Pick in the dock, or pass ids to ThemeProvider."
        >
          <Card className="span3">
            <CardHead
              title="Swatches"
              right={<Badge tone="accent">{PALETTES.length} palettes</Badge>}
            />
            <CardBody>
              <PaletteWall />
            </CardBody>
          </Card>

          <Card className="span3">
            <CardHead
              title="Global config"
              right={<Badge tone="lime">{palette.mode}</Badge>}
            />
            <CardBody className="stack">
              <pre className="snippet">{`<ThemeProvider defaultPalette="indigo">
  <App />
  <ThemeSwitcher />
</ThemeProvider>

// or, without React
applyPalette('midnight')

// or, one custom palette
applyPalette({
  id: 'brand', name: 'Brand', mode: 'light',
  paper: '#f4f2ff', surface: '#ffffff',
  ink: '#171425', accent: '#5b21b6', lime: '#d7f56a',
})`}</pre>
              <div className="row">
                <code className="hero__code">data-k-palette="{palette.id}"</code>
                <Badge>{PALETTES.length} built in</Badge>
              </div>
            </CardBody>
          </Card>

          <Card className="span2 typepanel">
            <CardHead
              title="Type"
              right={<Badge tone="accent">{scale.name}</Badge>}
            />
            <CardBody>
              <TypePanel />
            </CardBody>
          </Card>

          <Card>
            <CardHead title="Type config" />
            <CardBody className="stack">
              <pre className="snippet">{`<ThemeProvider
  defaultPalette="indigo"
  defaultFont="office"
  defaultScale="compact"
>

applyTypography({
  font: 'grotesk',  // ${FONTS.length} faces
  scale: 'large',   // ${SCALES.length} sizes
  mono: 'mono',
})`}</pre>
              <div className="row">
                <code className="hero__code">data-k-font="{font.id}"</code>
                <Badge>{FONTS.length} faces</Badge>
              </div>
            </CardBody>
          </Card>
        </Section>

        <Section
          id="chat"
          index="07"
          title="Chat"
          note="Thread, composer, tool calls and a reasoning trace. Messages stream in; tokens count down."
        >
          <Card className="span3 chatcard">
            <CardHead title="Thread" right={<Badge tone="accent">streaming</Badge>} />
            <CardBody style={{ padding: 0 }}>
              <ChatDemo />
            </CardBody>
          </Card>

          <Card className="span3">
            <CardHead title="Parts" right={<Badge>9 exports</Badge>} />
            <CardBody className="stack">
              <ToolCall
                name="search_docs"
                status="running"
                duration="1.2s"
                args={'{ "q": "toolbar groups", "limit": 3 }'}
                defaultOpen
              />
              <ToolCall
                name="apply_patch"
                status="done"
                duration="312ms"
                args={'src/lib/draw.jsx  +18  −6'}
              />
              <div className="row">
                <Badge tone="accent">streaming</Badge>
                <Badge>1 citation</Badge>
                <TypingDots />
              </div>
              <Reasoning
                steps={[
                  { text: 'Read the toolbar spec', ms: 38, done: true },
                  { text: 'Compare the 24 px and 28 px rails', ms: 112, done: true },
                  { text: 'Draft the reorder', ms: 64, active: true },
                ]}
              />
              <TokenMeter used={41800} total={128000} />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="canvas"
          index="08"
          title="Canvas"
          note="A real 3D viewport on a plain 2D canvas. Drag to orbit, wheel to zoom, no WebGL and no dependency."
        >
          <Card className="span4">
            <CardHead title="Viewport" right={<Badge tone="lime" dot>orbit</Badge>} />
            <CardBody className="stack">
              <div className="scenewrap">
                <Scene3D
                  kind={kind}
                  height={266}
                  zoom={zoom / 100}
                  onZoom={(z) => setZoom(Math.round(z * 100))}
                  label={kind === 'cube' ? 'Cube / 12 edges' : 'Icosahedron / 30 edges'}
                  meta="drag to orbit · wheel to zoom"
                />
                <ViewportControls
                  zoom={zoom}
                  onZoomIn={() => setZoom((z) => Math.min(240, z + 10))}
                  onZoomOut={() => setZoom((z) => Math.max(55, z - 10))}
                  onFit={() => setZoom(100)}
                  grid
                  onGrid={() => {}}
                />
              </div>
              <div className="row row--between">
                <Segmented
                  options={[
                    { label: 'Ico', value: 'ico' },
                    { label: 'Cube', value: 'cube' },
                  ]}
                  value={kind}
                  onChange={setKind}
                />
                <span className="mono muted">{zoom}% zoom · drag to orbit</span>
              </div>
            </CardBody>
          </Card>

          <Card className="span2">
            <CardHead title="Scene" right={<Badge>3 layers</Badge>} />
            <CardBody className="stack">
              <LayerStack
                value={layer}
                onChange={setLayer}
                layers={[
                  { id: 'body', name: 'Body', color: 'var(--k-accent)' },
                  { id: 'edges', name: 'Edges', color: 'var(--k-lime)' },
                  { id: 'grid', name: 'Floor grid', color: 'var(--k-line-strong)', locked: true },
                ]}
              />
              <div className="row">
                <Badge dot tone="accent">
                  {kind === 'ico' ? '20 faces' : '8 corners'}
                </Badge>
                <Badge>12 fps cap off</Badge>
              </div>
              <KeyValue
                rows={[
                  { k: 'Yaw', v: 'orbiting', mono: true },
                  { k: 'Projection', v: 'perspective' },
                ]}
              />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="tools"
          index="09"
          title="Tools"
          note="An Inkscape-style rail: ten tools, a contextual options bar, a colour strip and a ruler."
        >
          <Card className="span4">
            <CardHead
              title="Rail"
              right={<Badge tone="accent">{DRAW_TOOLS.filter((t) => t !== 'sep').length} tools</Badge>}
            />
            <CardBody className="stack">
              <div className="drawwrap">
                <DrawToolbar value={tool} onChange={setTool} />
                <div className="drawwrap__main stack stack--tight">
                  <ToolOptionsBar tool={tool} fill={fill} stroke={stroke} />
                  <Ruler length={560} />
                  <PaletteStrip
                    fill={fill}
                    stroke={stroke}
                    onFill={setFill}
                    onStroke={setStroke}
                  />
                  <div className="artboard artboard--rail">
                    <div
                      className="artboard__shape"
                      style={{ background: fill, borderColor: stroke, borderRadius: 8 }}
                    />
                  </div>
                  <span className="muted">Click a swatch for fill. Shift-click for stroke.</span>
                </div>
              </div>
            </CardBody>
          </Card>

          <Card className="span2">
            <CardHead title="State" right={<Badge>{tool}</Badge>} />
            <CardBody className="stack">
              <KeyValue
                rows={[
                  { k: 'Fill', v: fill, mono: true },
                  { k: 'Stroke', v: stroke, mono: true },
                  { k: 'Width', v: '2 px', mono: true },
                  { k: 'Snap', v: 'grid + nodes' },
                ]}
              />
              <pre className="snippet">{`<DrawToolbar value={tool} />
<ToolOptionsBar tool={tool} />
<PaletteStrip fill={fill} />`}</pre>
            </CardBody>
          </Card>
        </Section>

        <Section
          id="widgets"
          index="10"
          title="Widgets"
          note="Readouts, meters, heat cells and one-tap actions. Every block is a component, not a page."
        >
          <Card className="span3">
            <CardHead title="Readouts" right={<Badge tone="accent">live</Badge>} />
            <CardBody className="stack">
              <div className="tilegrid">
                <StatTile label="Throughput" value="4,218" unit="req/s" delta="12.4%" data={[8, 12, 10, 16, 14, 21, 19, 26]} />
                <StatTile label="p95 latency" value="184" unit="ms" delta="-6.1%" data={[22, 18, 21, 15, 17, 12, 13, 9]} />
                <StatTile label="Error rate" value="0.02" unit="%" delta="0.0%" tone="flat" data={[3, 4, 3, 4, 4, 3, 4, 3]} />
              </div>
              <div className="row row--between" style={{ alignItems: 'flex-end', gap: 14 }}>
                <Gauge value={72} label="Cache hit" />
                <div className="stack stack--tight" style={{ flex: 1, minWidth: 150 }}>
                  <Meter value={64} label="Output" />
                  <Meter value={86} label="Headroom" />
                  <TokenMeter used={41800} total={128000} />
                </div>
              </div>
            </CardBody>
          </Card>

          <Card className="span3">
            <CardHead title="Pulse" right={<Badge>18 weeks</Badge>} />
            <CardBody className="stack">
              <Heatcells weeks={18} seed={7} />
              <KeyValue
                rows={[
                  { k: 'Build', v: 'kinetic-0.1.4', mono: true },
                  { k: 'Region', v: 'fra1 · edge' },
                  { k: 'Seen', v: '2 min ago' },
                ]}
              />
              <CopyField value="npm i kinetic-ui@0.1.4" />
            </CardBody>
          </Card>

          <Card className="span3">
            <CardHead title="Actions" />
            <CardBody className="stack stack--tight">
              <ActionTile
                icon={<Sparkle width={13} height={13} />}
                label="Generate variant"
                hint="Same tokens, new layout"
                kbd="⌘G"
              />
              <ActionTile
                icon={<Layers width={13} height={13} />}
                label="Flatten layers"
                hint="Merge the 3 scene layers"
                tone="lime"
              />
              <ActionTile
                icon={<Trash width={13} height={13} />}
                label="Drop cache"
                hint="Frees 214 MB"
                tone="danger"
              />
              <CopyField value="https://kinetic.dev/palette/indigo" />
            </CardBody>
          </Card>

          <Card className="span3">
            <CardHead title="Meta" right={<Badge>3 rows</Badge>} />
            <CardBody className="stack">
              <Heatcells label="Requests" weeks={12} days={5} seed={11} />
              <KeyValue
                rows={[
                  { k: 'Palette', v: palette.id, mono: true },
                  { k: 'Font', v: font.name },
                  { k: 'Scale', v: scale.name },
                  { k: 'Palettes', v: `${PALETTES.length} built in`, mono: true },
                ]}
              />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="curious"
          index="11"
          title="Curious"
          note="A knob, a counter, a patch bay, a spectrum and a compass. Strange parts, same tokens."
        >
          <Card className="span3">
            <CardHead title="Analog" right={<Badge tone="accent">drag or wheel</Badge>} />
            <CardBody>
              <div className="row" style={{ gap: 18, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                <Knob value={drive} onChange={setDrive} label="Drive" size={86} />
                <Knob value={tone} onChange={setTone} label="Tone" min={-12} max={12} unit="dB" size={86} />
                <div className="stack stack--tight" style={{ flex: 1, minWidth: 132 }}>
                  <Odometer value={drive * 128} label="Distance" unit="m" />
                  <Meter value={drive} label="Send" segments={18} />
                </div>
              </div>
            </CardBody>
          </Card>

          <Card className="span2">
            <CardHead title="Heading" right={<Badge>360°</Badge>} />
            <CardBody className="row" style={{ justifyContent: 'center' }}>
              <Compass heading={heading} onChange={setHeading} size={134} />
            </CardBody>
          </Card>

          <Card className="span2">
            <CardHead title="Spectrum" />
            <CardBody>
              <Spectrum />
            </CardBody>
          </Card>

          <Card className="span2">
            <CardHead title="Patch bay" right={<Badge>click to patch</Badge>} />
            <CardBody>
              <PatchBay />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="audio"
          index="12"
          title="Sound"
          note="A transport, a seekable waveform and a playlist. Click the wave to jump; the equaliser marks the playing track."
        >
          <Card className="span3">
            <CardHead
              title="Now playing"
              right={
                <Badge dot tone={playing ? 'lime' : undefined}>
                  {playing ? 'playing' : 'paused'}
                </Badge>
              }
            />
            <CardBody className="stack">
              <div className="audiohead">
                <span className="audiohead__art">
                  <Note width={16} height={16} />
                </span>
                <div className="audiohead__meta">
                  <span className="audiohead__title">{TRACKS[track].title}</span>
                  <span className="audiohead__sub">{TRACKS[track].artist} · single</span>
                </div>
                <span className="audiohead__time mono">
                  {Math.floor(elapsed / 60)}:{String(Math.floor(elapsed % 60)).padStart(2, '0')} / 3:34
                </span>
              </div>
              <Waveform
                progress={elapsed / 214}
                duration={214}
                onSeek={(r) => setElapsed(r * 214)}
              />
              <Transport
                playing={playing}
                onToggle={() => setPlaying((p) => !p)}
                onPrev={() => {
                  setTrack((i) => (i - 1 + TRACKS.length) % TRACKS.length)
                  setElapsed(0)
                }}
                onNext={() => {
                  setTrack((i) => (i + 1) % TRACKS.length)
                  setElapsed(0)
                }}
                elapsed={elapsed}
                duration={214}
                volume={volume}
                onVolume={setVolume}
                shuffle={shuffle}
                onShuffle={() => setShuffle((s) => !s)}
                repeat={repeat}
                onRepeat={() => setRepeat((r) => !r)}
              />
            </CardBody>
          </Card>

          <Card className="span3">
            <CardHead title="Playlist" right={<Badge>{TRACKS.length} tracks</Badge>} />
            <CardBody style={{ padding: 0 }}>
              <Playlist
                items={TRACKS}
                active={track}
                onPick={(i) => {
                  setTrack(i)
                  setElapsed(0)
                  setPlaying(true)
                }}
              />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="video"
          index="13"
          title="Video"
          note="A player frame with scanlines, chapter marks, a seek bar and controls that hide while it plays."
        >
          <Card className="span4">
            <CardHead title="Player" right={<Badge tone="accent">1080p · prores</Badge>} />
            <CardBody>
              <VideoPlayer />
            </CardBody>
          </Card>

          <Card className="span2">
            <CardHead title="Cut list" right={<Badge>4 chapters</Badge>} />
            <CardBody className="stack stack--tight">
              {[
                ['00:12', 'Cold open', '0:12'],
                ['00:48', 'Alley walk', '0:36'],
                ['01:36', 'Chase', '0:48'],
                ['02:20', 'Tag', '0:26'],
              ].map(([time, name, len]) => (
                <button key={time} className="cutrow" type="button">
                  <span className="cutrow__time mono">{time}</span>
                  <span className="cutrow__name">{name}</span>
                  <span className="cutrow__len mono">{len}</span>
                </button>
              ))}
              <KeyValue
                rows={[
                  { k: 'Codec', v: 'ProRes 422', mono: true },
                  { k: 'Size', v: '1.8 GB', mono: true },
                ]}
              />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="arcade"
          index="14"
          title="Arcade"
          note="A chrome jukebox with credits and a record, plus a high-score table on a CRT screen."
        >
          <Card className="span4">
            <CardHead title="Jukebox" right={<Badge tone="lime">45 rpm</Badge>} />
            <CardBody>
              <Jukebox />
            </CardBody>
          </Card>

          <Card className="span2">
            <CardHead title="Scores" right={<Badge>wave 24</Badge>} />
            <CardBody>
              <HighScores
                onCoin={() =>
                  toast.push({ title: 'Coin in', message: 'One credit added.', tone: 'done' })
                }
              />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="routes"
          index="15"
          title="Routes"
          note="A free-form flow canvas. Drag a preset out of the palette to add a block, drag an output port onto an input port to route it, then click a route to cut it. Save keeps the flow in the browser; Export downloads it as JSON."
        >
          <Card className="span6">
            <CardHead
              title="Route bay"
              right={<Badge dot tone="lime">live flow</Badge>}
            />
            <CardBody>
              <RouteBay />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="studio"
          index="16"
          title="Studio"
          note="A full studio row: mixer bank, stereo meters, a compact Winamp-style equaliser, a step sequencer, an arrangement timeline, automation, sends, piano keys and a metronome. Drag, click and play."
        >
          <Card className="span4">
            <CardHead title="Mixer bank" right={<Badge tone="accent">6 ch + master</Badge>} />
            <CardBody>
              <MixerBank />
            </CardBody>
          </Card>

          <Card className="span2">
            <CardHead
              title="Monitor"
              right={<Switch checked={monitor} onChange={setMonitor} label="Live" />}
            />
            <CardBody className="stack">
              <LevelMeter live={monitor} label="Master out" />
              <KeyValue
                rows={[
                  { k: 'Tempo', v: '124 bpm', mono: true },
                  { k: 'Buffer', v: '128 samples', mono: true },
                  { k: 'Clock', v: monitor ? 'internal · locked' : 'internal · hold' },
                ]}
              />
              <span className="muted">Peak marks drift down after each hit.</span>
            </CardBody>
          </Card>

          <Card className="span2">
            <CardHead title="Graphic EQ" right={<Badge>10 band</Badge>} />
            <CardBody>
              <GraphicEq />
            </CardBody>
          </Card>

          <Card className="span4">
            <CardHead title="Sequencer" right={<Badge tone="accent">16 steps</Badge>} />
            <CardBody>
              <StepSequencer />
            </CardBody>
          </Card>

          <Card className="span4">
            <CardHead title="Arrangement" right={<Badge>32 bars</Badge>} />
            <CardBody>
              <Arrangement />
            </CardBody>
          </Card>

          <Card className="span2">
            <CardHead title="Metronome" right={<Badge>4/4</Badge>} />
            <CardBody>
              <Metronome />
            </CardBody>
          </Card>

          <Card className="span4">
            <CardHead title="Automation" right={<Badge>touch</Badge>} />
            <CardBody>
              <AutomationLane />
            </CardBody>
          </Card>

          <Card className="span2">
            <CardHead title="Sends" right={<Badge tone="lime">bus A</Badge>} />
            <CardBody>
              <SendRack />
            </CardBody>
          </Card>

          <Card className="span6">
            <CardHead title="Keyboard" right={<Badge>2 octaves</Badge>} />
            <CardBody>
              <PianoKeys />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="time"
          index="17"
          title="Time"
          note="Calendar, date picker with a portal popup, a range picker with presets, a week schedule lane, relative time and a countdown."
        >
          <Card className="span2">
            <CardHead title="Calendar" right={<Badge tone="accent">dec 2026</Badge>} />
            <CardBody>
              <Calendar
                value={calDay}
                onChange={setCalDay}
                markers={['2026-12-09', '2026-12-16', '2026-12-24']}
              />
            </CardBody>
          </Card>

          <Card className="span2">
            <CardHead title="Picker" right={<RelativeTime />} />
            <CardBody className="stack">
              <DatePicker value={due} onChange={setDue} label="Due date" />
              <DatePicker value={review} onChange={setReview} label="Next review" />
              <Countdown seconds={542} label="Session" />
            </CardBody>
          </Card>

          <Card className="span2">
            <CardHead title="Range" right={<Badge>click two days</Badge>} />
            <CardBody>
              <DateRange from="2026-12-01" to="2026-12-27" onChange={() => {}} />
            </CardBody>
          </Card>

          <Card className="span6">
            <CardHead title="Week schedule" right={<Badge tone="lime">aug 2026</Badge>} />
            <CardBody>
              <ScheduleRow />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="grid"
          index="18"
          title="Grid"
          note="A dense data grid: click a header to sort, drag a column edge to resize, pick rows with the checkbox and page through the rest."
        >
          <Card className="span6">
            <CardHead title="Pipelines" right={<Badge tone="accent">14 rows</Badge>} />
            <CardBody>
              <DataGrid />
            </CardBody>
          </Card>

          <Card className="span3">
            <CardHead title="Tree" right={<Badge>3 folders</Badge>} />
            <CardBody>
              <TreeView />
            </CardBody>
          </Card>

          <Card className="span3">
            <CardHead title="Filters" right={<Badge>page size 6</Badge>} />
            <CardBody className="stack">
              <FilterChips />
              <Pagination page={2} pages={5} />
              <span className="muted">
                Chips toggle on and off. The pager keeps the current page filled.
              </span>
            </CardBody>
          </Card>
        </Section>

        <Section
          id="states"
          index="19"
          title="States"
          note="What the page shows when the data is late, empty or wrong: skeleton shapes, an empty state, banners, a confirm dialog, a drawer and a popover."
        >
          <Card className="span2">
            <CardHead title="Skeleton" right={<Badge>loading</Badge>} />
            <CardBody className="stack stack--tight">
              <SkeletonCard lines={3} />
              <div className="row">
                <Skeleton shape="circle" w={18} h={18} />
                <Skeleton w="42%" h={8} />
              </div>
            </CardBody>
          </Card>

          <Card className="span2">
            <CardHead title="Empty" />
            <CardBody>
              <EmptyState
                title="No runs in this window"
                text="Widen the range or start a new run to fill this table."
                action={
                  <Button size="sm" variant="solid" icon={<Plus width={11} height={11} />}>
                    New run
                  </Button>
                }
              />
            </CardBody>
          </Card>

          <Card className="span2">
            <CardHead title="Banners" right={<Badge>3 tones</Badge>} />
            <CardBody className="stack stack--tight">
              <Banner tone="info" title="Preview ready" text="The build is live on edge fra1." />
              <Banner tone="warn" title="Bundle over budget" text="index.css is 137 kB of 120 kB." />
              <Banner
                tone="danger"
                title="Deploy failed"
                text="Worker 2 exited with code 1."
                action={<Button size="sm" variant="danger">Retry</Button>}
                onClose={() => {}}
              />
            </CardBody>
          </Card>

          <Card className="span2">
            <CardHead title="Confirm" right={<Badge>dialog</Badge>} />
            <CardBody className="stack stack--tight">
              <span className="muted">Danger actions ask first. Escape or the backdrop cancels.</span>
              <Button variant="danger" size="sm" icon={<Trash width={12} height={12} />} onClick={() => setConfirm(true)}>
                Delete pipeline
              </Button>
            </CardBody>
          </Card>

          <Card className="span2">
            <CardHead title="Drawer" right={<Badge>side panel</Badge>} />
            <CardBody className="stack stack--tight">
              <span className="muted">A panel that slides in from the edge and keeps the page behind it.</span>
              <Button size="sm" iconRight={<Arrow width={12} height={12} />} onClick={() => setDrawer(true)}>
                Open details
              </Button>
            </CardBody>
          </Card>

          <Card className="span2">
            <CardHead title="Popover" right={<Badge>anchored</Badge>} />
            <CardBody className="stack stack--tight">
              <span className="muted">Small floating panel next to the control that opened it.</span>
              <Popover
                trigger={
                  <Button size="sm" icon={<Sliders width={12} height={12} />}>
                    Quick settings
                  </Button>
                }
              >
                <div className="stack stack--tight">
                  <span className="k-label">Budget</span>
                  <span className="muted">Warn at 120 kB, fail at 160 kB.</span>
                  <div className="row">
                    <Badge tone="accent">137 kB</Badge>
                    <Badge tone="danger">over</Badge>
                  </div>
                </div>
              </Popover>
            </CardBody>
          </Card>
        </Section>

        <Section
          id="nav"
          index="20"
          title="Nav"
          note="A command palette on ⌘K with arrow keys and Enter, a breadcrumb trail, a step bar and a grouped side tree."
        >
          <Card className="span4">
            <CardHead title="Command palette" right={<Badge tone="accent">⌘K</Badge>} />
            <CardBody className="stack">
              <div className="row">
                <Button variant="solid" size="sm" icon={<Search width={12} height={12} />} onClick={() => setCmd(true)}>
                  Open palette
                </Button>
                <span className="row__keys">
                  <Kbd>⌘</Kbd>
                  <Kbd>K</Kbd>
                </span>
              </div>
              <span className="muted">
                Type to filter, use ↑ ↓ to move and Enter to run. Escape closes it.
              </span>
              <Breadcrumb
                items={[
                  { label: 'Kinetic', icon: <Layers width={10} height={10} /> },
                  { label: 'Library' },
                  { label: 'Nav' },
                  { label: 'Command palette' },
                ]}
              />
            </CardBody>
          </Card>

          <Card className="span2">
            <CardHead title="Side tree" right={<Badge>{nav}</Badge>} />
            <CardBody>
              <NavTree value={nav} onChange={setNav} />
            </CardBody>
          </Card>

          <Card className="span6">
            <CardHead title="Steps" right={<Badge tone="lime">step {step + 1} of 4</Badge>} />
            <CardBody className="stack">
              <Stepper
                active={step}
                onStep={setStep}
                steps={[
                  { label: 'Palette', hint: '5 core colours' },
                  { label: 'Type', hint: 'font + scale' },
                  { label: 'Motion', hint: 'spring weights' },
                  { label: 'Export', hint: 'css tokens' },
                ]}
              />
              <div className="row">
                <Button size="sm" disabled={step === 0} onClick={() => setStep((s) => Math.max(0, s - 1))}>
                  Back
                </Button>
                <Button size="sm" variant="solid" disabled={step === 3} onClick={() => setStep((s) => Math.min(3, s + 1))}>
                  Next step
                </Button>
                <span className="muted">Click a step dot to jump.</span>
              </div>
            </CardBody>
          </Card>
        </Section>

        <Section
          id="forms"
          index="21"
          title="Forms+"
          note="The harder fields: a dropzone that fills as files land, a tag input with suggestions, a one-time code, a password meter and a star rating."
        >
          <Card className="span3">
            <CardHead title="Upload" right={<Badge tone="accent">png · pdf</Badge>} />
            <CardBody>
              <Dropzone />
            </CardBody>
          </Card>

          <Card className="span3">
            <CardHead title="Tags" right={<Badge>enter or comma</Badge>} />
            <CardBody className="stack">
              <TagInput />
              <Rating value={4} />
            </CardBody>
          </Card>

          <Card className="span2">
            <CardHead title="One-time code" right={<Badge>6 digits</Badge>} />
            <CardBody>
              <OtpField />
            </CardBody>
          </Card>

          <Card className="span4">
            <CardHead title="Password" right={<Badge>live meter</Badge>} />
            <CardBody>
              <PasswordMeter />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="dev"
          index="22"
          title="Dev"
          note="Readouts for builder tools: a log viewer with levels and grep, a code diff, a JSON tree, a signature pad, a before/after slider and a QR block."
        >
          <Card className="span4">
            <CardHead title="Log" right={<Badge tone="lime">tail</Badge>} />
            <CardBody>
              <LogViewer />
            </CardBody>
          </Card>

          <Card className="span2">
            <CardHead title="QR" />
            <CardBody>
              <QrBlock />
            </CardBody>
          </Card>

          <Card className="span4">
            <CardHead title="Diff" right={<Badge>unified</Badge>} />
            <CardBody>
              <DiffBlock />
            </CardBody>
          </Card>

          <Card className="span2">
            <CardHead title="Signature" right={<Badge>drag to sign</Badge>} />
            <CardBody>
              <SignaturePad />
            </CardBody>
          </Card>

          <Card className="span3">
            <CardHead title="JSON" right={<Badge>click a twist</Badge>} />
            <CardBody>
              <JsonTree />
            </CardBody>
          </Card>

          <Card className="span3">
            <CardHead title="Compare" right={<Badge>drag the split</Badge>} />
            <CardBody>
              <CompareSlider />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="charts"
          index="23"
          title="Charts"
          note="Line, bars, donut, pie, scatter and candles. Hover a plot for a crosshair and a tooltip. Hover a legend key to dim the other series."
        >
          <Card className="span4">
            <CardHead title="Line" right={<Badge tone="accent">12 months</Badge>} />
            <CardBody>
              <LineChart series={LINE_SERIES} labels={LINE_LABELS} height={128} />
            </CardBody>
          </Card>

          <Card className="span2">
            <CardHead title="Donut" right={<Badge>hover a slice</Badge>} />
            <CardBody>
              <DonutChart data={DONUT_DATA} size={112} />
            </CardBody>
          </Card>

          <Card className="span4">
            <CardHead title="Bars" right={<Badge tone="lime">grouped</Badge>} />
            <CardBody>
              <BarChart series={BAR_SERIES} labels={BAR_LABELS} height={128} />
            </CardBody>
          </Card>

          <Card className="span2">
            <CardHead title="Pie" right={<Badge>flat</Badge>} />
            <CardBody>
              <DonutChart
                data={PIE_DATA}
                hole={0}
                size={112}
                label="Visits"
                format={(v) => `${v}k`}
              />
            </CardBody>
          </Card>

          <Card className="span3">
            <CardHead title="Scatter" right={<Badge>fit line</Badge>} />
            <CardBody>
              <ScatterPlot points={SCATTER_DATA} xLabel="minutes" yLabel="score" height={128} />
            </CardBody>
          </Card>

          <Card className="span3">
            <CardHead title="Candles" right={<Badge tone="lime">open · close</Badge>} />
            <CardBody>
              <Candles data={CANDLE_DATA} height={128} />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="boards"
          index="24"
          title="Boards"
          note="Kanban columns you can drag a card across, live cursors, comment pins, a sticker wall and an orbit of tags. Point at the board, drag a card, then double-click a sticker."
        >
          <Card className="span6">
            <CardHead
              title="Kanban"
              right={<Badge tone="accent">drag a card</Badge>}
            />
            <CardBody>
              <Kanban />
            </CardBody>
          </Card>

          <Card className="span4">
            <CardHead
              title="Presence"
              right={
                <Badge tone="lime" dot>
                  3 online
                </Badge>
              }
            />
            <CardBody>
              <Presence />
            </CardBody>
          </Card>

          <Card className="span2">
            <CardHead title="Comments" right={<Badge>2 pins</Badge>} />
            <CardBody>
              <CommentPins />
            </CardBody>
          </Card>

          <Card className="span3">
            <CardHead title="Stickers" right={<Badge>drag · turn</Badge>} />
            <CardBody>
              <StickerWall />
            </CardBody>
          </Card>

          <Card className="span3">
            <CardHead title="Orbit" right={<Badge tone="accent">hover to hold</Badge>} />
            <CardBody>
              <OrbitCloud />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="numbers"
          index="25"
          note="One value, twenty motions: count up, flip, reels, scramble, blur, push, pop, stagger, dot matrix, seven segments, price drop, delta, bar labels, big count, stepper, like, badge, dice, abacus and tally. Press Roll all, or click any tile."
          title="Numbers"
        >
          <Card className="span6">
            <CardHead
              title="Number wall"
              right={<Badge tone="accent">20 displays</Badge>}
            />
            <CardBody>
              <NumberWall />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="workspace"
          index="27"
          title="Workspace"
          note="Saved views, a bulk action bar and a Gantt timeline. Views stay in this browser; the bars respond to the keyboard."
        >
          <div className="span6" id="ws-views">
            <Card>
              <CardHead title="Saved views" right={<Badge tone="accent">{ws.view}</Badge>} />
              <CardBody className="stack">
                <WorkspaceBar onChange={setWs} />
                <span className="muted">
                  Filter text: <code className="hero__code">{ws.query || '—'}</code>. Save the
                  filter as a new view; views stay after a reload.
                </span>
              </CardBody>
            </Card>
          </div>

          <div className="span6" id="ws-gantt">
            <Card>
              <CardHead title="Timeline" right={<Badge>21 days</Badge>} />
              <CardBody>
                <Timeline />
              </CardBody>
            </Card>
          </div>

          <Card className="span6">
            <CardHead
              title="Bulk bar"
              right={<Badge tone="lime">{bulkRows.filter(Boolean).length} picked</Badge>}
            />
            <CardBody className="stack">
              <div className="row" style={{ flexWrap: 'wrap', gap: 12 }}>
                {['Orbit sync', 'Draft review', 'Pricing test', 'Onboarding v3'].map((name, i) => (
                  <Checkbox
                    key={name}
                    label={name}
                    checked={bulkRows[i]}
                    onChange={() =>
                      setBulkRows((b) => b.map((v, n) => (n === i ? !v : v)))
                    }
                  />
                ))}
              </div>
              <BulkBar
                count={bulkRows.filter(Boolean).length}
                total={14}
                onAction={(id) => {
                  if (id === 'delete') setBulkRows([false, false, false, false])
                  toast.push({
                    title: `${id} ran`,
                    message: `${bulkRows.filter(Boolean).length} rows changed.`,
                    tone: 'done',
                  })
                }}
                onClear={() => setBulkRows([false, false, false, false])}
              />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="gridpro"
          index="28"
          title="Grid+"
          note="The same grid with inline cell editing, row reordering and a pinned column."
        >
          <div className="span6" id="tour-grid">
            <Card>
              <CardHead
                title="Editable grid"
                right={<Badge tone="accent">edit · drag · pin</Badge>}
              />
              <CardBody style={{ padding: 0 }}>
                <DataGrid editable reorder pinnable pageSize={5} />
              </CardBody>
            </Card>
          </div>

          <Card className="span3">
            <CardHead title="How it works" />
            <CardBody className="stack stack--tight">
              <span className="muted">
                Double-click a cell, or focus it and press Enter, to edit it. Enter saves,
                Escape cancels.
              </span>
              <span className="muted">
                Drag a row handle to reorder rows, or focus the handle and use ↑ ↓.
              </span>
              <span className="muted">
                Press the small square in a column header to pin that column. Pinned columns
                stay on screen while the grid scrolls sideways.
              </span>
            </CardBody>
          </Card>

          <Card className="span3">
            <CardHead title="Props" right={<Badge>3 flags</Badge>} />
            <CardBody>
              <pre className="snippet">{`<DataGrid
  editable
  reorder
  pinnable
  onEdit={(id, key, value) => save(id, key, value)}
  onChange={(rows) => saveOrder(rows)}
/>`}</pre>
            </CardBody>
          </Card>
        </Section>

        <Section
          id="shell"
          index="29"
          title="Shell"
          note="Density changes control and row height across the kit. The mobile shell is a small app frame for narrow screens."
        >
          <Card className="span3">
            <CardHead title="Density" right={<Badge>3 steps</Badge>} />
            <CardBody className="stack">
              <DensitySwitch />
              <span className="muted">
                Sets data-k-density on html. Control height, table rows and grid rows follow.
              </span>
              <div className="row">
                <Button size="sm" variant="solid">
                  Primary
                </Button>
                <Button size="sm">Secondary</Button>
                <Badge tone="lime">New</Badge>
              </div>
              <table className="k-table">
                <thead>
                  <tr>
                    <th>Run</th>
                    <th>State</th>
                    <th style={{ textAlign: 'right' }}>Load</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Orbit sync</td>
                    <td>Live</td>
                    <td className="k-num">18%</td>
                  </tr>
                  <tr>
                    <td>Pricing test</td>
                    <td>Queued</td>
                    <td className="k-num">7%</td>
                  </tr>
                  <tr>
                    <td>Draft review</td>
                    <td>Live</td>
                    <td className="k-num">42%</td>
                  </tr>
                </tbody>
              </table>
            </CardBody>
          </Card>

          <Card className="span3">
            <CardHead title="Mobile shell" right={<Badge tone="lime">{mob}</Badge>} />
            <CardBody>
              <div className="mshelldemo">
                <MobileShell
                  title="Orbit"
                  back={mob !== 'home'}
                  onBack={() => setMob('home')}
                  active={mob}
                  onChange={setMob}
                  right={
                    <Badge dot tone="lime">
                      live
                    </Badge>
                  }
                  tabs={[
                    { id: 'home', label: 'Home', icon: <Layers width={13} height={13} /> },
                    { id: 'search', label: 'Find', icon: <Search width={13} height={13} /> },
                    { id: 'alerts', label: 'Alerts', icon: <Bell width={13} height={13} /> },
                  ]}
                >
                  {mob === 'home' && (
                    <>
                      <StatTile
                        label="Throughput"
                        value="4,218"
                        unit="req/s"
                        delta="12.4%"
                        data={[8, 12, 10, 16, 14, 21, 19, 26]}
                      />
                      <Gauge value={72} label="Cache hit" />
                      <Button size="sm" variant="solid" onClick={() => playCue('open')}>
                        Run build
                      </Button>
                    </>
                  )}
                  {mob === 'search' && (
                    <>
                      <Input
                        placeholder="Search runs…"
                        icon={<Search width={12} height={12} />}
                        aria-label="Search runs"
                      />
                      <span className="muted">4 runs match “orbit”.</span>
                    </>
                  )}
                  {mob === 'alerts' && (
                    <>
                      <Banner tone="warn" title="Queue is long" text="12 runs wait on worker 2." />
                      <Banner tone="ok" title="Deploy is live" text="Edge fra1, build 48." />
                    </>
                  )}
                </MobileShell>
              </div>
            </CardBody>
          </Card>
        </Section>

        <Section
          id="themelink"
          index="30"
          title="Theme link"
          note="Share the current theme. The link carries the palette, font, scale, mono and density in the query string; ThemeProvider reads them first on load."
        >
          <Card className="span4">
            <CardHead title="Permalink and tokens" right={<Badge tone="accent">url + json</Badge>} />
            <CardBody className="stack">
              <ThemeLink />
              <span className="muted">
                Query keys: k-palette, k-font, k-scale, k-mono, k-density. Export tokens gives
                you every CSS variable in one JSON file.
              </span>
            </CardBody>
          </Card>

          <Card className="span2">
            <CardHead title="Read it in code" />
            <CardBody>
              <pre className="snippet">{`themeLink({
  palette: 'indigo',
  font: 'office',
  scale: 'compact',
  density: 'default',
})

themeTokens({ palette: 'indigo' }).vars['--k-accent']`}</pre>
            </CardBody>
          </Card>
        </Section>

        <Section
          id="tour"
          index="31"
          title="Tour"
          note="Coach marks that point at real parts of this page. The page scrolls, the target gets a ring, and the panel follows."
        >
          <Card className="span6">
            <CardHead title="Guided tour" right={<Badge tone="lime">4 steps</Badge>} />
            <CardBody className="row row--between">
              <div className="stack stack--tight">
                <span>Saved views, Timeline, Grid pro and Docs, in that order.</span>
                <span className="muted">
                  Use ← → to step, Escape to end. The tour jumps back up to the saved views
                  card first.
                </span>
              </div>
              <Button
                variant="solid"
                icon={<Sparkle width={12} height={12} />}
                onClick={() => setTour(true)}
              >
                Start tour
              </Button>
            </CardBody>
          </Card>
        </Section>

        <Section
          id="feel"
          index="32"
          title="Feel"
          note="A tiny cue layer: short WebAudio tones with a haptic pulse, no audio files and no dependency."
        >
          <Card className="span3">
            <CardHead title="Cues" right={<SoundSwitch />} />
            <CardBody className="stack">
              <div className="row" style={{ flexWrap: 'wrap', gap: 6 }}>
                {FEEL_CUES.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className="k-btn k-btn--sm"
                    title={c.note}
                    onClick={() => playCue(c.id)}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
              <span className="muted">
                Sound starts on the first cue inside a click. Haptics need a phone and a browser
                that allows vibration.
              </span>
            </CardBody>
          </Card>

          <Card className="span3">
            <CardHead title="Use it" />
            <CardBody className="stack">
              <pre className="snippet">{`import { playCue, haptic, setSound } from 'kinetic-ui'

playCue('done')           // tone + pulse
playCue('fail', { haptic: 18 })
haptic([8, 40, 8])
setSound(false)           // mute everything`}</pre>
              <span className="muted">Cue ids: tick, toggle, open, done, fail.</span>
            </CardBody>
          </Card>
        </Section>

        <Section
          id="brand"
          index="33"
          title="Brand"
          note="Generative surfaces from a seed. The same seed gives the same art; switch palette and every surface follows the tokens."
        >
          <Card className="span6">
            <CardHead title="Brand surfaces" right={<Badge tone="accent">3 kinds</Badge>} />
            <CardBody className="stack">
              <div className="row" style={{ gap: 10, alignItems: 'center' }}>
                <span className="k-label">Seed</span>
                <Input
                  value={brandSeed}
                  onChange={(e) => setBrandSeed(e.target.value)}
                  placeholder="kinetic"
                  aria-label="Brand seed"
                  style={{ maxWidth: 180 }}
                />
              </div>
              <div className="brandgrid">
                <BrandSurface seed={brandSeed || 'kinetic'} kind="mesh" />
                <BrandSurface seed={brandSeed || 'kinetic'} kind="grid" />
                <BrandSurface seed={brandSeed || 'kinetic'} kind="orbit" />
              </div>
              <span className="muted">
                Each surface is a plain inline SVG. Use it for empty states, covers or avatars.
              </span>
            </CardBody>
          </Card>
        </Section>

        <Section
          id="layout"
          index="35"
          title="Layout"
          note="A split pane with a draggable divider, a windowed list that keeps long data light, and a masonry grid that balances columns."
        >
          <Card className="span3">
            <CardHead title="Split pane" right={<Badge>drag divider</Badge>} />
            <CardBody>
              <div style={{ height: 180 }}>
                <SplitPane>
                  <div className="stack stack--tight" style={{ padding: 8 }}>
                    <span className="k-label">Files</span>
                    <span className="muted">draw.jsx</span>
                    <span className="muted">charts.jsx</span>
                    <span className="muted">layout.jsx</span>
                  </div>
                  <div className="stack stack--tight" style={{ padding: 8 }}>
                    <span className="k-label">Preview</span>
                    <span className="muted">Drag the divider to resize.</span>
                  </div>
                </SplitPane>
              </div>
            </CardBody>
          </Card>

          <Card className="span3">
            <CardHead title="Virtual list" right={<Badge tone="accent">1,000 rows</Badge>} />
            <CardBody>
              <VirtualList
                items={Array.from({ length: 1000 }, (_, i) => `Row ${i + 1} · orbit sync`)}
                itemHeight={28}
                height={180}
                renderItem={(it) => (
                  <div className="activity" style={{ height: 28 }}>
                    <span className="activity__text">{it}</span>
                  </div>
                )}
              />
            </CardBody>
          </Card>

          <Card className="span6">
            <CardHead title="Masonry" right={<Badge>8 items · 3 cols</Badge>} />
            <CardBody>
              <MasonryGrid />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="fields2"
          index="36"
          title="Fields+"
          note="A searchable dropdown, a colour picker, a two-thumb range slider and an input that mentions people."
        >
          <Card className="span2">
            <CardHead title="Combobox" right={<Badge>{combo}</Badge>} />
            <CardBody>
              <Combobox value={combo} onChange={setCombo} />
            </CardBody>
          </Card>

          <Card className="span2">
            <CardHead title="Color picker" right={<Badge>{swatch}</Badge>} />
            <CardBody>
              <ColorPicker value={swatch} onChange={setSwatch} />
            </CardBody>
          </Card>

          <Card className="span2">
            <CardHead title="Range slider" right={<Badge>{range[0]} – {range[1]}</Badge>} />
            <CardBody>
              <RangeSlider value={range} onChange={setRange} />
            </CardBody>
          </Card>

          <Card className="span6">
            <CardHead title="Mentions" right={<Badge>type @</Badge>} />
            <CardBody>
              <MentionInput />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="charts2"
          index="37"
          title="Charts+"
          note="Radial rings, a funnel with drop-off, a value heatmap and a treemap. All drawn with SVG or CSS and the active tokens."
        >
          <Card className="span2">
            <CardHead title="Radial" right={<Badge>4 rings</Badge>} />
            <CardBody className="row" style={{ justifyContent: 'center' }}>
              <RadialChart />
            </CardBody>
          </Card>

          <Card className="span2">
            <CardHead title="Funnel" right={<Badge>4 stages</Badge>} />
            <CardBody>
              <FunnelChart />
            </CardBody>
          </Card>

          <Card className="span2">
            <CardHead title="Heatmap" right={<Badge>8 × 12</Badge>} />
            <CardBody>
              <HeatmapGrid />
            </CardBody>
          </Card>

          <Card className="span6">
            <CardHead title="Treemap" right={<Badge tone="lime">6 blocks</Badge>} />
            <CardBody>
              <Treemap />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="notify"
          index="38"
          title="Notify"
          note="A notification list with unread marks, a bottom sheet for phone layouts and a pull-to-refresh wrapper."
        >
          <Card className="span3">
            <CardHead title="Notification center" right={<Badge tone="accent">2 unread</Badge>} />
            <CardBody>
              <NotificationCenter />
            </CardBody>
          </Card>

          <Card className="span3">
            <CardHead title="Bottom sheet" right={<Badge>tap to open</Badge>} />
            <CardBody className="stack stack--tight">
              <span className="muted">A panel that slides up from the bottom of the screen. Escape or the backdrop closes it.</span>
              <Button size="sm" onClick={() => setSheet(true)}>
                Open sheet
              </Button>
            </CardBody>
          </Card>

          <Card className="span6">
            <CardHead title="Pull to refresh" right={<Badge>touch</Badge>} />
            <CardBody>
              <PullToRefresh>
                <div className="stack stack--tight">
                  <span className="muted">Pull down on a touch screen to refresh. On a mouse it does nothing.</span>
                  <KeyValue rows={[
                    { k: 'Last sync', v: '2 min ago', mono: true },
                    { k: 'Source', v: 'edge fra1' },
                  ]} />
                </div>
              </PullToRefresh>
            </CardBody>
          </Card>
        </Section>

        <Section
          id="motion2"
          index="39"
          title="Feel+"
          note="Scroll reveal, a tilt card, a magnetic button and a flip list. Small motion that answers the pointer."
        >
          <Card className="span2">
            <CardHead title="Scroll reveal" right={<Badge>in view</Badge>} />
            <CardBody>
              <ScrollReveal>
                <Card>
                  <CardBody>
                    <span className="muted">This card fades and rises when it enters the viewport.</span>
                  </CardBody>
                </Card>
              </ScrollReveal>
            </CardBody>
          </Card>

          <Card className="span2">
            <CardHead title="Tilt card" right={<Badge>pointer</Badge>} />
            <CardBody>
              <TiltCard>
                <Card>
                  <CardBody className="stack stack--tight">
                    <span className="k-label">Move the pointer</span>
                    <span className="muted">The card turns toward the cursor.</span>
                  </CardBody>
                </Card>
              </TiltCard>
            </CardBody>
          </Card>

          <Card className="span2">
            <CardHead title="Magnetic button" />
            <CardBody className="row" style={{ justifyContent: 'center' }}>
              <MagneticButton>Pull me</MagneticButton>
            </CardBody>
          </Card>

          <Card className="span6">
            <CardHead title="Flip list" right={<Badge>move ↑ ↓</Badge>} />
            <CardBody>
              <FlipList />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="content"
          index="40"
          title="Content"
          note="A code block with line numbers and copy, a small markdown renderer and an image lightbox."
        >
          <Card className="span3">
            <CardHead title="Code block" right={<Badge>copy</Badge>} />
            <CardBody>
              <CodeBlock />
            </CardBody>
          </Card>

          <Card className="span3">
            <CardHead title="Markdown" right={<Badge>tiny</Badge>} />
            <CardBody>
              <Markdown />
            </CardBody>
          </Card>

          <Card className="span6">
            <CardHead title="Lightbox" right={<Badge>click to open</Badge>} />
            <CardBody>
              <Button size="sm" onClick={() => setLight(true)}>
                View image
              </Button>
              <Lightbox
                open={light}
                onClose={() => setLight(false)}
                alt="Brand surface"
                src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='320' height='180'%3E%3Crect width='320' height='180' fill='%234f46e5'/%3E%3Ctext x='160' y='95' font-size='18' text-anchor='middle' fill='white'%3EKinetic UI%3C/text%3E%3C/svg%3E"
              />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="util"
          index="41"
          title="Util"
          note="A clipboard button and hook, a fullscreen toggle and a print view."
        >
          <Card className="span2">
            <CardHead title="Clipboard" right={<Badge>copy</Badge>} />
            <CardBody>
              <ClipboardButton value="npm i kinetic-ui" label="Copy install" />
            </CardBody>
          </Card>

          <Card className="span2">
            <CardHead title="Fullscreen" right={<Badge>toggle</Badge>} />
            <CardBody>
              <div ref={bigRef}>
                <FullscreenToggle targetRef={bigRef} />
              </div>
            </CardBody>
          </Card>

          <Card className="span2">
            <CardHead title="Print view" right={<Badge>print</Badge>} />
            <CardBody>
              <PrintView title="Kinetic report">
                <span className="muted">A print-friendly block with a print button.</span>
              </PrintView>
            </CardBody>
          </Card>
        </Section>

        <Section
          id="a11y"
          index="42"
          title="A11y"
          note="A focus trap, a screen-reader live region and a skip link. Small helpers for keyboard and assistive tech users."
        >
          <Card className="span2">
            <CardHead title="Focus trap" right={<Badge>tab</Badge>} />
            <CardBody>
              <FocusTrap>
                <div className="stack stack--tight">
                  <Button size="sm">First</Button>
                  <Button size="sm">Second</Button>
                  <Button size="sm">Third</Button>
                </div>
              </FocusTrap>
              <span className="muted">Tab keeps focus inside this card.</span>
            </CardBody>
          </Card>

          <Card className="span2">
            <CardHead title="Live region" right={<Badge>polite</Badge>} />
            <CardBody className="stack stack--tight">
              <Button size="sm" onClick={() => setLiveMsg(`Saved at ${new Date().toLocaleTimeString()}`)}>
                Announce save
              </Button>
              <LiveRegion message={liveMsg} />
              <span className="muted">Screen readers announce the message when it changes.</span>
            </CardBody>
          </Card>

          <Card className="span2">
            <CardHead title="Skip link" right={<Badge>tab</Badge>} />
            <CardBody>
              <SkipLink href="#layout" />
              <span className="muted">It shows only when it gets keyboard focus.</span>
            </CardBody>
          </Card>
        </Section>

        <Section
          id="ribbon"
          index="43"
          title="Ribbon"
          note="MetroUI-style ribbon menu with tabs, groups and buttons."
        >
          <Card className="span6">
            <CardHead title="Ribbon menu" right={<Badge>tabs</Badge>} />
            <CardBody>
              <RibbonMenu tabs={RIBBON_TABS} />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="wizard"
          index="44"
          title="Wizard"
          note="A multi-step flow with progress, back and next, and a done count."
        >
          <Card className="span6">
            <CardHead title="Onboarding wizard" right={<Badge>4 steps</Badge>} />
            <CardBody>
              <Wizard steps={WIZARD_STEPS} />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="cropper"
          index="45"
          title="Cropper"
          note="Drag the frame, set aspect and zoom, then apply."
        >
          <Card className="span6">
            <CardHead title="Image cropper" right={<Badge>drag frame</Badge>} />
            <CardBody>
              <ImageCropper />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="richtext"
          index="46"
          title="Rich text"
          note="A formatting toolbar over a contenteditable surface."
        >
          <Card className="span6">
            <CardHead title="Editor" right={<Badge>toolbar</Badge>} />
            <CardBody>
              <RichTextEditor />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="parallax"
          index="48"
          title="Parallax"
          note="Layers shift with the pointer. Depth is just a number."
        >
          <Card className="span6">
            <CardHead title="Parallax scene" right={<Badge>pointer</Badge>} />
            <CardBody>
              <ParallaxScene />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="scramble"
          index="49"
          title="Scramble"
          note="Text scrambles on hover, then settles."
        >
          <Card className="span3">
            <CardHead title="Scramble" />
            <CardBody>
              <ScrambleText text={SCRAMBLE_TEXT} />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="confetti"
          index="50"
          title="Confetti"
          note="A burst of particles on click."
        >
          <Card className="span3">
            <CardHead title="Confetti burst" />
            <CardBody>
              <ConfettiBurst />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="ripple"
          index="51"
          title="Ripple"
          note="Ripples spread from the click point."
        >
          <Card className="span3">
            <CardHead title="Ripple card" />
            <CardBody>
              <RippleCard />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="springbox"
          index="52"
          title="Spring"
          note="A dot that springs toward the pointer."
        >
          <Card className="span6">
            <CardHead title="Spring box" />
            <CardBody>
              <SpringBox />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="morph"
          index="53"
          title="Morph"
          note="A shape that never stops morphing."
        >
          <Card className="span2">
            <CardHead title="Morph shape" />
            <CardBody>
              <MorphShape />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="wave"
          index="54"
          title="Wave"
          note="Text rides a wave."
        >
          <Card className="span3">
            <CardHead title="Wave text" />
            <CardBody>
              <WaveText text={WAVE_TEXT} />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="ring"
          index="55"
          title="Ring"
          note="An animated progress ring."
        >
          <Card className="span2">
            <CardHead title="Progress ring" />
            <CardBody>
              <ProgressRing />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="reveal"
          index="57"
          title="Reveal"
          note="Words reveal as they enter view."
        >
          <Card className="span6">
            <CardHead title="Text reveal" />
            <CardBody>
              <TextReveal text={REVEAL_TEXT} />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="marquee"
          index="58"
          title="Marquee"
          note="An endless scrolling strip."
        >
          <Card className="span6">
            <CardHead title="Marquee" />
            <CardBody>
              <Marquee />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="flip3d"
          index="59"
          title="Flip3D"
          note="Hover to flip the card."
        >
          <Card className="span2">
            <CardHead title="Flip card" />
            <CardBody>
              <FlipCard3D front="Front" back="Back" />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="particles"
          index="60"
          title="Particles"
          note="A field of drifting dots."
        >
          <Card className="span6">
            <CardHead title="Particle field" />
            <CardBody>
              <ParticleField />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="aurora"
          index="61"
          title="Aurora"
          note="An animated gradient backdrop."
        >
          <Card className="span6">
            <CardHead title="Aurora" />
            <CardBody>
              <Aurora />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="trail"
          index="62"
          title="Trail"
          note="Dots trail the cursor."
        >
          <Card className="span6">
            <CardHead title="Cursor trail" />
            <CardBody>
              <CursorTrail />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="elastic"
          index="63"
          title="Elastic"
          note="A toggle with spring."
        >
          <Card className="span2">
            <CardHead title="Elastic toggle" />
            <CardBody>
              <ElasticToggle />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="draglist"
          index="64"
          title="Draglist"
          note="Drag to reorder."
        >
          <Card className="span3">
            <CardHead title="Drag list" />
            <CardBody>
              <DragList />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="beam"
          index="66"
          title="Beam"
          note="An animated border beam."
        >
          <Card className="span3">
            <CardHead title="Border beam" />
            <CardBody>
              <BorderBeam />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="meteors"
          index="67"
          title="Meteors"
          note="Falling meteor streaks."
        >
          <Card className="span6">
            <CardHead title="Meteors" />
            <CardBody>
              <Meteors />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="shimmer"
          index="68"
          title="Shimmer"
          note="Text that shimmers."
        >
          <Card className="span3">
            <CardHead title="Shimmer" />
            <CardBody>
              <Shimmer text={SHIMMER_TEXT} />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="typewriter"
          index="69"
          title="Typewriter"
          note="Text types itself out."
        >
          <Card className="span3">
            <CardHead title="Typewriter" />
            <CardBody>
              <Typewriter text={TYPEWRITER_TEXT} />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="stacked"
          index="70"
          title="Stacked"
          note="Cards stack and advance on click."
        >
          <Card className="span3">
            <CardHead title="Stacked cards" />
            <CardBody>
              <StackedCards />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="orbit"
          index="71"
          title="Orbit"
          note="Dots orbit a core."
        >
          <Card className="span3">
            <CardHead title="Orbit" />
            <CardBody>
              <Orbit />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="gradtext"
          index="72"
          title="Gradtext"
          note="Text with a moving gradient."
        >
          <Card className="span3">
            <CardHead title="Gradient text" />
            <CardBody>
              <GradientText text={GRADIENT_TEXT} />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="ticker"
          index="73"
          title="Ticker"
          note="A number that counts up."
        >
          <Card className="span3">
            <CardHead title="Number ticker" />
            <CardBody>
              <NumberTicker />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="files"
          index="75"
          title="Files"
          note="An expandable file tree."
        >
          <Card className="span3">
            <CardHead title="File browser" />
            <CardBody>
              <FileBrowser />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="weekcal"
          index="76"
          title="Weekcal"
          note="A seven-day calendar."
        >
          <Card className="span6">
            <CardHead title="Week calendar" />
            <CardBody>
              <WeekCalendar />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="tourbld"
          index="77"
          title="Tourbld"
          note="Build a tour step by step."
        >
          <Card className="span3">
            <CardHead title="Tour builder" />
            <CardBody>
              <TourBuilder />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="chatin"
          index="78"
          title="Chatin"
          note="A composer with attachments."
        >
          <Card className="span3">
            <CardHead title="Chat input" />
            <CardBody>
              <ChatInput />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="colorwh"
          index="79"
          title="Colorwh"
          note="A color wheel."
        >
          <Card className="span2">
            <CardHead title="Color wheel" />
            <CardBody>
              <ColorWheel />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="gantt"
          index="80"
          title="Gantt"
          note="Tasks on a timeline."
        >
          <Card className="span6">
            <CardHead title="Gantt" />
            <CardBody>
              <Gantt />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="glitch"
          index="82"
          title="Glitch"
          note="Glitching text."
        >
          <Card className="span3">
            <CardHead title="Glitch text" />
            <CardBody>
              <GlitchText text={GLITCH_TEXT} />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="neon"
          index="83"
          title="Neon"
          note="Neon glowing text."
        >
          <Card className="span3">
            <CardHead title="Neon text" />
            <CardBody>
              <NeonText text={NEON_TEXT} />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="bounce"
          index="84"
          title="Bounce"
          note="A bouncing ball."
        >
          <Card className="span2">
            <CardHead title="Bounce ball" />
            <CardBody>
              <BounceBall />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="hoverrev"
          index="85"
          title="Hoverrev"
          note="Content revealed on hover."
        >
          <Card className="span3">
            <CardHead title="Hover reveal" />
            <CardBody>
              <HoverReveal />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="navbar"
          index="87"
          title="Navbar"
          note="A top navigation bar."
        >
          <Card className="span6">
            <CardHead title="Navbar" />
            <CardBody>
              <Navbar />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="footer"
          index="88"
          title="Footer"
          note="A footer with columns."
        >
          <Card className="span6">
            <CardHead title="Footer" />
            <CardBody>
              <Footer />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="cart"
          index="89"
          title="Cart"
          note="A shopping basket."
        >
          <Card className="span3">
            <CardHead title="Cart" />
            <CardBody>
              <Cart />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="carousel"
          index="90"
          title="Carousel"
          note="A 3D carousel."
        >
          <Card className="span6">
            <CardHead title="Carousel 3D" />
            <CardBody>
              <Carousel3D />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="kaleido"
          index="91"
          title="Kaleido"
          note="A kaleidoscope canvas."
        >
          <Card className="span6">
            <CardHead title="Kaleidoscope" />
            <CardBody>
              <Kaleidoscope />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="fractal"
          index="92"
          title="Fractal"
          note="A fractal tree."
        >
          <Card className="span6">
            <CardHead title="Fractal tree" />
            <CardBody>
              <FractalTree />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="audiobars"
          index="93"
          title="Audiobars"
          note="Animated equalizer bars."
        >
          <Card className="span6">
            <CardHead title="Audio bars" />
            <CardBody>
              <AudioBars />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="ladder"
          index="95"
          title="Ladder"
          note="Ladder logic with rungs and coils."
        >
          <Card className="span6">
            <CardHead title="Ladder logic" />
            <CardBody>
              <LadderLogic />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="gates"
          index="96"
          title="Gates"
          note="Logic gates with live inputs."
        >
          <Card className="span3">
            <CardHead title="Logic gates" />
            <CardBody>
              <LogicGates />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="statem"
          index="97"
          title="Statem"
          note="A state machine."
        >
          <Card className="span3">
            <CardHead title="State machine" />
            <CardBody>
              <StateMachine />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="circuit"
          index="98"
          title="Circuit"
          note="A circuit board."
        >
          <Card className="span6">
            <CardHead title="Circuit board" />
            <CardBody>
              <CircuitBoard />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="pipes"
          index="99"
          title="Pipes"
          note="A pipe network with a valve."
        >
          <Card className="span6">
            <CardHead title="Pipe network" />
            <CardBody>
              <PipeNetwork />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="bread"
          index="100"
          title="Bread"
          note="A breadboard grid."
        >
          <Card className="span3">
            <CardHead title="Breadboard" />
            <CardBody>
              <Breadboard />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="stack"
          index="102"
          title="Stack"
          note="A vertical stack with gap."
        >
          <Card className="span3">
            <CardHead title="Stack" />
            <CardBody>
              <Stack gap={8}>
                <div className="k-box">One</div>
                <div className="k-box">Two</div>
                <div className="k-box">Three</div>
              </Stack>
            </CardBody>
          </Card>
        </Section>

        <Section
          id="grid"
          index="103"
          title="Grid"
          note="A responsive grid."
        >
          <Card className="span6">
            <CardHead title="Grid" />
            <CardBody>
              <Grid cols={3} gap={8}>
                <div className="k-box">A</div>
                <div className="k-box">B</div>
                <div className="k-box">C</div>
                <div className="k-box">D</div>
                <div className="k-box">E</div>
                <div className="k-box">F</div>
              </Grid>
            </CardBody>
          </Card>
        </Section>

        <Section
          id="container"
          index="104"
          title="Container"
          note="A width-limited container."
        >
          <Card className="span6">
            <CardHead title="Container" />
            <CardBody>
              <Container width={260}>
                <div className="k-box">Content inside a 260px container.</div>
              </Container>
            </CardBody>
          </Card>
        </Section>

        <Section
          id="divider"
          index="105"
          title="Divider"
          note="A divider with optional label."
        >
          <Card className="span6">
            <CardHead title="Divider" />
            <CardBody>
              <Divider label="Section" />
            </CardBody>
          </Card>
        </Section>

        <Section
          id="spacer"
          index="106"
          title="Spacer"
          note="A flexible spacer."
        >
          <Card className="span6">
            <CardHead title="Spacer" />
            <CardBody>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <span>Left</span>
                <Spacer size={40} axis="horizontal" />
                <span>Right</span>
              </div>
            </CardBody>
          </Card>
        </Section>

        <Section
          id="docs"
          index="107"
          title="Docs"
          note="The reference for every export. Props and defaults come from the source signatures. Search by name or purpose, copy an import line, and run npm run docs after you change a part."
        >
          <div className="span6">
            <DocsPage />
          </div>
        </Section>

        <footer className="foot">
          <div className="row">
            <span className="brand__mark brand__mark--sm">
              <Layers width={11} height={11} />
            </span>
            <span className="muted">Kinetic UI — built for dense tools.</span>
          </div>
          <span className="mono muted">12.5 / 28 / 300ms</span>
        </footer>
      </main>

      <ThemeSwitcher />

      <Tour open={tour} onClose={() => setTour(false)} />

      <ConfirmDialog
        open={confirm}
        onCancel={() => setConfirm(false)}
        onConfirm={() => {
          setConfirm(false)
          toast.push({ title: 'Pipeline deleted', message: 'Orbit sync and 12 runs removed.', tone: 'done' })
        }}
      />

      <Drawer open={drawer} title="Build 48" onClose={() => setDrawer(false)}>
        <Banner tone="ok" title="Healthy" text="All 6 checks passed 2 min ago." />
        <div className="stack stack--tight">
          <span className="k-label">Run details</span>
          <span className="muted">Built from main · 312 ms · worker 1</span>
        </div>
        <SkeletonCard lines={2} />
        <Button size="sm" onClick={() => setDrawer(false)}>
          Close panel
        </Button>
      </Drawer>

      <BottomSheet open={sheet} onClose={() => setSheet(false)} title="Build 48">
        <span className="muted">All 6 checks passed 2 min ago.</span>
        <Button size="sm" onClick={() => setSheet(false)}>
          Close sheet
        </Button>
      </BottomSheet>

      <CommandPalette
        open={cmd}
        onClose={() => setCmd(false)}
        onRun={(item) =>
          toast.push({ title: item.label, message: item.hint || 'Command ran.', tone: 'done' })
        }
      />
    </div>
  )
}

export default function App() {
  return (
    <div className="k-scope">
      <ThemeProvider defaultPalette="indigo">
        <ToastProvider>
          <Demo />
        </ToastProvider>
      </ThemeProvider>
    </div>
  )
}
