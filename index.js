/** Host half of the session cleaner: list and permanently delete DSH session logs. */

import { parseDeleteIds, removeSessionDirectory } from './cleaner.js'

const CHANNEL = '/session-cleaner'

/** Services required before the authenticated RPC channel can be registered. */
export const inject = [
  'connection',
  'webServer',
  'sessionPersistence',
  'workspaceRegistry',
  'sessions',
  'sessionController',
]

const KNOWN_FAILURE_CODES = new Set([
  'session-in-use',
  'hidden-child-in-use',
  'storage-unsupported',
  'path-unsafe',
  'reference-cleanup-failed',
])

function messageOf(error) {
  return error instanceof Error ? error.message : String(error)
}

function failureCodeOf(error) {
  if (error !== null && typeof error === 'object' && KNOWN_FAILURE_CODES.has(error.code)) {
    return error.code
  }
  return 'delete-failed'
}

function rpcFailure(code, message) {
  return { ok: false, error: { code, message, details: {} } }
}

function summaryTitle(summary) {
  const value = summary?.projections?.values?.title
  return typeof value === 'string' && value.length > 0 ? value : null
}

/** All hidden subagent/side sessions below one session, without following cycles. */
function collectHiddenDescendantIds(rootId, childrenByParent) {
  const result = []
  const seen = new Set([rootId])
  const stack = [...(childrenByParent.get(rootId) ?? [])]
  while (stack.length > 0) {
    const id = stack.pop()
    if (seen.has(id)) continue
    seen.add(id)
    result.push(id)
    const children = childrenByParent.get(id)
    if (children !== undefined) stack.push(...children)
  }
  return result
}

/** List ordinary visible conversations with the state the cleanup dialog needs. */
async function collectSessions(ctx, signal) {
  const [listResult, snapshots] = await Promise.all([
    ctx.sessionController.list({}, signal),
    ctx.sessionPersistence.list({ signal }),
  ])
  const snapshotsById = new Map()
  for (const snapshot of snapshots) {
    snapshotsById.set(String(snapshot.header.id), snapshot)
  }
  const workspaceBySession = new Map()
  for (const workspace of ctx.workspaceRegistry.list()) {
    const view = { id: String(workspace.id), title: workspace.title, path: workspace.path }
    for (const sessionId of workspace.sessionIds) {
      workspaceBySession.set(String(sessionId), view)
    }
  }
  const archived = new Set(ctx.workspaceRegistry.archivedSessionIds.map(String))
  const pinned = new Set(ctx.workspaceRegistry.pinnedSessionIds.map(String))
  const live = new Set(ctx.sessions.list().map(session => String(session.id)))
  const agents = ctx.get('agents')
  if (agents !== undefined) {
    for (const agent of agents.list()) live.add(String(agent.id))
  }

  const sessions = []
  for (const summary of Array.isArray(listResult.items) ? listResult.items : []) {
    if (summary.origin === 'subagent' || summary.origin === 'side') continue
    if (typeof summary.cwd !== 'string' || summary.cwd.length === 0) continue
    const id = String(summary.sessionId)
    const snapshot = snapshotsById.get(id)
    sessions.push({
      id,
      title: summaryTitle(summary),
      cwd: summary.cwd,
      updatedAt: typeof summary.updatedAt === 'number' ? summary.updatedAt : 0,
      createdAt: typeof snapshot?.header?.createdAt === 'number' ? snapshot.header.createdAt : 0,
      blank: summary.blank === true,
      running: summary.running === true,
      agentAvailable: summary.agentAvailable === true,
      live: live.has(id),
      archived: archived.has(id),
      pinned: pinned.has(id),
      workspace: workspaceBySession.get(id) ?? null,
      sizeBytes: typeof snapshot?.sizeBytes === 'number' ? snapshot.sizeBytes : null,
      origin: summary.origin ?? null,
      parentSessionId: summary.parentSessionId === undefined ? null : String(summary.parentSessionId),
    })
  }
  sessions.sort((left, right) => right.updatedAt - left.updatedAt || left.id.localeCompare(right.id))
  let storageKind = 'unknown'
  if (snapshots.length > 0) {
    storageKind = snapshots.some(snapshot => snapshot.location?.kind === 'jsonl') ? 'jsonl' : 'unsupported'
  }
  return { sessions, storageKind }
}

/** Remove archive, pin, and workspace-accounting references after the log is gone. */
async function cleanupReferences(ctx, sessionId, title, outcome) {
  const addWarning = (code, message) => {
    outcome.warnings.push({ id: sessionId, title: title ?? null, code, message })
  }
  try {
    await ctx.workspaceRegistry.unarchiveSession(sessionId)
  } catch (error) {
    addWarning('reference-cleanup-failed', messageOf(error))
  }
  try {
    await ctx.workspaceRegistry.unpinSession(sessionId)
  } catch (error) {
    addWarning('reference-cleanup-failed', messageOf(error))
  }
  for (const workspace of ctx.workspaceRegistry.list()) {
    try {
      if (workspace.sessionIds.includes(sessionId)) {
        await workspace.detachSession(sessionId)
      }
    } catch (error) {
      addWarning('reference-cleanup-failed', messageOf(error))
    }
  }
}

