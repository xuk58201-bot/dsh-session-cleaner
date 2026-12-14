/** Artifact-level helpers for deleting one JSONL session owned by DSH. */

import { readdir, rm, stat } from 'node:fs/promises'
import path from 'node:path'

const SESSION_ARTIFACT = /^session(?:\.v\d+)?\.jsonl(?:\.zstd)?$/

/** Create an Error carrying a stable code the RPC layer can report. */
export function failure(code, message) {
  const error = new Error(message)
  error.code = code
  return error
}

/**
 * Encode one Session id exactly as the JSONL backend names its session directory.
 * Kept in sync with `encodeSegment` in @deepseek-ai/dsh-session-persistence-jsonl.
 */
export function encodeSegment(raw) {
  if (raw.length === 0) throw new Error('cannot encode an empty path segment')
  if (raw === '.') return '~002E'
  if (raw === '..') return '~002E~002E'
  let out = ''
  for (let index = 0; index < raw.length; index++) {
    const code = raw.charCodeAt(index)
    const char = String.fromCharCode(code)
    if (char !== '~' && /^[A-Za-z0-9._-]$/.test(char)) {
      out += char
    } else {
      out += '~' + code.toString(16).toUpperCase().padStart(4, '0')
    }
  }
  return out
}

/** Validate the RPC payload for a permanent deletion request and deduplicate its ids. */
export function parseDeleteIds(payload) {
  if (payload === null || typeof payload !== 'object') {
    throw failure('session-cleaner/invalid-request', 'request must be an object')
  }
  const raw = payload.ids
  if (!Array.isArray(raw) || raw.length === 0) {
    throw failure('session-cleaner/invalid-request', 'ids must be a non-empty array')
  }
  if (raw.length > 1000) {
    throw failure('session-cleaner/invalid-request', 'at most 1000 sessions can be deleted at once')
  }
  const ids = []
  const seen = new Set()
  for (const value of raw) {
    if (typeof value !== 'string' || value.length === 0) {
      throw failure('session-cleaner/invalid-request', 'each id must be a non-empty string')
    }
    if (!seen.has(value)) {
      seen.add(value)
      ids.push(value)
    }
  }
  return ids
}

/**
 * Remove the complete session-owned directory for one JSONL snapshot.
 * The snapshot comes from the mounted persistence service and is verified against
 * the documented directory layout before anything is removed.
 */
export async function removeSessionDirectory(snapshot) {
  const id = String(snapshot.header.id)
  const location = snapshot.location
  if (location === undefined || location.kind !== 'jsonl') {
    throw failure('storage-unsupported', 'this plugin only deletes JSONL session log files')
  }
  const file = path.resolve(location.path)
  if (!SESSION_ARTIFACT.test(path.basename(file))) {
    throw failure('path-unsafe', `refusing to delete unexpected session artifact "${file}"`)
  }
  const directory = path.dirname(file)
  if (path.basename(directory) !== encodeSegment(id)) {
    throw failure('path-unsafe', `session directory does not match its id: "${directory}"`)
  }
  if (path.dirname(directory) === directory) {
    throw failure('path-unsafe', 'refusing to delete a filesystem root')
  }
  let entries
  try {
    entries = await readdir(directory, { withFileTypes: true })
  } catch (error) {
    if (error !== null && typeof error === 'object' && error.code === 'ENOENT') {
      return { files: 0, bytes: 0 }
    }
    throw error
  }
  let files = 0
  let bytes = 0
  for (const entry of entries) {
    if (!entry.isFile()) continue
    files += 1
    try {
      const info = await stat(path.join(directory, entry.name))
      bytes += info.size
    } catch (error) {
      if (!(error !== null && typeof error === 'object' && error.code === 'ENOENT')) throw error
    }
  }
  await rm(directory, { recursive: true, force: true })
  return { files, bytes }
}
