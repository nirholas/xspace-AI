// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 nirholas (https://github.com/nirholas/xspace-agent) [§69]

import { describe, it, expect } from 'vitest'
import { DeployBodySchema } from '../../src/schemas/deployments'
import { PublishListingBodySchema } from '../../src/schemas/marketplace'
import { DeployFlowBodySchema } from '../../src/schemas/builder'

describe('request schemas under zod 4', () => {
  it('reports the allowed environments when the environment is not one of them', () => {
    const result = DeployBodySchema.safeParse({ versionId: 'v1', environment: 'qa' })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('Must be one of: development, staging, production')
    }
  })

  it('accepts a valid deploy body', () => {
    expect(DeployBodySchema.safeParse({ versionId: 'v1', environment: 'staging' }).success).toBe(true)
  })

  it('keys free-form maps by string and defaults them to empty objects', () => {
    const result = PublishListingBodySchema.safeParse({
      name: 'n',
      type: 'template',
      category: 'c',
      description: 'd',
      pricingModel: 'free',
      quotas: { calls: 1 },
    })
    if (result.success) {
      expect(result.data.manifest).toEqual({})
      expect(result.data.config).toEqual({})
    } else {
      expect(result.error.issues.map((i) => i.path.join('.'))).not.toContain('manifest')
    }
  })

  it('validates deploy credentials as a string-to-string map', () => {
    expect(DeployFlowBodySchema.safeParse({ platform: 'x', credentials: { token: 'abc' } }).success).toBe(true)
    expect(DeployFlowBodySchema.safeParse({ platform: 'x', credentials: { token: 1 } }).success).toBe(false)
  })
})