/** Delete the requested sessions and the hidden subagent/side descendants of each. */
async function deleteMany(ctx, ids, signal) {
  const [listResult, snapshots] = await Promise.all([
    ctx.sessionController.list({}, signal),
    ctx.sessionPersistence.list({ signal }),
  ])
  const summaries = new Map()
  for (const summary of Array.isArray(listResult.items) ? listResult.items : []) {
    summaries.set(String(summary.sessionId), summary)
  }
  const snapshotsById = new Map()
  for (const snapshot of snapshots) {
    snapshotsById.set(String(snapshot.header.id), snapshot)
  }
  const childrenByParent = new Map()
  for (const snapshot of snapshots) {
    const header = snapshot.header
    if ((header.origin === 'subagent' || header.origin === 'side') && header.parentSession !== undefined) {
      const parent = String(header.parentSession)
      const child = String(header.id)
      const children = childrenByParent.get(parent)
      if (children === undefined) childrenByParent.set(parent, [child])
      else children.push(child)
    }
  }
  const live = new Set(ctx.sessions.list().map(session => String(session.id)))
  const agents = ctx.get('agents')
  if (agents !== undefined) {
    for (const agent of agents.list()) live.add(String(agent.id))
  }

  const outcome = { deleted: [], failed: [], warnings: [] }
  const processed = new Set()
  const titleOf = id => summaryTitle(summaries.get(id))
  const addWarning = (id, title, code, message) => {
    outcome.warnings.push({ id, title: title ?? null, code, message })
  }
  const cleanup = (id, title) => cleanupReferences(ctx, id, title, outcome)

  const removeHiddenDescendants = async (parentId, signal) => {
    let removed = 0
    for (const childId of childrenByParent.get(parentId) ?? []) {
      if (processed.has(childId)) continue
      const childTitle = titleOf(childId)
      if (live.has(childId)) {
        addWarning(childId, childTitle, 'hidden-child-in-use', 'a hidden child session is still in use and was kept')
        processed.add(childId)
        continue
      }
      const childSnapshot = snapshotsById.get(childId)
      if (childSnapshot === undefined) {
        processed.add(childId)
        continue
      }
      processed.add(childId)
      try {
        signal.throwIfAborted()
        await removeSessionDirectory(childSnapshot)
        await cleanup(childId, childTitle)
        removed += 1
        removed += await removeHiddenDescendants(childId, signal)
      } catch (error) {
        if (signal.aborted) throw error
        addWarning(childId, childTitle, failureCodeOf(error), messageOf(error))
      }
    }
    return removed
  }

  for (const id of ids) {
    signal.throwIfAborted()
    if (processed.has(id)) continue
    const title = titleOf(id)
    if (live.has(id)) {
      outcome.failed.push({
        id,
        title: title ?? null,
        code: 'session-in-use',
        message: 'session is still in use; restart DeepSeek Harness before deleting it',
      })
      processed.add(id)
      continue
    }
    const hiddenDescendants = collectHiddenDescendantIds(id, childrenByParent)
    if (hiddenDescendants.some(childId => live.has(childId))) {
      outcome.failed.push({
        id,
        title: title ?? null,
        code: 'hidden-child-in-use',
        message: 'a hidden subagent or side conversation under this session is still in use',
      })
      processed.add(id)
      continue
    }
    const snapshot = snapshotsById.get(id)
    let info = { files: 0, bytes: 0 }
    let alreadyGone = false
    if (snapshot !== undefined) {
      try {
        signal.throwIfAborted()
        info = await removeSessionDirectory(snapshot)
      } catch (error) {
        if (signal.aborted) throw error
        outcome.failed.push({
          id,
          title: title ?? null,
          code: failureCodeOf(error),
          message: messageOf(error),
        })
        continue
      }
    } else {
      alreadyGone = true
    }
    processed.add(id)
    await cleanup(id, title)
    let hiddenChildren = 0
    try {
      hiddenChildren = await removeHiddenDescendants(id, signal)
    } catch (error) {
      if (signal.aborted) throw error
      addWarning(id, title, failureCodeOf(error), messageOf(error))
    }
    outcome.deleted.push({
      id,
      title: title ?? null,
      hiddenChildren,
      files: info.files,
      bytes: info.bytes,
      alreadyGone,
    })
  }
  return outcome
}

/** Register the owner-only RPC channel and serialize deletions. */
function registerSessionCleaner(ctx) {
  let tail = Promise.resolve()
  const enqueue = (operation) => {
    const run = tail.then(operation, operation)
    tail = run.then(() => undefined, () => undefined)
    return run
  }
  ctx.effect(() => async () => {
    await tail
  }, 'session-cleaner: drain pending deletes')

  ctx.connection.rpc.handle(CHANNEL, async (method, payload, signal, peer) => {
    if (peer.principal.kind !== 'owner') {
      return rpcFailure('session-cleaner/forbidden', 'session cleaner requires owner access')
    }
    if (method === 'list') {
      try {
        signal.throwIfAborted()
        return { ok: true, value: await collectSessions(ctx, signal) }
      } catch (error) {
        if (signal.aborted) throw error
        return rpcFailure('session-cleaner/list-failed', messageOf(error))
      }
    }
    if (method === 'delete') {
      let ids
      try {
        ids = parseDeleteIds(payload)
      } catch (error) {
        return rpcFailure(error.code ?? 'session-cleaner/invalid-request', messageOf(error))
      }
      try {
        signal.throwIfAborted()
        const value = await enqueue(async () => {
          signal.throwIfAborted()
          return await deleteMany(ctx, ids, signal)
        })
        return { ok: true, value }
      } catch (error) {
        if (signal.aborted) throw error
        return rpcFailure('session-cleaner/delete-failed', messageOf(error))
      }
    }
    return rpcFailure('session-cleaner/unknown-method', `unknown session cleaner method "${method}"`)
  })
}

/** Activate the Host half; the Client half contributes the sidebar UI. */
export function apply(ctx) {
  registerSessionCleaner(ctx)
}
