// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 nirholas

import { PublicKey, type TransactionInstruction } from '@solana/web3.js'
import { describe, expect, it } from 'vitest'
import {
  ASSOCIATED_TOKEN_PROGRAM_ID,
  TOKEN_PROGRAM_ID,
  createAssociatedTokenAccountInstruction,
  createTransferCheckedInstruction,
  getAssociatedTokenAddress,
} from '../src/wallet/spl'
import fixtures from './spl-fixtures.json'

// Fixtures were generated once from @solana/spl-token@0.4.15 (see the file's
// `source` field). They pin the exact bytes, accounts and flags the removed
// dependency produced. The same functions were also run against Solana devnet
// for both the create-ATA and TransferChecked paths.

const flatten = (ix: TransactionInstruction) => ({
  programId: ix.programId.toBase58(),
  data: Buffer.from(ix.data).toString('hex'),
  keys: ix.keys.map((k) => [k.pubkey.toBase58(), k.isSigner, k.isWritable]),
})

describe('spl.ts matches @solana/spl-token 0.4.15', () => {
  it('uses the canonical program ids', () => {
    expect(TOKEN_PROGRAM_ID.toBase58()).toBe('TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA')
    expect(ASSOCIATED_TOKEN_PROGRAM_ID.toBase58()).toBe('ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL')
  })

  for (const [i, c] of fixtures.cases.entries()) {
    const [mint, owner, payer, source, ata] = [c.mint, c.owner, c.payer, c.source, c.ata].map(
      (a) => new PublicKey(a),
    )
    it(`case ${i}: derives the associated token address`, async () => {
      expect((await getAssociatedTokenAddress(mint, owner)).toBase58()).toBe(c.ata)
    })
    it(`case ${i}: builds create-ATA identically`, () => {
      expect(flatten(createAssociatedTokenAccountInstruction(payer, ata, owner, mint))).toEqual(
        c.createAta,
      )
    })
    it(`case ${i}: builds TransferChecked identically (amount ${c.amount}, decimals ${c.decimals})`, () => {
      const ix = createTransferCheckedInstruction(source, mint, ata, payer, BigInt(c.amount), c.decimals)
      expect(flatten(ix)).toEqual(c.transferChecked)
    })
  }

  it('rejects amounts outside u64 and invalid decimals', () => {
    const k = new PublicKey(fixtures.cases[0]!.mint)
    expect(() => createTransferCheckedInstruction(k, k, k, k, -1n, 6)).toThrow(RangeError)
    expect(() => createTransferCheckedInstruction(k, k, k, k, 2n ** 64n, 6)).toThrow(RangeError)
    expect(() => createTransferCheckedInstruction(k, k, k, k, 1n, 256)).toThrow(RangeError)
    expect(() => createTransferCheckedInstruction(k, k, k, k, 1n, 1.5)).toThrow(RangeError)
  })
})
