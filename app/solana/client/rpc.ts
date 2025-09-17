import BN from "bn.js";
import {
  AnchorProvider,
  IdlAccounts,
  Program,
  web3,
} from "@coral-xyz/anchor";
import { MethodsBuilder } from "@coral-xyz/anchor/dist/cjs/program/namespace/methods";
import { TokenDepositCampaign } from "../../../target/types/token_deposit_campaign";
import idl from "../../../target/idl/token_deposit_campaign.json";
import * as pda from "./pda";

import { CslSplToken } from "../../target/types/csl_spl_token";
import idlCslSplToken from "../../target/idl/csl_spl_token.json";

import { CslSplAssocToken } from "../../target/types/csl_spl_assoc_token";
import idlCslSplAssocToken from "../../target/idl/csl_spl_assoc_token.json";



let _program: Program<TokenDepositCampaign>;
let _programCslSplToken: Program<CslSplToken>;
let _programCslSplAssocToken: Program<CslSplAssocToken>;


export const initializeClient = (
    programId: web3.PublicKey,
    anchorProvider = AnchorProvider.env(),
) => {
    _program = new Program<TokenDepositCampaign>(
        idl as TokenDepositCampaign,
        anchorProvider,
    );

    _programCslSplToken = new Program<CslSplToken>(
        idlCslSplToken as never,
        new web3.PublicKey("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"),
        anchorProvider,
    );
    _programCslSplAssocToken = new Program<CslSplAssocToken>(
        idlCslSplAssocToken as never,
        new web3.PublicKey("ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL"),
        anchorProvider,
    );

};

export type CreateCampaignArgs = {
  feePayer: web3.PublicKey;
  admin: web3.PublicKey;
  campaignId: bigint;
  startTs: bigint;
  endTs: bigint;
  allowedMints: web3.PublicKey[];
};

/**
 * ### Returns a {@link MethodsBuilder}
 * Creates a new campaign with specified parameters
 *
 * Accounts:
 * 0. `[writable, signer]` fee_payer: {@link PublicKey} 
 * 1. `[writable]` campaign: {@link Campaign} The campaign account to be created
 * 2. `[signer]` admin: {@link PublicKey} The admin account that will manage this campaign
 * 3. `[]` system_program: {@link PublicKey} Auto-generated, for account initialization
 *
 * Data:
 * - campaign_id: {@link BigInt} Unique identifier for this campaign
 * - start_ts: {@link BigInt} UNIX timestamp when deposits can begin
 * - end_ts: {@link BigInt} UNIX timestamp when deposits must end
 * - allowed_mints: {@link PublicKey[]} List of SPL token mints that can be deposited
 */
export const createCampaignBuilder = (
	args: CreateCampaignArgs,
	remainingAccounts: Array<web3.AccountMeta> = [],
): MethodsBuilder<TokenDepositCampaign, never> => {
    const [campaignPubkey] = pda.deriveCampaignPDA({
        admin: args.admin,
        campaignId: args.campaignId,
    }, _program.programId);

  return _program
    .methods
    .createCampaign(
      new BN(args.campaignId.toString()),
      new BN(args.startTs.toString()),
      new BN(args.endTs.toString()),
      args.allowedMints,
    )
    .accountsStrict({
      feePayer: args.feePayer,
      campaign: campaignPubkey,
      admin: args.admin,
      systemProgram: new web3.PublicKey("11111111111111111111111111111111"),
    })
    .remainingAccounts(remainingAccounts);
};

/**
 * ### Returns a {@link web3.TransactionInstruction}
 * Creates a new campaign with specified parameters
 *
 * Accounts:
 * 0. `[writable, signer]` fee_payer: {@link PublicKey} 
 * 1. `[writable]` campaign: {@link Campaign} The campaign account to be created
 * 2. `[signer]` admin: {@link PublicKey} The admin account that will manage this campaign
 * 3. `[]` system_program: {@link PublicKey} Auto-generated, for account initialization
 *
 * Data:
 * - campaign_id: {@link BigInt} Unique identifier for this campaign
 * - start_ts: {@link BigInt} UNIX timestamp when deposits can begin
 * - end_ts: {@link BigInt} UNIX timestamp when deposits must end
 * - allowed_mints: {@link PublicKey[]} List of SPL token mints that can be deposited
 */
