// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 nirholas (https://github.com/nirholas/xspace-agent)

import { describe, it, expect, vi, afterEach } from 'vitest'
import * as fs from 'fs'
import * as os from 'os'
import * as path from 'path'
import { MemoryStore } from '../../../src/memory/store'
import { TranslationService } from '../../../src/translation/service'

vi.mock('../../../src/observability/logger', () => ({
  getAppLogger: () => ({ info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() }),
}))

vi.mock('../../../src/translation/providers', () => ({
  createTranslationProvider: () => ({
    name: 'mock',
    maxCharacters: 50_000,
    costPerCharacter: 0,
    translate: vi.fn(),
    detectLanguage: vi.fn(),
    supportedLanguages: () => ['en'],
    checkHealth: vi.fn().mockResolvedValue({ ok: true, latencyMs: 1 }),
  }),
}))

describe('record ids come from the CSPRNG', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('memory ids never touch Math.random and carry 48 bits of crypto entropy', async () => {
    vi.spyOn(Math, 'random').mockImplementation(() => {
      throw new Error('Math.random must not be used for identifiers')
    })
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mem-ids-'))
    try {
      const store = new MemoryStore(dir)
      const a = await store.addMemory({ type: 'episodic', content: 'first' })
      const b = await store.addMemory({ type: 'episodic', content: 'second' })
      expect(a.id).toMatch(/^mem_\d+_[0-9a-f]{12}$/)
      expect(b.id).not.toBe(a.id)
    } finally {
      fs.rmSync(dir, { recursive: true, force: true })
    }
  })

  it('glossary ids never touch Math.random and carry 48 bits of crypto entropy', async () => {
    vi.spyOn(Math, 'random').mockImplementation(() => {
      throw new Error('Math.random must not be used for identifiers')
    })
    const service = new TranslationService({
      enabled: true,
      agentPrimaryLanguage: 'en',
      supportedLanguages: '*',
      autoDetect: true,
      translationProvider: 'deepl',
      apiKey: 'test-key',
      fallbackLanguage: 'en',
    })
    const a = await service.createGlossary('org-1', 'one', [])
    const b = await service.createGlossary('org-1', 'two', [])
    expect(a.id).toMatch(/^glossary_\d+_[0-9a-f]{12}$/)
    expect(b.id).not.toBe(a.id)
  })
})
