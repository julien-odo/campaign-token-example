import {
  Keypair,
  PublicKey,
  type AccountMeta,
  type TransactionInstruction,
  type TransactionSignature,
} from "@solana/web3.js";
import { useCallback, useEffect } from "react";
import { useConnection } from "@solana/wallet-adapter-react";
import * as programClient from "~/solana/client";

// Props interface for the useProgram hook
export interface UseProgramProps {
  // Optional override for the VITE_SOLANA_PROGRAM_ID env var
  programId?: string;
}

// Error structure returned from sendAndConfirmTx if transaction fails
type SendAndConfirmTxError = {
  message: string;
  logs: string[];
  stack: string | undefined;
};

// Result structure returned from sendAndConfirmTx
type SendAndConfirmTxResult = {
  // Signature of successful transaction
  signature?: string;

  // Error details if transaction fails
  error?: SendAndConfirmTxError;
};

// Helper function to send and confirm a transaction, with error handling
const sendAndConfirmTx = async (
  fn: () => Promise<TransactionSignature>,
): Promise<SendAndConfirmTxResult> => {
  try {
    const signature = await fn();
    return {
      signature,
    };
  } catch (e: any) {
    let message = `An unknown error occurred: ${e}`;
    let logs = [];
    let stack = "";

    if ("logs" in e && e.logs instanceof Array) {
      logs = e.logs;
    }

    if ("stack" in e) {
      stack = e.stack;
    }

    if ("message" in e) {
      message = e.message;
    }

    return {
      error: {
        logs,
        stack,
        message,
      },
    };
  }
};