export const createCampaign = (
	args: CreateCampaignArgs,
	remainingAccounts: Array<web3.AccountMeta> = [],
): Promise<web3.TransactionInstruction> =>
    createCampaignBuilder(args, remainingAccounts).instruction();

/**
 * ### Returns a {@link web3.TransactionSignature}
 * Creates a new campaign with specified parameters
 *
 * Accounts:
 * 0. `[writable, signer]` fee_payer: {@link PublicKey} 
 * 1. `[writable]` campaign: {@link Campaign} The campaign account to be created
 * 2. `[signer]` admin: {@link PublicKey} The admin account that will manage this campaign
 * 3. `[]` system_program: {@link PublicKey} Auto-generated, for account initialization
 *
 * Data:
 * - campaign_id: {@link BigInt} Unique identifier for this campaign
 * - start_ts: {@link BigInt} UNIX timestamp when deposits can begin
 * - end_ts: {@link BigInt} UNIX timestamp when deposits must end
 * - allowed_mints: {@link PublicKey[]} List of SPL token mints that can be deposited
 */
export const createCampaignSendAndConfirm = async (
  args: Omit<CreateCampaignArgs, "feePayer" | "admin"> & {
    signers: {
      feePayer: web3.Signer,
      admin: web3.Signer,
    },
  },
  remainingAccounts: Array<web3.AccountMeta> = [],
): Promise<web3.TransactionSignature> => {
  const preInstructions: Array<web3.TransactionInstruction> = [];


  return createCampaignBuilder({
      ...args,
      feePayer: args.signers.feePayer.publicKey,
      admin: args.signers.admin.publicKey,
    }, remainingAccounts)
    .preInstructions(preInstructions)
    .signers([args.signers.feePayer, args.signers.admin])
    .rpc();
}

export type OpenCampaignArgs = {
  feePayer: web3.PublicKey;
  admin: web3.PublicKey;
  campaignId: bigint;
};

/**
 * ### Returns a {@link MethodsBuilder}
 * Opens a campaign for deposits (changes status from Initialized to Open)
 *
 * Accounts:
 * 0. `[writable, signer]` fee_payer: {@link PublicKey} 
 * 1. `[writable]` campaign: {@link Campaign} The campaign account to open
 * 2. `[signer]` admin: {@link PublicKey} The admin account that manages this campaign
 *
 * Data:
 * - campaign_id: {@link BigInt} The campaign ID
 */
export const openCampaignBuilder = (
	args: OpenCampaignArgs,
	remainingAccounts: Array<web3.AccountMeta> = [],
): MethodsBuilder<TokenDepositCampaign, never> => {
    const [campaignPubkey] = pda.deriveCampaignPDA({
        admin: args.admin,
        campaignId: args.campaignId,
    }, _program.programId);

  return _program
    .methods
    .openCampaign(
      new BN(args.campaignId.toString()),
    )
    .accountsStrict({
      feePayer: args.feePayer,
      campaign: campaignPubkey,
      admin: args.admin,
    })
    .remainingAccounts(remainingAccounts);
};

/**
 * ### Returns a {@link web3.TransactionInstruction}
 * Opens a campaign for deposits (changes status from Initialized to Open)
 *
 * Accounts:
 * 0. `[writable, signer]` fee_payer: {@link PublicKey} 
 * 1. `[writable]` campaign: {@link Campaign} The campaign account to open
 * 2. `[signer]` admin: {@link PublicKey} The admin account that manages this campaign
 *
 * Data:
 * - campaign_id: {@link BigInt} The campaign ID
 */
export const openCampaign = (
	args: OpenCampaignArgs,
	remainingAccounts: Array<web3.AccountMeta> = [],
): Promise<web3.TransactionInstruction> =>
    openCampaignBuilder(args, remainingAccounts).instruction();

/**
 * ### Returns a {@link web3.TransactionSignature}
 * Opens a campaign for deposits (changes status from Initialized to Open)
 *
 * Accounts:
 * 0. `[writable, signer]` fee_payer: {@link PublicKey} 
 * 1. `[writable]` campaign: {@link Campaign} The campaign account to open
 * 2. `[signer]` admin: {@link PublicKey} The admin account that manages this campaign
 *
 * Data:
 * - campaign_id: {@link BigInt} The campaign ID
 */
