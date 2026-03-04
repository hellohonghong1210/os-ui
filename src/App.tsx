import React, { useState, useEffect } from 'react'
import './App.css'

function AppleLogo() {
  return (
    <svg className="menu-bar-apple" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
    </svg>
  )
}

type WindowState = {
  id: number
  title: string
  x: number
  y: number
  width: number
  height: number
  active: boolean
}

const initialWindows: WindowState[] = [
  {
    id: 1,
    title: '关于本机',
    x: 160,
    y: 140,
    width: 460,
    height: 300,
    active: true,
  },
  {
    id: 2,
    title: '系统设置',
    x: 380,
    y: 180,
    width: 420,
    height: 320,
    active: false,
  },
]

type DragState = { id: number; offsetX: number; offsetY: number }

const RESIZE_HANDLES = ['e', 's', 'w', 'n', 'se', 'sw', 'ne', 'nw'] as const
type ResizeHandle = (typeof RESIZE_HANDLES)[number]

type ResizeState = {
  id: number
  handle: ResizeHandle
  startX: number
  startY: number
  startWidth: number
  startHeight: number
  startLeft: number
  startTop: number
}

const MIN_WIDTH = 200
const MIN_HEIGHT = 120

function App() {
  const [windows, setWindows] = useState<WindowState[]>(initialWindows)
  const [activeId, setActiveId] = useState<number | null>(1)
  const [dragging, setDragging] = useState<DragState | null>(null)
  const [resizing, setResizing] = useState<ResizeState | null>(null)
  const [currentTime, setCurrentTime] = useState('')

  useEffect(() => {
    const tick = () => {
      setCurrentTime(
        new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false })
      )
    }
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    if (!dragging) return
    const onMove = (e: MouseEvent) => {
      setWindows((prev) =>
        prev.map((w) =>
          w.id === dragging.id
            ? { ...w, x: e.clientX - dragging.offsetX, y: e.clientY - dragging.offsetY }
            : w
        )
      )
    }
    const onUp = () => setDragging(null)
    document.addEventListener('mousemove', onMove)
    document.addEventListener('mouseup', onUp)
    return () => {
      document.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseup', onUp)
    }
  }, [dragging])

  useEffect(() => {
    if (!resizing) return
    const onMove = (e: MouseEvent) => {
      const dx = e.clientX - resizing.startX
      const dy = e.clientY - resizing.startY
      const { handle, startWidth, startHeight, startLeft, startTop } = resizing
      let w = startWidth
      let h = startHeight
      let x = startLeft
      let y = startTop
      if (handle.includes('e')) w = Math.max(MIN_WIDTH, startWidth + dx)
      if (handle.includes('w')) {
        const newW = Math.max(MIN_WIDTH, startWidth - dx)
        x = startLeft + (startWidth - newW)
        w = newW
      }
      if (handle.includes('s')) h = Math.max(MIN_HEIGHT, startHeight + dy)
      if (handle.includes('n')) {
        const newH = Math.max(MIN_HEIGHT, startHeight - dy)
        y = startTop + (startHeight - newH)
        h = newH
      }
      setWindows((prev) =>
        prev.map((win) =>
          win.id === resizing.id ? { ...win, x, y, width: w, height: h } : win
        )
      )
    }
    const onUp = () => setResizing(null)
    document.addEventListener('mousemove', onMove)
    document.addEventListener('mouseup', onUp)
    return () => {
      document.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseup', onUp)
    }
  }, [resizing])

  return (
    <div className="desktop">
      {/* 菜单栏 macOS 15 */}
      <header className="menu-bar">
        <div className="menu-bar-left">
          <span className="menu-bar-apple" aria-hidden="true">
            <AppleLogo />
          </span>
          <span className="menu-bar-app-name">Finder</span>
          <span className="menu-bar-item">文件</span>
          <span className="menu-bar-item">编辑</span>
          <span className="menu-bar-item">显示</span>
          <span className="menu-bar-item">前往</span>
          <span className="menu-bar-item">窗口</span>
          <span className="menu-bar-item">帮助</span>
        </div>
        <div className="menu-bar-right">
          <span className="menu-bar-status" title="控制中心" aria-label="控制中心">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M2 4h3v3H2V4zm5 0h3v3H7V4zm5 0h3v3h-3V4zM2 9h3v3H2V9zm5 0h3v3H7V9zm5 0h3v3h-3V9z" />
            </svg>
          </span>
          <span className="menu-bar-status" title="Wi‑Fi" aria-label="Wi‑Fi">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M8 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm0-9.5C4.69 2.5 1.5 5.69 1.5 9h1A5.5 5.5 0 0 1 8 3.5 5.5 5.5 0 0 1 13.5 9h1c0-3.31-2.69-6-6-6z" />
            </svg>
          </span>
          <span className="menu-bar-status" title="电池" aria-label="电池">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M2 6h11v4H2V6zm1 1v2h9V7H3zm12-2v6h1v1H0V5h16v1h-1z" />
            </svg>
          </span>
          <span className="menu-bar-time">{currentTime}</span>
        </div>
      </header>

      <main className="desktop-main">
        <div className="desktop-wallpaper" />

        <div className="desktop-icons">
          <div className="desktop-icon">
            <div className="desktop-icon-image">📁</div>
            <span className="desktop-icon-label">我的项目</span>
          </div>
          <div className="desktop-icon">
            <div className="desktop-icon-image">🖥️</div>
            <span className="desktop-icon-label">本机</span>
          </div>
        </div>

        {windows.map((win) => (
          <section
            key={win.id}
            className={`window ${activeId === win.id ? 'window-active' : ''} ${dragging?.id === win.id ? 'window-dragging' : ''} ${resizing?.id === win.id ? 'window-resizing' : ''}`}
            style={{
              left: `${win.x}px`,
              top: `${win.y}px`,
              width: `${win.width}px`,
              height: `${win.height}px`,
            }}
            onMouseDown={() => setActiveId(win.id)}
          >
            <div
              className="window-titlebar"
              onMouseDown={(e) => {
                if ((e.target as HTMLElement).closest('.window-controls')) return
                e.preventDefault()
                setActiveId(win.id)
                setDragging({
                  id: win.id,
                  offsetX: e.clientX - win.x,
                  offsetY: e.clientY - win.y,
                })
              }}
            >
              <div className="window-controls">
                <button type="button" className="window-control close" aria-label="关闭" />
                <button type="button" className="window-control minimize" aria-label="最小化" />
                <button type="button" className="window-control maximize" aria-label="最大化" />
              </div>
              <div className="window-title">{win.title}</div>
            </div>
            <div className="window-content">
              <h2>macOS 风格界面</h2>
              <p>这是一个模仿 macOS 15（Sequoia）设计系统的 browser 界面。</p>
              <p>包含：毛玻璃菜单栏、交通灯窗口按钮、桌面图标与 Dock。</p>
            </div>
            {RESIZE_HANDLES.map((handle) => (
              <div
                key={handle}
                className={`window-resize-handle window-resize-${handle}`}
                data-handle={handle}
                onMouseDown={(e) => {
                  e.stopPropagation()
                  setActiveId(win.id)
                  setResizing({
                    id: win.id,
                    handle,
                    startX: e.clientX,
                    startY: e.clientY,
                    startWidth: win.width,
                    startHeight: win.height,
                    startLeft: win.x,
                    startTop: win.y,
                  })
                }}
                aria-label={`调整大小 ${handle}`}
              />
            ))}
          </section>
        ))}
      </main>

      <footer className="dock-wrap">
        <div className="dock">
          <button type="button" className="dock-item dock-item-running" title="Finder">📁</button>
          <button type="button" className="dock-item dock-item-running" title="Safari">🧭</button>
          <button type="button" className="dock-item" title="邮件">✉️</button>
          <button type="button" className="dock-item" title="终端">⌨️</button>
          <button type="button" className="dock-item" title="照片">🖼️</button>
          <div className="dock-separator" />
          <button type="button" className="dock-item dock-trash" title="废纸篓">🗑️</button>
        </div>
      </footer>
    </div>
  )
}

export default App
