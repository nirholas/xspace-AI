// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 nirholas

import { PublicKey, SystemProgram, TransactionInstruction } from '@solana/web3.js'

/**
 * Minimal SPL Token builders for the two instructions the Phantom x402 flow needs.
 *
 * These replace `@solana/spl-token`, whose `buffer-layout-utils` dependency pulls in
 * `bigint-buffer` (GHSA-3gc7-fjrx-p6mg, no patched release). Only instruction
 * encoding is needed here, so the layouts are written directly against web3.js.
 */

export const TOKEN_PROGRAM_ID = new PublicKey('TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA')
export const ASSOCIATED_TOKEN_PROGRAM_ID = new PublicKey(
  'ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL',
)

const TRANSFER_CHECKED_TAG = 12
const U64_MAX = (1n << 64n) - 1n

/** Derive the associated token account address for an owner and mint. */
export function getAssociatedTokenAddress(mint: PublicKey, owner: PublicKey): Promise<PublicKey> {
  const [address] = PublicKey.findProgramAddressSync(
    [owner.toBuffer(), TOKEN_PROGRAM_ID.toBuffer(), mint.toBuffer()],
    ASSOCIATED_TOKEN_PROGRAM_ID,
  )
  return Promise.resolve(address)
}

/** Instruction that creates `associatedToken` for `owner`, funded by `payer`. */
export function createAssociatedTokenAccountInstruction(
  payer: PublicKey,
  associatedToken: PublicKey,
  owner: PublicKey,
  mint: PublicKey,
): TransactionInstruction {
  return new TransactionInstruction({
    programId: ASSOCIATED_TOKEN_PROGRAM_ID,
    keys: [
      { pubkey: payer, isSigner: true, isWritable: true },
      { pubkey: associatedToken, isSigner: false, isWritable: true },
      { pubkey: owner, isSigner: false, isWritable: false },
      { pubkey: mint, isSigner: false, isWritable: false },
      { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
      { pubkey: TOKEN_PROGRAM_ID, isSigner: false, isWritable: false },
    ],
    data: Buffer.alloc(0),
  })
}

/** TransferChecked: moves `amount` base units and asserts the mint's `decimals`. */
export function createTransferCheckedInstruction(
  source: PublicKey,
  mint: PublicKey,
  destination: PublicKey,
  owner: PublicKey,
  amount: bigint,
  decimals: number,
): TransactionInstruction {
  if (amount < 0n || amount > U64_MAX) throw new RangeError('amount does not fit in a u64')
  if (!Number.isInteger(decimals) || decimals < 0 || decimals > 255) {
    throw new RangeError('decimals must be an integer from 0 to 255')
  }
  const data = Buffer.alloc(10)
  data.writeUInt8(TRANSFER_CHECKED_TAG, 0)
  data.writeBigUInt64LE(amount, 1)
  data.writeUInt8(decimals, 9)
  return new TransactionInstruction({
    programId: TOKEN_PROGRAM_ID,
    keys: [
      { pubkey: source, isSigner: false, isWritable: true },
      { pubkey: mint, isSigner: false, isWritable: false },
      { pubkey: destination, isSigner: false, isWritable: true },
      { pubkey: owner, isSigner: true, isWritable: false },
    ],
    data,
  })
}