export const openCampaignSendAndConfirm = async (
  args: Omit<OpenCampaignArgs, "feePayer" | "admin"> & {
    signers: {
      feePayer: web3.Signer,
      admin: web3.Signer,
    },
  },
  remainingAccounts: Array<web3.AccountMeta> = [],
): Promise<web3.TransactionSignature> => {
  const preInstructions: Array<web3.TransactionInstruction> = [];


  return openCampaignBuilder({
      ...args,
      feePayer: args.signers.feePayer.publicKey,
      admin: args.signers.admin.publicKey,
    }, remainingAccounts)
    .preInstructions(preInstructions)
    .signers([args.signers.feePayer, args.signers.admin])
    .rpc();
}

export type DepositTokensArgs = {
  feePayer: web3.PublicKey;
  user: web3.PublicKey;
  userTokenAccount: web3.PublicKey;
  vaultTokenAccount: web3.PublicKey;
  mint: web3.PublicKey;
  funding: web3.PublicKey;
  wallet: web3.PublicKey;
  source: web3.PublicKey;
  destination: web3.PublicKey;
  authority: web3.PublicKey;
  admin: web3.PublicKey;
  campaignId: bigint;
  amount: bigint;
};

/**
 * ### Returns a {@link MethodsBuilder}
 * Allows users to deposit allowed tokens during the open window
 *
 * Accounts:
 * 0. `[writable, signer]` fee_payer: {@link PublicKey} 
 * 1. `[writable]` campaign: {@link Campaign} The campaign to deposit into
 * 2. `[writable]` user_deposit: {@link UserDeposit} Tracks this user's deposits for this campaign and mint
 * 3. `[signer]` user: {@link PublicKey} The user making the deposit
 * 4. `[writable]` user_token_account: {@link PublicKey} User's token account for the mint being deposited
 * 5. `[writable]` vault_token_account: {@link PublicKey} Program's vault token account for this campaign and mint
 * 6. `[]` vault_authority: {@link PublicKey} PDA authority for the vault token account
 * 7. `[]` mint: {@link Mint} The SPL token mint being deposited
 * 8. `[]` system_program: {@link PublicKey} Auto-generated, for account initialization
 * 9. `[writable, signer]` funding: {@link PublicKey} Funding account (must be a system account)
 * 10. `[writable]` assoc_token_account: {@link PublicKey} Associated token account address to be created
 * 11. `[]` wallet: {@link PublicKey} Wallet address for the new associated token account
 * 12. `[]` token_program: {@link PublicKey} SPL Token program
 * 13. `[writable]` source: {@link PublicKey} The source account.
 * 14. `[writable]` destination: {@link PublicKey} The destination account.
 * 15. `[signer]` authority: {@link PublicKey} The source account's owner/delegate.
 * 16. `[]` csl_spl_assoc_token_v0_0_0: {@link PublicKey} Auto-generated, CslSplAssocTokenProgram v0.0.0
 * 17. `[]` csl_spl_token_v0_0_0: {@link PublicKey} Auto-generated, CslSplTokenProgram v0.0.0
 *
 * Data:
 * - admin: {@link PublicKey} Admin pubkey for campaign PDA derivation
 * - campaign_id: {@link BigInt} Campaign ID for PDA derivation
 * - amount: {@link BigInt} Amount of tokens to deposit
 */
export const depositTokensBuilder = (
	args: DepositTokensArgs,
	remainingAccounts: Array<web3.AccountMeta> = [],
): MethodsBuilder<TokenDepositCampaign, never> => {
    const [campaignPubkey] = pda.deriveCampaignPDA({
        admin: args.admin,
        campaignId: args.campaignId,
    }, _program.programId);
    const [userDepositPubkey] = pda.deriveUserDepositPDA({
        campaign: args.campaign,
        user: args.user,
        mint: args.mint,
    }, _program.programId);
    const [vaultAuthorityPubkey] = pda.deriveVaultAuthorityPDA({
        campaign: args.campaign,
    }, _program.programId);
    const [assocTokenAccountPubkey] = pda.CslSplTokenPDAs.deriveAccountPDA({
        wallet: args.wallet,
        tokenProgram: new web3.PublicKey("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"),
        mint: args.mint,
    }, new web3.PublicKey("ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL"));

  return _program
    .methods
    .depositTokens(
      args.admin,
      new BN(args.campaignId.toString()),
      new BN(args.amount.toString()),
    )
    .accountsStrict({
      feePayer: args.feePayer,
      campaign: campaignPubkey,
      userDeposit: userDepositPubkey,
      user: args.user,
      userTokenAccount: args.userTokenAccount,
      vaultTokenAccount: args.vaultTokenAccount,
      vaultAuthority: vaultAuthorityPubkey,
      mint: args.mint,
      systemProgram: new web3.PublicKey("11111111111111111111111111111111"),
      funding: args.funding,
      assocTokenAccount: assocTokenAccountPubkey,
      wallet: args.wallet,
      tokenProgram: new web3.PublicKey("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"),
      source: args.source,
      destination: args.destination,
      authority: args.authority,
      cslSplAssocTokenV000: new web3.PublicKey("ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL"),
      cslSplTokenV000: new web3.PublicKey("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"),
    })
    .remainingAccounts(remainingAccounts);
};

