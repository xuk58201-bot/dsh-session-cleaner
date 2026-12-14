window.__ModuleLoader__.load({
  id: '@local/dsh-session-cleaner',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const NS = 'sessionCleaner'
    const CHANNEL = '/session-cleaner'

    const CSS = `
.sc-overlay-root {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: max(24px, var(--dsh-frame-overlay-top, 24px)) 24px;
  pointer-events: auto;
}
.sc-mask {
  position: absolute;
  inset: var(--dsh-frame-chrome-top, 0px) 0 0;
  background: var(--dsw-alias-bg-mask-1);
  backdrop-filter: var(--dsw-mask-blur);
}
.sc-dialog {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  width: min(600px, 100%);
  max-height: min(86vh, 760px);
  overflow: hidden;
  border: 0;
  border-radius: var(--dsw-radius-panel);
  background: var(--dsw-alias-bg-layer-2);
  box-shadow: var(--dsw-elevation-prominent);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  outline: none;
}
.sc-dialog-sm { width: min(420px, 100%); }
.sc-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
  padding: 20px 24px 12px;
}
.sc-title {
  margin: 0;
  font-size: 16px;
  font-weight: 500;
  line-height: 24px;
  color: var(--dsw-alias-label-primary);
}
.sc-close {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: none;
  border-radius: var(--dsw-radius-sm);
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 20px;
  line-height: 20px;
  cursor: pointer;
}
.sc-close:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-1); }
.sc-close:disabled { opacity: 0.45; cursor: default; }
.sc-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-height: 0;
  overflow-y: auto;
  padding: 0 24px 4px;
}
.sc-description {
  margin: 0;
  font-size: 14px;
  line-height: 22px;
  color: var(--dsw-alias-label-primary);
  overflow-wrap: anywhere;
}
.sc-note {
  margin: 0;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-secondary);
  overflow-wrap: anywhere;
}
.sc-live-note { color: var(--dsw-alias-state-warn-primary); }
.sc-result {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
  padding: 10px 12px;
  border: 0.5px solid var(--dsw-alias-border-l1);
  border-radius: 8px;
  background: var(--dsw-alias-bg-layer-1);
  font-size: 12px;
  line-height: 18px;
  overflow-wrap: anywhere;
}
.sc-result-success { color: var(--dsw-alias-state-success-primary); }
.sc-result-error { color: var(--dsw-alias-state-error-primary); }
.sc-result-warning { color: var(--dsw-alias-state-warn-primary); }
.sc-error {
  min-width: 0;
  padding: 10px 12px;
  border: 0.5px solid var(--dsw-alias-state-error-primary);
  border-radius: 8px;
  color: var(--dsw-alias-state-error-primary);
  font-size: 12px;
  line-height: 18px;
  overflow-wrap: anywhere;
}
.sc-toolbar { display: flex; align-items: center; gap: 8px; }
.sc-search {
  flex: 1;
  min-width: 0;
  box-sizing: border-box;
  height: 36px;
  padding: 0 10px;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 14px;
}
.sc-search::placeholder { color: var(--dsw-alias-label-secondary); opacity: 0.8; }
.sc-selectbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-secondary);
}
.sc-selectbar label { display: inline-flex; align-items: center; gap: 6px; cursor: pointer; }
.sc-list { display: flex; flex-direction: column; border-top: 0.5px solid var(--dsw-alias-border-l1); }
.sc-row {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 10px 2px;
  border-bottom: 0.5px solid var(--dsw-alias-border-l1);
  cursor: pointer;
}
.sc-row:hover { background: var(--dsw-alias-bg-layer-1); }
.sc-row-live { cursor: default; }
.sc-row input[type='checkbox'] {
  flex: none;
  width: 16px;
  height: 16px;
  margin: 2px 0 0;
  accent-color: var(--dsw-alias-brand-primary);
}
.sc-row-main { display: flex; flex-direction: column; gap: 4px; flex: 1; min-width: 0; }
.sc-row-titleline { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; min-width: 0; }
.sc-row-title {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
  line-height: 20px;
}
.sc-row-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px 10px;
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  line-height: 16px;
}
.sc-row-meta > span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sc-badge {
  display: inline-flex;
  align-items: center;
  height: 18px;
  padding: 0 6px;
  border: 0.5px solid var(--dsw-alias-border-l1);
  border-radius: 999px;
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  line-height: 16px;
  white-space: nowrap;
}
.sc-badge-live { border-color: var(--dsw-alias-state-warn-primary); color: var(--dsw-alias-state-warn-primary); }
.sc-badge-archived { color: var(--dsw-alias-state-warn-primary); }
.sc-row-hint { color: var(--dsw-alias-state-error-primary); font-size: 11px; line-height: 16px; }
.sc-empty { padding: 16px 0; text-align: center; color: var(--dsw-alias-label-secondary); font-size: 14px; line-height: 22px; }
.sc-target {
  display: flex;
  flex-direction: column;
  padding: 12px;
  border: 0.5px solid var(--dsw-alias-border-l1);
  border-radius: 8px;
  background: var(--dsw-alias-bg-layer-1);
}
.sc-link {
  align-self: flex-start;
  padding: 0;
  border: none;
  background: transparent;
  color: var(--dsw-alias-brand-primary);
  font: inherit;
  font-size: 12px;
  line-height: 18px;
  text-decoration: underline;
  cursor: pointer;
}
.sc-link:disabled { opacity: 0.45; cursor: default; }
.sc-sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
.sc-progress-wrap { padding: 0 24px 12px; }
.sc-progress {
  position: relative;
  height: 3px;
  overflow: hidden;
  border-radius: 999px;
  background: var(--dsw-alias-bg-layer-1);
}
.sc-progress::after {
  content: '';
  position: absolute;
  top: 0;
  bottom: 0;
  width: 35%;
  border-radius: inherit;
  background: var(--dsw-alias-brand-primary);
  animation: sc-progress-slide 1.2s ease-in-out infinite;
}
@keyframes sc-progress-slide {
  from { left: -35%; }
  to { left: 100%; }
}
@media (prefers-reduced-motion: reduce) {
  .sc-progress::after { animation: none; left: 0; width: 100%; opacity: 0.6; }
}
.sc-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 8px;
  padding: 12px 24px 20px;
  border-top: 0.5px solid var(--dsw-alias-border-l1);
}
.sc-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  height: 36px;
  padding: 0 14px;
  border: 0.5px solid transparent;
  border-radius: var(--dsw-radius-md);
  font: inherit;
  font-size: 14px;
  line-height: 22px;
  white-space: nowrap;
  cursor: pointer;
}
.sc-btn:disabled { opacity: 0.45; cursor: default; }
.sc-btn-ghost {
  border-color: var(--dsw-alias-border-l2);
  background: transparent;
  color: var(--dsw-alias-label-secondary);
}
.sc-btn-ghost:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-1); }
.sc-btn-primary { background: var(--dsw-alias-button-primary-fill); color: var(--dsw-alias-label-primary-foreground); }
.sc-btn-primary:hover:not(:disabled) { background: var(--dsw-alias-button-primary-hover); }
.sc-btn-danger { background: var(--dsw-alias-state-error-primary); color: var(--dsw-alias-label-primary-foreground); }
.sc-btn-danger:hover:not(:disabled) { opacity: 0.9; }
.sc-search:focus-visible, .sc-btn:focus-visible, .sc-close:focus-visible, .sc-row input:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 1px;
}
`

    const EN = {
      'menu.delete': 'Delete session…',
      'menu.manage': 'Clean up all sessions…',
      'dialog.manageTitle': 'Manage sessions',
      'dialog.deleteTitle': 'Delete session',
      'dialog.successTitle': 'Session deleted',
      'dialog.manageDescription': 'Select conversations to permanently delete their log files. Conversations opened since DeepSeek Harness started are in use and can be deleted after restarting it.',
      'dialog.singleDescription': 'Permanently delete the session log for “{title}”? This cannot be undone.',
      'dialog.warning': 'Workspace folders and attachments are not deleted. Hidden subagent and side conversations are deleted with their parent. If a hidden conversation is still in use, deletion is refused.',
      'dialog.searchPlaceholder': 'Search sessions',
      'dialog.refresh': 'Refresh',
      'dialog.retry': 'Retry',
      'dialog.selectAll': 'Select all deletable sessions',
      'dialog.selectSession': 'Select {title}',
      'dialog.selectedCount': '{count} selected',
      'dialog.deletableCount': '{count} deletable',
      'dialog.loading': 'Loading sessions…',
      'dialog.loadFailed': 'Could not load sessions: {message}',
      'dialog.empty': 'No sessions to manage.',
      'dialog.noMatch': 'No matching sessions.',
      'dialog.inUse': 'In use',
      'dialog.inUseHint': 'This conversation was opened since DeepSeek Harness started. Restart DeepSeek Harness, then delete it before opening it again.',
      'dialog.archived': 'Archived',
      'dialog.pinned': 'Pinned',
      'dialog.blank': 'Blank session',
      'dialog.untitled': 'Untitled session',
      'dialog.updated': 'Updated {time}',
      'dialog.deleteSelected': 'Delete selected ({count})',
      'dialog.confirmDelete': 'Delete permanently ({count})',
      'dialog.deleteOne': 'Delete permanently',
      'dialog.confirmWarning': 'Permanently delete {count} selected session(s)? This cannot be undone.',
      'dialog.cancel': 'Cancel',
      'dialog.close': 'Close',
      'dialog.back': 'Back',
      'dialog.deleting': 'Deleting…',
      'dialog.deletedCount': 'Permanently deleted {count}.',
      'dialog.hiddenChildren': 'Removed {count} hidden subagent/side session(s) with their parent.',
      'dialog.deleteFailed': 'Delete failed: {message}',
      'dialog.deleteFailedItem': '{title}: {message}',
      'dialog.warningItem': '{title}: {message}',
      'dialog.manageAll': 'Manage all sessions…',
      'dialog.notFound': 'The session no longer exists.',
      'dialog.storageUnsupported': 'This deployment stores sessions in SQLite; this plugin only deletes JSONL session files.',
      'dialog.pathUnsafe': 'Refused to delete an unexpected session path.',
      'dialog.unknownError': 'Unknown error',
      'dialog.hiddenChildInUse': 'A hidden subagent or side conversation under this session is still in use. Restart DeepSeek Harness, then delete this session again.',
      'dialog.refreshFailed': 'The sidebar could not refresh automatically; deleted sessions may still be visible until you reload.',
      'errors.forbidden': 'This action requires owner access.',
    }

    const ZH = {
      'menu.delete': '删除会话…',
      'menu.manage': '清理全部会话…',
      'dialog.manageTitle': '管理会话',
      'dialog.deleteTitle': '删除会话',
      'dialog.successTitle': '会话已删除',
      'dialog.manageDescription': '选择要永久删除会话记录文件的会话。本次启动 DeepSeek Harness 后打开过的会话都处于使用中，重启后才能删除。',
      'dialog.singleDescription': '将永久删除“{title}”的会话记录文件，无法恢复。',
      'dialog.warning': '不会删除工作区文件夹和附件。隐藏的子代理和侧边会话会随主会话一起删除；如果其中仍有会话在使用中，将拒绝删除。',
      'dialog.searchPlaceholder': '搜索会话',
      'dialog.refresh': '刷新',
      'dialog.retry': '重试',
      'dialog.selectAll': '全选可删除的会话',
      'dialog.selectSession': '选择 {title}',
      'dialog.selectedCount': '已选 {count} 个',
      'dialog.deletableCount': '可删除 {count} 个',
      'dialog.loading': '正在加载会话…',
      'dialog.loadFailed': '加载会话列表失败：{message}',
      'dialog.empty': '没有可管理的会话。',
      'dialog.noMatch': '没有匹配的会话。',
      'dialog.inUse': '正在使用',
      'dialog.inUseHint': '该会话是在本次启动 DeepSeek Harness 后打开过的。请重启 DeepSeek Harness 后再删除，删除前不要再次打开它。',
      'dialog.archived': '已归档',
      'dialog.pinned': '已固定',
      'dialog.blank': '空白会话',
      'dialog.untitled': '未命名会话',
      'dialog.updated': '更新于 {time}',
      'dialog.deleteSelected': '删除所选 ({count})',
      'dialog.confirmDelete': '永久删除 ({count})',
      'dialog.deleteOne': '永久删除',
      'dialog.confirmWarning': '永久删除选中的 {count} 个会话？此操作无法恢复。',
      'dialog.cancel': '取消',
      'dialog.close': '关闭',
      'dialog.back': '返回',
      'dialog.deleting': '正在删除…',
      'dialog.deletedCount': '已永久删除 {count} 个会话。',
      'dialog.hiddenChildren': '同时移除了 {count} 个隐藏的子代理/侧边会话。',
      'dialog.deleteFailed': '删除失败：{message}',
      'dialog.deleteFailedItem': '{title}：{message}',
      'dialog.warningItem': '{title}：{message}',
      'dialog.manageAll': '管理所有会话…',
      'dialog.notFound': '该会话已不存在。',
      'dialog.storageUnsupported': '当前部署使用 SQLite 保存会话，此插件目前只能删除 JSONL 会话文件。',
      'dialog.pathUnsafe': '会话路径不符合预期，已拒绝删除。',
      'dialog.unknownError': '未知错误',
      'dialog.hiddenChildInUse': '该会话下仍有隐藏的子代理或侧边会话在使用中。请重启 DeepSeek Harness 后再删除此会话。',
      'dialog.refreshFailed': '侧栏未能自动刷新，删除的会话可能仍会显示，请刷新页面。',
      'errors.forbidden': '此操作需要所有者权限。',
    }

    function createDialogStore() {
      let state = { open: false, mode: 'manage', targetId: null, targetTitle: '', revision: 0 }
      const listeners = new Set()
      const publish = () => {
        for (const listener of [...listeners]) listener()
      }
      return {
        getSnapshot() {
          return state
        },
        subscribe(listener) {
          listeners.add(listener)
          return () => { listeners.delete(listener) }
        },
        open(mode, target) {
          state = {
            open: true,
            mode,
            targetId: target ? target.id : null,
            targetTitle: target ? target.title : '',
            revision: state.revision + 1,
          }
          publish()
        },
        close() {
          if (!state.open) return
          state = { ...state, open: false }
          publish()
        },
      }
    }

    function useDialogStore(store) {
      const [snapshot, setSnapshot] = React.useState(() => store.getSnapshot())
      React.useEffect(() => {
        const update = () => { setSnapshot(store.getSnapshot()) }
        update()
        return store.subscribe(update)
      }, [store])
      return snapshot
    }

    async function rpcCall(connection, method, payload, signal) {
      const result = await connection.rpc.call(CHANNEL, method, payload, signal)
      if (!result.ok) {
        const error = new Error(result.error.message || result.error.code || 'Request failed')
        error.code = result.error.code
        throw error
      }
      return result.value
    }

    function errorText(error, t) {
      if (error && error.code === 'session-cleaner/forbidden') return t('errors.forbidden')
      return error instanceof Error ? error.message : String(error)
    }

    function failureText(item, t) {
      if (item.code === 'session-in-use') return t('dialog.inUseHint')
      if (item.code === 'hidden-child-in-use') return t('dialog.hiddenChildInUse')
      if (item.code === 'storage-unsupported') return t('dialog.storageUnsupported')
      if (item.code === 'path-unsafe') return t('dialog.pathUnsafe')
      return item.message || t('dialog.unknownError')
    }

    function formatTimeValue(value, locale) {
      if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) return ''
      try {
        return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
      } catch {
        try {
          return new Date(value).toLocaleString()
        } catch {
          return ''
        }
      }
    }

    function TrashIcon() {
      return h('svg', {
        viewBox: '0 0 16 16',
        width: 14,
        height: 14,
        fill: 'none',
        'aria-hidden': true,
        style: { display: 'block' },
      },
      h('path', { d: 'M2.5 4.5h11', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round' }),
      h('path', { d: 'M6 4.5V3.3c0-.44.36-.8.8-.8h2.4c.44 0 .8.36.8.8v1.2', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round' }),
      h('path', { d: 'M4 4.5l.58 8.1c.05.68.61 1.2 1.29 1.2h4.26c.68 0 1.24-.52 1.29-1.2L12 4.5', stroke: 'currentColor', strokeWidth: 1.4, strokeLinejoin: 'round' }),
      h('path', { d: 'M6.5 7v4M9.5 7v4', stroke: 'currentColor', strokeWidth: 1.3, strokeLinecap: 'round' }))
    }

    function CleanIcon() {
      return h('svg', {
        viewBox: '0 0 16 16',
        width: 14,
        height: 14,
        fill: 'none',
        'aria-hidden': true,
        style: { display: 'block' },
      },
      h('path', { d: 'M2.5 4h7M2.5 8h5.5M2.5 12h4', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round' }),
      h('path', { d: 'M10.5 9.2l3 3M13.5 9.2l-3 3', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round' }))
    }

    function resultLines(result, t) {
      if (result === null || result === undefined) return []
      const deleted = Array.isArray(result.deleted) ? result.deleted : []
      const failed = Array.isArray(result.failed) ? result.failed : []
      const warnings = Array.isArray(result.warnings) ? result.warnings : []
      const hidden = deleted.reduce((total, item) => total + (typeof item.hiddenChildren === 'number' ? item.hiddenChildren : 0), 0)
      const lines = []
      if (deleted.length > 0) {
        lines.push({ kind: 'success', text: t('dialog.deletedCount', { count: deleted.length }) })
      }
      if (hidden > 0) {
        lines.push({ kind: 'success', text: t('dialog.hiddenChildren', { count: hidden }) })
      }
      for (const item of failed) {
        lines.push({
          kind: 'error',
          text: t('dialog.deleteFailedItem', { title: item.title || item.id || '', message: failureText(item, t) }),
        })
      }
      for (const item of warnings) {
        lines.push({
          kind: 'warning',
          text: t('dialog.warningItem', { title: item.title || item.id || '', message: failureText(item, t) }),
        })
      }
      return lines
    }

    function ResultBox({ result, t }) {
      const lines = resultLines(result, t)
      if (lines.length === 0) return null
      return h('div', { className: 'sc-result' }, lines.map((line, index) => h('div', {
        key: index + '-' + line.kind,
        className: 'sc-result-' + line.kind,
      }, line.text)))
    }

    function SessionInfo({ session, t, formatTime }) {
      const title = session.title || (session.blank ? t('dialog.blank') : t('dialog.untitled'))
      const workspaceLabel = session.workspace ? session.workspace.title : session.cwd
      const time = formatTime(session.updatedAt)
      const meta = []
      if (workspaceLabel) {
        meta.push(h('span', {
          key: 'workspace',
          title: session.workspace ? session.workspace.path : session.cwd,
        }, workspaceLabel))
      }
      if (time) meta.push(h('span', { key: 'time' }, t('dialog.updated', { time })))
      return h('div', { className: 'sc-row-main' },
        h('div', { className: 'sc-row-titleline' },
          h('span', { className: 'sc-row-title', title }, title),
          session.live ? h('span', { key: 'live', className: 'sc-badge sc-badge-live' }, t('dialog.inUse')) : null,
          session.archived ? h('span', { key: 'archived', className: 'sc-badge sc-badge-archived' }, t('dialog.archived')) : null,
          session.pinned ? h('span', { key: 'pinned', className: 'sc-badge' }, t('dialog.pinned')) : null),
        meta.length > 0 ? h('div', { className: 'sc-row-meta' }, meta) : null)
    }

    function SessionRow({ session, t, formatTime, checked, onToggle, disabled }) {
      const title = session.title || (session.blank ? t('dialog.blank') : t('dialog.untitled'))
      return h('div', {
        className: 'sc-row' + (session.live ? ' sc-row-live' : ''),
        onClick: (event) => {
          if (event.target && event.target.tagName === 'INPUT') return
          if (!disabled && !session.live) onToggle(session.id)
        },
      },
        h('input', {
          type: 'checkbox',
          checked,
          disabled: disabled || session.live,
          'aria-label': t('dialog.selectSession', { title }),
          onChange: () => { if (!disabled && !session.live) onToggle(session.id) },
        }),
        h(SessionInfo, { session, t, formatTime }))
    }

    function CleanerDialog(props) {
      const { store, connection, refreshSessions, formatTime, t, useDocumentPortal } = props
      const Portal = useDocumentPortal()
      const snapshot = useDialogStore(store)
      const tRef = React.useRef(t)
      tRef.current = t
      const dialogRef = React.useRef(null)
      const busyRef = React.useRef(false)
      const [sessions, setSessions] = React.useState([])
      const [loadState, setLoadState] = React.useState('idle')
      const [loadError, setLoadError] = React.useState('')
      const [query, setQuery] = React.useState('')
      const [selected, setSelected] = React.useState(() => new Set())
      const [confirming, setConfirming] = React.useState(false)
      const [confirmReady, setConfirmReady] = React.useState(false)
      const [busy, setBusy] = React.useState(false)
      const [result, setResult] = React.useState(null)
      const [deleteError, setDeleteError] = React.useState('')
      const [refreshWarning, setRefreshWarning] = React.useState(false)
      const [storageKind, setStorageKind] = React.useState('unknown')
      const [reloadTick, setReloadTick] = React.useState(0)
      busyRef.current = busy

      const open = snapshot.open
      const isSingle = snapshot.mode === 'single'

      React.useEffect(() => {
        if (!open) return
        setLoadError('')
        setDeleteError('')
        setRefreshWarning(false)
        setResult(null)
        setSessions([])
        setQuery('')
        setSelected(new Set())
        setConfirming(false)
        setConfirmReady(false)
        setBusy(false)
        setStorageKind('unknown')
        setLoadState('loading')
      }, [open, snapshot.revision])

      React.useEffect(() => {
        if (!open) return
        let cancelled = false
        const controller = new AbortController()
        setLoadState(previous => previous === 'ready' ? 'ready' : 'loading')
        setLoadError('')
        rpcCall(connection, 'list', {}, controller.signal).then((value) => {
          if (cancelled) return
          const list = value !== null && value !== undefined && Array.isArray(value.sessions) ? value.sessions : []
          setSessions(list)
          setStorageKind(value !== null && value !== undefined && typeof value.storageKind === 'string' ? value.storageKind : 'unknown')
          setSelected((previous) => {
            const next = new Set()
            for (const id of previous) {
              if (list.some(session => session.id === id && !session.live)) next.add(id)
            }
            return next
          })
          setLoadState('ready')
        }, (error) => {
          if (cancelled || controller.signal.aborted) return
          setLoadError(errorText(error, tRef.current))
          setLoadState('error')
        })
        return () => {
          cancelled = true
          controller.abort()
        }
      }, [open, snapshot.revision, reloadTick, connection])

      React.useEffect(() => {
        if (!confirming) {
          setConfirmReady(false)
          return
        }
        setConfirmReady(false)
        const timer = window.setTimeout(() => { setConfirmReady(true) }, 450)
        return () => { window.clearTimeout(timer) }
      }, [confirming])

      React.useEffect(() => {
        if (!open) return
        const previous = document.activeElement
        const onKeyDown = (event) => {
          if (event.key === 'Escape') {
            if (busyRef.current) return
            event.preventDefault()
            event.stopPropagation()
            store.close()
            return
          }
          if (event.key !== 'Tab') return
          const dialog = dialogRef.current
          if (!dialog) return
          const focusables = Array.from(dialog.querySelectorAll(
            'button:not([disabled]), input:not([disabled]), [href], select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ))
          if (focusables.length === 0) {
            event.preventDefault()
            dialog.focus()
            return
          }
          const first = focusables[0]
          const last = focusables[focusables.length - 1]
          const active = document.activeElement
          if (!dialog.contains(active)) {
            event.preventDefault()
            ;(event.shiftKey ? last : first).focus()
            return
          }
          if (event.shiftKey && (active === first || active === dialog)) {
            event.preventDefault()
            last.focus()
          } else if (!event.shiftKey && active === last) {
            event.preventDefault()
            first.focus()
          }
        }
        document.addEventListener('keydown', onKeyDown, true)
        return () => {
          document.removeEventListener('keydown', onKeyDown, true)
          if (previous && typeof previous.focus === 'function') {
            try { previous.focus() } catch {}
          }
        }
      }, [open, store])

      React.useEffect(() => {
        if (!open) return
        const dialog = dialogRef.current
        if (!dialog) return
        if (dialog.contains(document.activeElement)) return
        const preferred = dialog.querySelector('[data-sc-focus-safe="primary"]')
          || dialog.querySelector('[data-sc-focus-safe="true"]')
        const target = preferred !== null && !preferred.hasAttribute('disabled') ? preferred : dialog
        target.focus()
      })

      if (!open) return null

      const q = query.trim().toLowerCase()
      const matchesQuery = (session) => {
        if (q.length === 0) return true
        const haystack = [
          session.title || '',
          session.cwd || '',
          session.id,
          session.workspace ? session.workspace.title : '',
          session.workspace ? session.workspace.path : '',
        ].join('\n').toLowerCase()
        return haystack.includes(q)
      }
      const visibleSessions = sessions.filter(matchesQuery)
      const deletableSessions = visibleSessions.filter(session => !session.live)
      const selectedCount = deletableSessions.filter(session => selected.has(session.id)).length
      const allDeletableSelected = deletableSessions.length > 0 && deletableSessions.every(session => selected.has(session.id))
      const target = isSingle ? sessions.find(session => session.id === snapshot.targetId) : null
      const targetLive = target !== null && target !== undefined && target.live === true
      const singleDone = isSingle && result !== null && Array.isArray(result.deleted) && result.deleted.length > 0
      const storageUnsupported = storageKind === 'unsupported'

      const close = () => {
        if (busyRef.current) return
        store.close()
      }
      const reload = () => {
        if (busyRef.current) return
        setReloadTick(value => value + 1)
      }
      const toggle = (id) => {
        if (busyRef.current) return
        setSelected((previous) => {
          const next = new Set(previous)
          if (next.has(id)) next.delete(id)
          else next.add(id)
          return next
        })
      }
      const toggleAll = () => {
        if (busyRef.current) return
        setSelected((previous) => {
          const next = new Set(previous)
          const allSelected = deletableSessions.length > 0 && deletableSessions.every(session => previous.has(session.id))
          for (const session of deletableSessions) {
            if (allSelected) next.delete(session.id)
            else next.add(session.id)
          }
          return next
        })
      }
      const onSearch = (event) => {
        setQuery(event.target.value)
        setSelected(new Set())
        setConfirming(false)
      }
      const deleteIds = async (ids) => {
        if (busyRef.current || ids.length === 0) return
        setBusy(true)
        setDeleteError('')
        setResult(null)
        setRefreshWarning(false)
        setConfirming(false)
        try {
          const value = await rpcCall(connection, 'delete', { ids })
          const deleted = value && Array.isArray(value.deleted) ? value.deleted : []
          const failed = value && Array.isArray(value.failed) ? value.failed : []
          const warnings = value && Array.isArray(value.warnings) ? value.warnings : []
          const deletedIds = new Set(deleted.map(item => item.id))
          let refreshFailed = false
          if (deletedIds.size > 0) {
            setSessions(previous => previous.filter(session => !deletedIds.has(session.id)))
            setSelected((previous) => {
              const next = new Set(previous)
              for (const id of deletedIds) next.delete(id)
              return next
            })
            try {
              await refreshSessions()
            } catch (error) {
              refreshFailed = true
              console.error('[session-cleaner] sidebar refresh failed:', error)
            }
          }
          setResult({ deleted, failed, warnings })
          if (snapshot.mode === 'manage') {
            try {
              const latest = await rpcCall(connection, 'list', {})
              if (latest && Array.isArray(latest.sessions)) {
                setSessions(latest.sessions)
                setStorageKind(typeof latest.storageKind === 'string' ? latest.storageKind : 'unknown')
              }
              setLoadState('ready')
            } catch (error) {
              refreshFailed = true
              console.error('[session-cleaner] list refresh failed:', error)
            }
          }
          if (refreshFailed) setRefreshWarning(true)
        } catch (error) {
          setDeleteError(errorText(error, tRef.current))
          try {
            const latest = await rpcCall(connection, 'list', {})
            if (latest && Array.isArray(latest.sessions)) {
              const list = latest.sessions
              setSessions(list)
              setStorageKind(typeof latest.storageKind === 'string' ? latest.storageKind : 'unknown')
              setSelected((previous) => {
                const next = new Set()
                for (const id of previous) {
                  if (list.some(session => session.id === id && !session.live)) next.add(id)
                }
                return next
              })
              setLoadState('ready')
            }
          } catch (reconcileError) {
            console.error('[session-cleaner] reconcile failed:', reconcileError)
          }
        } finally {
          setBusy(false)
        }
      }

      const singleTargetTitle = target
        ? (target.title || (target.blank ? t('dialog.blank') : t('dialog.untitled')))
        : (snapshot.targetTitle || t('dialog.untitled'))
      const titleKey = isSingle ? (singleDone ? 'dialog.successTitle' : 'dialog.deleteTitle') : 'dialog.manageTitle'
      const description = singleDone
        ? ''
        : isSingle
          ? t('dialog.singleDescription', { title: singleTargetTitle })
          : t('dialog.manageDescription')

      const announcementLines = resultLines(result, t)
      const politeAnnouncement = [
        ...announcementLines.filter(line => line.kind !== 'error').map(line => line.text),
        refreshWarning ? t('dialog.refreshFailed') : '',
      ].filter(Boolean).join(' ')
      const alertAnnouncement = [
        loadState === 'error' ? t('dialog.loadFailed', { message: loadError }) : '',
        deleteError ? t('dialog.deleteFailed', { message: deleteError }) : '',
        confirming ? t('dialog.confirmWarning', { count: selectedCount }) : '',
        ...announcementLines.filter(line => line.kind === 'error').map(line => line.text),
      ].filter(Boolean).join(' ')
      const describedBy = [
        description ? 'sc-dialog-description' : null,
        !singleDone ? 'sc-dialog-warning' : null,
        confirming && !storageUnsupported ? 'sc-confirm-warning' : null,
        storageUnsupported ? 'sc-storage-warning' : null,
      ].filter(Boolean).join(' ') || undefined

      const body = []
      if (description) {
        body.push(h('p', { key: 'description', id: 'sc-dialog-description', className: 'sc-description' }, description))
      }
      if (!singleDone) {
        body.push(h('p', { key: 'warning', id: 'sc-dialog-warning', className: 'sc-note' }, t('dialog.warning')))
      }
      if (result !== null) body.push(h(ResultBox, { key: 'result', result, t }))
      if (deleteError) {
        body.push(h('div', { key: 'delete-error', className: 'sc-error' },
          t('dialog.deleteFailed', { message: deleteError })))
      }
      if (refreshWarning) {
        body.push(h('p', { key: 'refresh-warning', className: 'sc-note sc-live-note' }, t('dialog.refreshFailed')))
      }
      if (storageUnsupported) {
        body.push(h('div', { key: 'storage-warning', id: 'sc-storage-warning', className: 'sc-error' },
          t('dialog.storageUnsupported')))
      }

      if (loadState === 'loading') {
        body.push(h('div', { key: 'loading', className: 'sc-empty' }, t('dialog.loading')))
      } else if (loadState === 'error') {
        body.push(h('div', { key: 'load-error', className: 'sc-error' },
          t('dialog.loadFailed', { message: loadError })))
        body.push(h('button', {
          key: 'retry',
          type: 'button',
          className: 'sc-btn sc-btn-ghost',
          disabled: busy,
          onClick: reload,
        }, t('dialog.retry')))
      } else if (loadState === 'ready') {
        if (isSingle) {
          if (!singleDone) {
            if (target) {
              body.push(h('div', { key: 'target', className: 'sc-target' },
                h(SessionInfo, { session: target, t, formatTime })))
              if (targetLive) {
                body.push(h('p', { key: 'live-note', className: 'sc-note sc-live-note' }, t('dialog.inUseHint')))
              }
            } else if (result === null) {
              body.push(h('div', { key: 'not-found', className: 'sc-empty' }, t('dialog.notFound')))
            }
            body.push(h('button', {
              key: 'manage-all',
              type: 'button',
              className: 'sc-link',
              disabled: busy,
              onClick: () => { if (!busyRef.current) store.open('manage') },
            }, t('dialog.manageAll')))
          }
        } else if (!storageUnsupported) {
          body.push(h('div', { key: 'toolbar', className: 'sc-toolbar' },
            h('input', {
              type: 'search',
              className: 'sc-search',
              value: query,
              placeholder: t('dialog.searchPlaceholder'),
              'aria-label': t('dialog.searchPlaceholder'),
              disabled: busy,
              onChange: onSearch,
            }),
            h('button', {
              type: 'button',
              className: 'sc-btn sc-btn-ghost',
              disabled: busy,
              onClick: reload,
            }, t('dialog.refresh'))))
          if (confirming) {
            body.push(h('div', { key: 'confirm', id: 'sc-confirm-warning', className: 'sc-error' },
              t('dialog.confirmWarning', { count: selectedCount })))
          }
          body.push(h('div', { key: 'selectbar', className: 'sc-selectbar' },
            h('label', null,
              h('input', {
                type: 'checkbox',
                ref: (input) => { if (input) input.indeterminate = selectedCount > 0 && !allDeletableSelected },
                checked: allDeletableSelected,
                disabled: deletableSessions.length === 0 || busy,
                'aria-label': t('dialog.selectAll'),
                onChange: toggleAll,
              }),
              h('span', null, t('dialog.selectAll'))),
            h('span', null, t('dialog.selectedCount', { count: selectedCount }) + ' · ' + t('dialog.deletableCount', { count: deletableSessions.length }))))
          if (sessions.length === 0) {
            body.push(h('div', { key: 'empty', className: 'sc-empty' }, t('dialog.empty')))
          } else if (visibleSessions.length === 0) {
            body.push(h('div', { key: 'no-match', className: 'sc-empty' }, t('dialog.noMatch')))
          } else {
            body.push(h('div', { key: 'list', className: 'sc-list', role: 'group', 'aria-label': t('dialog.manageTitle') },
              visibleSessions.map(session => h(SessionRow, {
                key: session.id,
                session,
                t,
                formatTime,
                checked: selected.has(session.id),
                disabled: busy,
                onToggle: toggle,
              }))))
          }
        }
      }

      const progress = busy
        ? h('div', { className: 'sc-progress-wrap' },
          h('div', { className: 'sc-progress', role: 'progressbar', 'aria-label': t('dialog.deleting') }))
        : null

      const footerButtons = []
      const makeButton = (key, label, variant, onClick, disabled, focusSafe) => h('button', {
        key,
        type: 'button',
        className: 'sc-btn sc-btn-' + variant,
        disabled,
        onClick,
        ...(focusSafe ? { 'data-sc-focus-safe': focusSafe } : {}),
      }, label)

      if (isSingle) {
        if (singleDone) {
          footerButtons.push(makeButton('close', t('dialog.close'), 'ghost', close, false))
        } else {
          footerButtons.push(makeButton('cancel', t('dialog.cancel'), 'ghost', close, busy))
          const canDelete = !busy && loadState === 'ready' && target !== null && target !== undefined
            && !targetLive && !storageUnsupported
          footerButtons.push(makeButton(
            'delete-one',
            busy ? t('dialog.deleting') : t('dialog.deleteOne'),
            'danger',
            () => { if (target) void deleteIds([target.id]) },
            !canDelete,
          ))
        }
      } else if (confirming) {
        footerButtons.push(makeButton('back', t('dialog.back'), 'ghost', () => { setConfirming(false) }, busy, 'primary'))
        footerButtons.push(makeButton(
          'confirm',
          busy ? t('dialog.deleting') : t('dialog.confirmDelete', { count: selectedCount }),
          'danger',
          () => { void deleteIds(deletableSessions.filter(session => selected.has(session.id)).map(session => session.id)) },
          busy || selectedCount === 0 || !confirmReady,
        ))
      } else {
        footerButtons.push(makeButton('close', t('dialog.close'), 'ghost', close, busy))
        footerButtons.push(makeButton(
          'delete-selected',
          busy ? t('dialog.deleting') : t('dialog.deleteSelected', { count: selectedCount }),
          'danger',
          () => { setConfirming(true) },
          busy || selectedCount === 0 || loadState !== 'ready' || storageUnsupported,
        ))
      }

      const dialog = h('div', {
        ref: dialogRef,
        className: 'sc-dialog' + (isSingle ? ' sc-dialog-sm' : ''),
        role: 'dialog',
        'aria-modal': 'true',
        'aria-labelledby': 'sc-dialog-title',
        ...(describedBy ? { 'aria-describedby': describedBy } : {}),
        tabIndex: -1,
      },
      h('div', { className: 'sc-sr-only', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' }, politeAnnouncement),
      h('div', { className: 'sc-sr-only', role: 'alert', 'aria-live': 'assertive', 'aria-atomic': 'true' }, alertAnnouncement),
      h('div', { className: 'sc-header' },
        h('h2', { id: 'sc-dialog-title', className: 'sc-title' }, t(titleKey)),
        h('button', {
          type: 'button',
          className: 'sc-close',
          'aria-label': t('dialog.close'),
          'data-sc-focus-safe': 'true',
          disabled: busy,
          onClick: close,
        }, h('span', { 'aria-hidden': true }, '×'))),
      h('div', { className: 'sc-body' }, body),
      progress,
      h('div', { className: 'sc-footer' }, footerButtons))

      const content = h(React.Fragment, null,
        h('style', { key: 'style' }, CSS),
        h('div', { key: 'overlay', className: 'sc-overlay-root' },
          h('div', {
            className: 'sc-mask',
            'aria-hidden': true,
            onMouseDown: () => { if (!busyRef.current) store.close() },
          }),
          dialog))
      return Portal ? h(Portal, null, content) : content
    }

    return {
      inject: ['slots', 'locale', 'connection', 'sessions', 'contextMenus'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { en: EN, zh: ZH }), 'session-cleaner: labels')
        const t = ctx.locale.bind(NS)
        const connection = ctx.get('connection')
        const sessions = ctx.get('sessions')
        const store = createDialogStore()
        const formatTime = value => formatTimeValue(value, ctx.locale.getSnapshot().active)

        ctx.slots.inject('contextMenu.icon', () => ctx.slots.register({
          name: 'contextMenu.icon',
          key: 'sessionCleaner.trash',
        }, TrashIcon))
        ctx.slots.inject('contextMenu.icon', () => ctx.slots.register({
          name: 'contextMenu.icon',
          key: 'sessionCleaner.clean',
        }, CleanIcon))

        ctx.effect(() => ctx.contextMenus.register({
          id: 'sessionCleaner.deleteSession',
          target: 'session',
          order: 700,
          observe: () => [ctx.locale],
          resolve: target => [{
            id: 'delete-session',
            label: t('menu.delete'),
            icon: { key: 'sessionCleaner.trash' },
            danger: true,
            separatorBefore: true,
            afterContent: true,
            run: () => { store.open('single', { id: target.sessionId, title: target.displayTitle }) },
          }],
        }), 'session-cleaner: session menu')

        ctx.effect(() => ctx.contextMenus.register({
          id: 'sessionCleaner.manageFromSession',
          target: 'session',
          order: 650,
          observe: () => [ctx.locale],
          resolve: () => [{
            id: 'manage-sessions-from-session',
            label: t('menu.manage'),
            icon: { key: 'sessionCleaner.clean' },
            afterContent: true,
            run: () => { store.open('manage') },
          }],
        }), 'session-cleaner: session manage menu')

        ctx.effect(() => ctx.contextMenus.register({
          id: 'sessionCleaner.manageSessions',
          target: 'workspace',
          order: 260,
          observe: () => [ctx.locale],
          resolve: () => [{
            id: 'manage-sessions',
            label: t('menu.manage'),
            icon: { key: 'sessionCleaner.clean' },
            run: () => { store.open('manage') },
          }],
        }), 'session-cleaner: workspace menu')

        ctx.slots.inject('shell.overlay', () => ctx.slots.register({
          name: 'shell.overlay',
          id: 'session-cleaner.modal',
          order: 900,
          locale: NS,
          inject: () => ({
            store,
            connection,
            refreshSessions: () => sessions.refresh(),
            formatTime,
          }),
        }, CleanerDialog))
      },
    }
  },
})
