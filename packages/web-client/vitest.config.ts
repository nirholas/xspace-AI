// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 nirholas

import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: { environment: 'node', include: ['test/**/*.test.ts'] },
})