/**
 * ### Returns a {@link web3.TransactionInstruction}
 * Allows users to deposit allowed tokens during the open window
 *
 * Accounts:
 * 0. `[writable, signer]` fee_payer: {@link PublicKey} 
 * 1. `[writable]` campaign: {@link Campaign} The campaign to deposit into
 * 2. `[writable]` user_deposit: {@link UserDeposit} Tracks this user's deposits for this campaign and mint
 * 3. `[signer]` user: {@link PublicKey} The user making the deposit
 * 4. `[writable]` user_token_account: {@link PublicKey} User's token account for the mint being deposited
 * 5. `[writable]` vault_token_account: {@link PublicKey} Program's vault token account for this campaign and mint
 * 6. `[]` vault_authority: {@link PublicKey} PDA authority for the vault token account
 * 7. `[]` mint: {@link Mint} The SPL token mint being deposited
 * 8. `[]` system_program: {@link PublicKey} Auto-generated, for account initialization
 * 9. `[writable, signer]` funding: {@link PublicKey} Funding account (must be a system account)
 * 10. `[writable]` assoc_token_account: {@link PublicKey} Associated token account address to be created
 * 11. `[]` wallet: {@link PublicKey} Wallet address for the new associated token account
 * 12. `[]` token_program: {@link PublicKey} SPL Token program
 * 13. `[writable]` source: {@link PublicKey} The source account.
 * 14. `[writable]` destination: {@link PublicKey} The destination account.
 * 15. `[signer]` authority: {@link PublicKey} The source account's owner/delegate.
 * 16. `[]` csl_spl_assoc_token_v0_0_0: {@link PublicKey} Auto-generated, CslSplAssocTokenProgram v0.0.0
 * 17. `[]` csl_spl_token_v0_0_0: {@link PublicKey} Auto-generated, CslSplTokenProgram v0.0.0
 *
 * Data:
 * - admin: {@link PublicKey} Admin pubkey for campaign PDA derivation
 * - campaign_id: {@link BigInt} Campaign ID for PDA derivation
 * - amount: {@link BigInt} Amount of tokens to deposit
 */
export const depositTokens = (
	args: DepositTokensArgs,
	remainingAccounts: Array<web3.AccountMeta> = [],
): Promise<web3.TransactionInstruction> =>
    depositTokensBuilder(args, remainingAccounts).instruction();

/**
 * ### Returns a {@link web3.TransactionSignature}
 * Allows users to deposit allowed tokens during the open window
 *
 * Accounts:
 * 0. `[writable, signer]` fee_payer: {@link PublicKey} 
 * 1. `[writable]` campaign: {@link Campaign} The campaign to deposit into
 * 2. `[writable]` user_deposit: {@link UserDeposit} Tracks this user's deposits for this campaign and mint
 * 3. `[signer]` user: {@link PublicKey} The user making the deposit
 * 4. `[writable]` user_token_account: {@link PublicKey} User's token account for the mint being deposited
 * 5. `[writable]` vault_token_account: {@link PublicKey} Program's vault token account for this campaign and mint
 * 6. `[]` vault_authority: {@link PublicKey} PDA authority for the vault token account
 * 7. `[]` mint: {@link Mint} The SPL token mint being deposited
 * 8. `[]` system_program: {@link PublicKey} Auto-generated, for account initialization
 * 9. `[writable, signer]` funding: {@link PublicKey} Funding account (must be a system account)
 * 10. `[writable]` assoc_token_account: {@link PublicKey} Associated token account address to be created
 * 11. `[]` wallet: {@link PublicKey} Wallet address for the new associated token account
 * 12. `[]` token_program: {@link PublicKey} SPL Token program
 * 13. `[writable]` source: {@link PublicKey} The source account.
 * 14. `[writable]` destination: {@link PublicKey} The destination account.
 * 15. `[signer]` authority: {@link PublicKey} The source account's owner/delegate.
 * 16. `[]` csl_spl_assoc_token_v0_0_0: {@link PublicKey} Auto-generated, CslSplAssocTokenProgram v0.0.0
 * 17. `[]` csl_spl_token_v0_0_0: {@link PublicKey} Auto-generated, CslSplTokenProgram v0.0.0
 *
 * Data:
 * - admin: {@link PublicKey} Admin pubkey for campaign PDA derivation
 * - campaign_id: {@link BigInt} Campaign ID for PDA derivation
 * - amount: {@link BigInt} Amount of tokens to deposit
 */
