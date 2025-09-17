use anchor_lang::prelude::*;

pub mod constants;
pub mod error;
pub mod instructions;
pub mod state;

pub use constants::*;
pub use instructions::*;
pub use state::*;
pub use error::*;

declare_id!("FsNYcxXo542aKdA7h4kpeg3PsoX8YuwGpxy7mqJs4zfs");

#[program]
pub mod token_deposit_campaign {
    use super::*;

/// Creates a new campaign with specified parameters
///
/// Accounts:
/// 0. `[writable, signer]` fee_payer: [AccountInfo] 
/// 1. `[writable]` campaign: [Campaign] The campaign account to be created
/// 2. `[signer]` admin: [AccountInfo] The admin account that will manage this campaign
/// 3. `[]` system_program: [AccountInfo] Auto-generated, for account initialization
///
/// Data:
/// - campaign_id: [u64] Unique identifier for this campaign
/// - start_ts: [i64] UNIX timestamp when deposits can begin
/// - end_ts: [i64] UNIX timestamp when deposits must end
/// - allowed_mints: [Vec<Pubkey>] List of SPL token mints that can be deposited
	pub fn create_campaign(ctx: Context<CreateCampaign>, campaign_id: u64, start_ts: i64, end_ts: i64, allowed_mints: Vec<Pubkey>) -> Result<()> {
		create_campaign::handler(ctx, campaign_id, start_ts, end_ts, allowed_mints)
	}

/// Opens a campaign for deposits (changes status from Initialized to Open)
///
/// Accounts:
/// 0. `[writable, signer]` fee_payer: [AccountInfo] 
/// 1. `[writable]` campaign: [Campaign] The campaign account to open
/// 2. `[signer]` admin: [AccountInfo] The admin account that manages this campaign
///
/// Data:
/// - campaign_id: [u64] The campaign ID
	pub fn open_campaign(ctx: Context<OpenCampaign>, campaign_id: u64) -> Result<()> {
		open_campaign::handler(ctx, campaign_id)
	}

/// Allows users to deposit allowed tokens during the open window
///
/// Accounts:
/// 0. `[writable, signer]` fee_payer: [AccountInfo] 
/// 1. `[writable]` campaign: [Campaign] The campaign to deposit into
/// 2. `[writable]` user_deposit: [UserDeposit] Tracks this user's deposits for this campaign and mint
/// 3. `[signer]` user: [AccountInfo] The user making the deposit
/// 4. `[writable]` user_token_account: [AccountInfo] User's token account for the mint being deposited
/// 5. `[writable]` vault_token_account: [AccountInfo] Program's vault token account for this campaign and mint
/// 6. `[]` vault_authority: [AccountInfo] PDA authority for the vault token account
/// 7. `[]` mint: [Mint] The SPL token mint being deposited
/// 8. `[]` system_program: [AccountInfo] Auto-generated, for account initialization
/// 9. `[writable, signer]` funding: [AccountInfo] Funding account (must be a system account)
/// 10. `[writable]` assoc_token_account: [AccountInfo] Associated token account address to be created
/// 11. `[]` wallet: [AccountInfo] Wallet address for the new associated token account
/// 12. `[]` token_program: [AccountInfo] SPL Token program
/// 13. `[writable]` source: [AccountInfo] The source account.
/// 14. `[writable]` destination: [AccountInfo] The destination account.
/// 15. `[signer]` authority: [AccountInfo] The source account's owner/delegate.
/// 16. `[]` csl_spl_assoc_token_v0_0_0: [AccountInfo] Auto-generated, CslSplAssocTokenProgram v0.0.0
/// 17. `[]` csl_spl_token_v0_0_0: [AccountInfo] Auto-generated, CslSplTokenProgram v0.0.0
///
/// Data:
/// - admin: [Pubkey] Admin pubkey for campaign PDA derivation
/// - campaign_id: [u64] Campaign ID for PDA derivation
/// - amount: [u64] Amount of tokens to deposit
	pub fn deposit_tokens(ctx: Context<DepositTokens>, admin: Pubkey, campaign_id: u64, amount: u64) -> Result<()> {
		deposit_tokens::handler(ctx, admin, campaign_id, amount)
	}

/// Closes a campaign once the end timestamp has passed
///
/// Accounts:
/// 0. `[writable, signer]` fee_payer: [AccountInfo] 
/// 1. `[writable]` campaign: [Campaign] The campaign account to close
/// 2. `[signer]` admin: [AccountInfo] The admin account that manages this campaign
///
/// Data:
/// - campaign_id: [u64] The campaign ID
	pub fn close_campaign(ctx: Context<CloseCampaign>, campaign_id: u64) -> Result<()> {
		close_campaign::handler(ctx, campaign_id)
	}

/// Creates a vault token account for a specific campaign and mint
///
/// Accounts:
/// 0. `[writable, signer]` fee_payer: [AccountInfo] 
/// 1. `[]` campaign: [Campaign] The campaign this vault belongs to
/// 2. `[]` vault_token_account: [AccountInfo] The vault token account to be created
/// 3. `[]` vault_authority: [AccountInfo] PDA authority for the vault token account
/// 4. `[]` mint: [Mint] The SPL token mint for this vault
/// 5. `[signer]` admin: [AccountInfo] The admin account that manages this campaign
/// 6. `[writable, signer]` funding: [AccountInfo] Funding account (must be a system account)
/// 7. `[writable]` assoc_token_account: [AccountInfo] Associated token account address to be created
/// 8. `[]` wallet: [AccountInfo] Wallet address for the new associated token account
/// 9. `[]` system_program: [AccountInfo] System program
/// 10. `[]` token_program: [AccountInfo] SPL Token program
/// 11. `[]` csl_spl_assoc_token_v0_0_0: [AccountInfo] Auto-generated, CslSplAssocTokenProgram v0.0.0
///
/// Data:
/// - campaign_id: [u64] The campaign ID
	pub fn initialize_vault(ctx: Context<InitializeVault>, campaign_id: u64) -> Result<()> {
		initialize_vault::handler(ctx, campaign_id)
	}



}