const useProgram = (props?: UseProgramProps | undefined) => {
  const { connection } = useConnection();

  useEffect(() => {
    let prgId = import.meta.env.VITE_SOLANA_PROGRAM_ID as string | undefined;

    if (props?.programId) {
      prgId = props.programId;
    }

    if (!prgId) {
      throw new Error(
        "the program id must be provided either by the useProgram props or the env var VITE_SOLANA_PROGRAM_ID",
      );
    }

    programClient.initializeClient(new PublicKey(prgId));
  }, [props?.programId, connection.rpcEndpoint]);

  /**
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
   *
   * @returns {@link TransactionInstruction}
   */
  const createCampaign = useCallback(programClient.createCampaign, [])

  /**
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
   *
   * @returns {@link SendAndConfirmTxResult}
   */
  const createCampaignSendAndConfirm = useCallback(async (
    args: Omit<programClient.CreateCampaignArgs, "feePayer" | "admin"> & {
    signers: {
        feePayer: Keypair,
        admin: Keypair,
    }}, 
    remainingAccounts: Array<AccountMeta> = []
  ): Promise<SendAndConfirmTxResult> => sendAndConfirmTx(() => programClient.createCampaignSendAndConfirm(args, remainingAccounts)), [])

  /**
   * Opens a campaign for deposits (changes status from Initialized to Open)
   *
   * Accounts:
   * 0. `[writable, signer]` fee_payer: {@link PublicKey} 
   * 1. `[writable]` campaign: {@link Campaign} The campaign account to open
   * 2. `[signer]` admin: {@link PublicKey} The admin account that manages this campaign
   *
   * Data:
   * - campaign_id: {@link BigInt} The campaign ID
   *
   * @returns {@link TransactionInstruction}
   */
  const openCampaign = useCallback(programClient.openCampaign, [])

  /**
   * Opens a campaign for deposits (changes status from Initialized to Open)
   *
   * Accounts:
   * 0. `[writable, signer]` fee_payer: {@link PublicKey} 
   * 1. `[writable]` campaign: {@link Campaign} The campaign account to open
   * 2. `[signer]` admin: {@link PublicKey} The admin account that manages this campaign
   *
   * Data:
   * - campaign_id: {@link BigInt} The campaign ID
   *
   * @returns {@link SendAndConfirmTxResult}
   */
  const openCampaignSendAndConfirm = useCallback(async (
    args: Omit<programClient.OpenCampaignArgs, "feePayer" | "admin"> & {
    signers: {
        feePayer: Keypair,
        admin: Keypair,
    }}, 
    remainingAccounts: Array<AccountMeta> = []
  ): Promise<SendAndConfirmTxResult> => sendAndConfirmTx(() => programClient.openCampaignSendAndConfirm(args, remainingAccounts)), [])

  /**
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
   *
   * @returns {@link TransactionInstruction}
   */
  const depositTokens = useCallback(programClient.depositTokens, [])

  /**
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
   *
   * @returns {@link SendAndConfirmTxResult}
   */
  const depositTokensSendAndConfirm = useCallback(async (
    args: Omit<programClient.DepositTokensArgs, "feePayer" | "user" | "funding" | "authority"> & {
    signers: {
        feePayer: Keypair,
        user: Keypair,
        funding: Keypair,
        authority: Keypair,
    }}, 
    remainingAccounts: Array<AccountMeta> = []
  ): Promise<SendAndConfirmTxResult> => sendAndConfirmTx(() => programClient.depositTokensSendAndConfirm(args, remainingAccounts)), [])

  /**
   * Closes a campaign once the end timestamp has passed
   *
   * Accounts:
   * 0. `[writable, signer]` fee_payer: {@link PublicKey} 
   * 1. `[writable]` campaign: {@link Campaign} The campaign account to close
   * 2. `[signer]` admin: {@link PublicKey} The admin account that manages this campaign
   *
   * Data:
   * - campaign_id: {@link BigInt} The campaign ID
   *
   * @returns {@link TransactionInstruction}
   */
  const closeCampaign = useCallback(programClient.closeCampaign, [])

  /**
   * Closes a campaign once the end timestamp has passed
   *
   * Accounts:
   * 0. `[writable, signer]` fee_payer: {@link PublicKey} 
   * 1. `[writable]` campaign: {@link Campaign} The campaign account to close
   * 2. `[signer]` admin: {@link PublicKey} The admin account that manages this campaign
   *
   * Data:
   * - campaign_id: {@link BigInt} The campaign ID
   *
   * @returns {@link SendAndConfirmTxResult}
   */
  const closeCampaignSendAndConfirm = useCallback(async (
    args: Omit<programClient.CloseCampaignArgs, "feePayer" | "admin"> & {
    signers: {
        feePayer: Keypair,
        admin: Keypair,
    }}, 
    remainingAccounts: Array<AccountMeta> = []
  ): Promise<SendAndConfirmTxResult> => sendAndConfirmTx(() => programClient.closeCampaignSendAndConfirm(args, remainingAccounts)), [])

  /**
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
   *
   * @returns {@link TransactionInstruction}
   */
  const initializeVault = useCallback(programClient.initializeVault, [])

  /**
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
   *
   * @returns {@link SendAndConfirmTxResult}
   */
  const initializeVaultSendAndConfirm = useCallback(async (
    args: Omit<programClient.InitializeVaultArgs, "feePayer" | "admin" | "funding"> & {
    signers: {
        feePayer: Keypair,
        admin: Keypair,
        funding: Keypair,
    }}, 
    remainingAccounts: Array<AccountMeta> = []
  ): Promise<SendAndConfirmTxResult> => sendAndConfirmTx(() => programClient.initializeVaultSendAndConfirm(args, remainingAccounts)), [])


  const getCampaign = useCallback(programClient.getCampaign, [])
  const getUserDeposit = useCallback(programClient.getUserDeposit, [])
  const getMintFromCslSplToken = useCallback(programClient.CslSplTokenGetters.getMint, [])
  const getAccountFromCslSplToken = useCallback(programClient.CslSplTokenGetters.getAccount, [])

  const deriveCampaign = useCallback(programClient.deriveCampaignPDA,[])
  const deriveUserDeposit = useCallback(programClient.deriveUserDepositPDA,[])
  const deriveVaultAuthority = useCallback(programClient.deriveVaultAuthorityPDA,[])
  const deriveAccountFromCslSplToken = useCallback(programClient.CslSplTokenPDAs.deriveAccountPDA, [])

  return {
    createCampaign,
    createCampaignSendAndConfirm,
    openCampaign,
    openCampaignSendAndConfirm,
    depositTokens,
    depositTokensSendAndConfirm,
    closeCampaign,
    closeCampaignSendAndConfirm,
    initializeVault,
    initializeVaultSendAndConfirm,
    getCampaign,
    getUserDeposit,
    getMintFromCslSplToken,
    getAccountFromCslSplToken,
    deriveCampaign,
    deriveUserDeposit,
    deriveVaultAuthority,
    deriveAccountFromCslSplToken,
  };
};

export { useProgram };