export const depositTokensSendAndConfirm = async (
  args: Omit<DepositTokensArgs, "feePayer" | "user" | "funding" | "authority"> & {
    signers: {
      feePayer: web3.Signer,
      user: web3.Signer,
      funding: web3.Signer,
      authority: web3.Signer,
    },
  },
  remainingAccounts: Array<web3.AccountMeta> = [],
): Promise<web3.TransactionSignature> => {
  const preInstructions: Array<web3.TransactionInstruction> = [];


  return depositTokensBuilder({
      ...args,
      feePayer: args.signers.feePayer.publicKey,
      user: args.signers.user.publicKey,
      funding: args.signers.funding.publicKey,
      authority: args.signers.authority.publicKey,
    }, remainingAccounts)
    .preInstructions(preInstructions)
    .signers([args.signers.feePayer, args.signers.user, args.signers.funding, args.signers.authority])
    .rpc();
}

export type CloseCampaignArgs = {
  feePayer: web3.PublicKey;
  admin: web3.PublicKey;
  campaignId: bigint;
};

/**
 * ### Returns a {@link MethodsBuilder}
 * Closes a campaign once the end timestamp has passed
 *
 * Accounts:
 * 0. `[writable, signer]` fee_payer: {@link PublicKey} 
 * 1. `[writable]` campaign: {@link Campaign} The campaign account to close
 * 2. `[signer]` admin: {@link PublicKey} The admin account that manages this campaign
 *
 * Data:
 * - campaign_id: {@link BigInt} The campaign ID
 */
export const closeCampaignBuilder = (
	args: CloseCampaignArgs,
	remainingAccounts: Array<web3.AccountMeta> = [],
): MethodsBuilder<TokenDepositCampaign, never> => {
    const [campaignPubkey] = pda.deriveCampaignPDA({
        admin: args.admin,
        campaignId: args.campaignId,
    }, _program.programId);

  return _program
    .methods
    .closeCampaign(
      new BN(args.campaignId.toString()),
    )
    .accountsStrict({
      feePayer: args.feePayer,
      campaign: campaignPubkey,
      admin: args.admin,
    })
    .remainingAccounts(remainingAccounts);
};

/**
 * ### Returns a {@link web3.TransactionInstruction}
 * Closes a campaign once the end timestamp has passed
 *
 * Accounts:
 * 0. `[writable, signer]` fee_payer: {@link PublicKey} 
 * 1. `[writable]` campaign: {@link Campaign} The campaign account to close
 * 2. `[signer]` admin: {@link PublicKey} The admin account that manages this campaign
 *
 * Data:
 * - campaign_id: {@link BigInt} The campaign ID
 */
export const closeCampaign = (
	args: CloseCampaignArgs,
	remainingAccounts: Array<web3.AccountMeta> = [],
): Promise<web3.TransactionInstruction> =>
    closeCampaignBuilder(args, remainingAccounts).instruction();

/**
 * ### Returns a {@link web3.TransactionSignature}
 * Closes a campaign once the end timestamp has passed
 *
 * Accounts:
 * 0. `[writable, signer]` fee_payer: {@link PublicKey} 
 * 1. `[writable]` campaign: {@link Campaign} The campaign account to close
 * 2. `[signer]` admin: {@link PublicKey} The admin account that manages this campaign
 *
 * Data:
 * - campaign_id: {@link BigInt} The campaign ID
 */
export const closeCampaignSendAndConfirm = async (
  args: Omit<CloseCampaignArgs, "feePayer" | "admin"> & {
    signers: {
      feePayer: web3.Signer,
      admin: web3.Signer,
    },
  },
  remainingAccounts: Array<web3.AccountMeta> = [],
): Promise<web3.TransactionSignature> => {
  const preInstructions: Array<web3.TransactionInstruction> = [];


  return closeCampaignBuilder({
      ...args,
      feePayer: args.signers.feePayer.publicKey,
      admin: args.signers.admin.publicKey,
    }, remainingAccounts)
    .preInstructions(preInstructions)
    .signers([args.signers.feePayer, args.signers.admin])
    .rpc();
}

export type InitializeVaultArgs = {
  feePayer: web3.PublicKey;
  vaultTokenAccount: web3.PublicKey;
  mint: web3.PublicKey;
  admin: web3.PublicKey;
  funding: web3.PublicKey;
  wallet: web3.PublicKey;
  campaignId: bigint;
};

/**
 * ### Returns a {@link MethodsBuilder}
 * Creates a vault token account for a specific campaign and mint
 *
 * Accounts:
 * 0. `[writable, signer]` fee_payer: {@link PublicKey} 
 * 1. `[]` campaign: {@link Campaign} The campaign this vault belongs to
 * 2. `[]` vault_token_account: {@link PublicKey} The vault token account to be created
 * 3. `[]` vault_authority: {@link PublicKey} PDA authority for the vault token account
 * 4. `[]` mint: {@link Mint} The SPL token mint for this vault
 * 5. `[signer]` admin: {@link PublicKey} The admin account that manages this campaign
 * 6. `[writable, signer]` funding: {@link PublicKey} Funding account (must be a system account)
 * 7. `[writable]` assoc_token_account: {@link PublicKey} Associated token account address to be created
 * 8. `[]` wallet: {@link PublicKey} Wallet address for the new associated token account
 * 9. `[]` system_program: {@link PublicKey} System program
 * 10. `[]` token_program: {@link PublicKey} SPL Token program
 * 11. `[]` csl_spl_assoc_token_v0_0_0: {@link PublicKey} Auto-generated, CslSplAssocTokenProgram v0.0.0
 *
 * Data:
 * - campaign_id: {@link BigInt} The campaign ID
 */
export const initializeVaultBuilder = (
	args: InitializeVaultArgs,
	remainingAccounts: Array<web3.AccountMeta> = [],
): MethodsBuilder<TokenDepositCampaign, never> => {
    const [campaignPubkey] = pda.deriveCampaignPDA({
        admin: args.admin,
        campaignId: args.campaignId,
    }, _program.programId);
    const [vaultAuthorityPubkey] = pda.deriveVaultAuthorityPDA({
        campaign: args.campaign,
    }, _program.programId);
    const [assocTokenAccountPubkey] = pda.CslSplTokenPDAs.deriveAccountPDA({
        wallet: args.wallet,
        tokenProgram: new web3.PublicKey("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"),
        mint: args.mint,
    }, new web3.PublicKey("ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL"));

  return _program
    .methods
    .initializeVault(
      new BN(args.campaignId.toString()),
    )
    .accountsStrict({
      feePayer: args.feePayer,
      campaign: campaignPubkey,
      vaultTokenAccount: args.vaultTokenAccount,
      vaultAuthority: vaultAuthorityPubkey,
      mint: args.mint,
      admin: args.admin,
      funding: args.funding,
      assocTokenAccount: assocTokenAccountPubkey,
      wallet: args.wallet,
      systemProgram: new web3.PublicKey("11111111111111111111111111111111"),
      tokenProgram: new web3.PublicKey("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"),
      cslSplAssocTokenV000: new web3.PublicKey("ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL"),
    })
    .remainingAccounts(remainingAccounts);
};

/**
 * ### Returns a {@link web3.TransactionInstruction}
 * Creates a vault token account for a specific campaign and mint
 *
 * Accounts:
 * 0. `[writable, signer]` fee_payer: {@link PublicKey} 
 * 1. `[]` campaign: {@link Campaign} The campaign this vault belongs to
 * 2. `[]` vault_token_account: {@link PublicKey} The vault token account to be created
 * 3. `[]` vault_authority: {@link PublicKey} PDA authority for the vault token account
 * 4. `[]` mint: {@link Mint} The SPL token mint for this vault
 * 5. `[signer]` admin: {@link PublicKey} The admin account that manages this campaign
 * 6. `[writable, signer]` funding: {@link PublicKey} Funding account (must be a system account)
 * 7. `[writable]` assoc_token_account: {@link PublicKey} Associated token account address to be created
 * 8. `[]` wallet: {@link PublicKey} Wallet address for the new associated token account
 * 9. `[]` system_program: {@link PublicKey} System program
 * 10. `[]` token_program: {@link PublicKey} SPL Token program
 * 11. `[]` csl_spl_assoc_token_v0_0_0: {@link PublicKey} Auto-generated, CslSplAssocTokenProgram v0.0.0
 *
 * Data:
 * - campaign_id: {@link BigInt} The campaign ID
 */
export const initializeVault = (
	args: InitializeVaultArgs,
	remainingAccounts: Array<web3.AccountMeta> = [],
): Promise<web3.TransactionInstruction> =>
    initializeVaultBuilder(args, remainingAccounts).instruction();

/**
 * ### Returns a {@link web3.TransactionSignature}
 * Creates a vault token account for a specific campaign and mint
 *
 * Accounts:
 * 0. `[writable, signer]` fee_payer: {@link PublicKey} 
 * 1. `[]` campaign: {@link Campaign} The campaign this vault belongs to
 * 2. `[]` vault_token_account: {@link PublicKey} The vault token account to be created
 * 3. `[]` vault_authority: {@link PublicKey} PDA authority for the vault token account
 * 4. `[]` mint: {@link Mint} The SPL token mint for this vault
 * 5. `[signer]` admin: {@link PublicKey} The admin account that manages this campaign
 * 6. `[writable, signer]` funding: {@link PublicKey} Funding account (must be a system account)
 * 7. `[writable]` assoc_token_account: {@link PublicKey} Associated token account address to be created
 * 8. `[]` wallet: {@link PublicKey} Wallet address for the new associated token account
 * 9. `[]` system_program: {@link PublicKey} System program
 * 10. `[]` token_program: {@link PublicKey} SPL Token program
 * 11. `[]` csl_spl_assoc_token_v0_0_0: {@link PublicKey} Auto-generated, CslSplAssocTokenProgram v0.0.0
 *
 * Data:
 * - campaign_id: {@link BigInt} The campaign ID
 */
export const initializeVaultSendAndConfirm = async (
  args: Omit<InitializeVaultArgs, "feePayer" | "admin" | "funding"> & {
    signers: {
      feePayer: web3.Signer,
      admin: web3.Signer,
      funding: web3.Signer,
    },
  },
  remainingAccounts: Array<web3.AccountMeta> = [],
): Promise<web3.TransactionSignature> => {
  const preInstructions: Array<web3.TransactionInstruction> = [];


  return initializeVaultBuilder({
      ...args,
      feePayer: args.signers.feePayer.publicKey,
      admin: args.signers.admin.publicKey,
      funding: args.signers.funding.publicKey,
    }, remainingAccounts)
    .preInstructions(preInstructions)
    .signers([args.signers.feePayer, args.signers.admin, args.signers.funding])
    .rpc();
}

// Getters

export const getCampaign = (
    publicKey: web3.PublicKey,
    commitment?: web3.Commitment
): Promise<IdlAccounts<TokenDepositCampaign>["campaign"]> => _program.account.campaign.fetch(publicKey, commitment);

export const getUserDeposit = (
    publicKey: web3.PublicKey,
    commitment?: web3.Commitment
): Promise<IdlAccounts<TokenDepositCampaign>["userDeposit"]> => _program.account.userDeposit.fetch(publicKey, commitment);
export module CslSplTokenGetters {
    export const getMint = (
        publicKey: web3.PublicKey,
        commitment?: web3.Commitment
    ): Promise<IdlAccounts<CslSplToken>["mint"]> => _programCslSplToken.account.mint.fetch(publicKey, commitment);
    
    export const getAccount = (
        publicKey: web3.PublicKey,
        commitment?: web3.Commitment
    ): Promise<IdlAccounts<CslSplToken>["account"]> => _programCslSplToken.account.account.fetch(publicKey, commitment);
}

