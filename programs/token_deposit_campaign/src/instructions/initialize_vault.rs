use crate::*;
use anchor_lang::prelude::*;

use anchor_spl::{
    associated_token::{AssociatedToken},
    token::{Mint, Token, TokenAccount},
};

	#[derive(Accounts)]
	#[instruction(
		campaign_id: u64,
	)]
	pub struct InitializeVault<'info> {
		#[account(
			mut,
		)]
		pub fee_payer: Signer<'info>,

		#[account(
			seeds = [
				b"campaign",
				admin.key().as_ref(),
				campaign_id.to_le_bytes().as_ref(),
			],
			bump,
		)]
		pub campaign: Account<'info, Campaign>,

		#[account(
			init,
			payer = fee_payer,
			associated_token::mint = mint,
			associated_token::authority = vault_authority,
		)]
		pub vault_token_account: Account<'info, TokenAccount>,

		#[account(
			seeds = [
				b"vault_authority",
				campaign.key().as_ref(),
			],
			bump,
		)]
		/// CHECK: This is a PDA used as authority for vault token accounts
		pub vault_authority: UncheckedAccount<'info>,

		pub mint: Account<'info, Mint>,

		pub admin: Signer<'info>,

		pub system_program: Program<'info, System>,
		pub token_program: Program<'info, Token>,
		pub associated_token_program: Program<'info, AssociatedToken>,
	}

/// Creates a vault token account for a specific campaign and mint
///
/// Accounts:
/// 0. `[writable, signer]` fee_payer: [AccountInfo] 
/// 1. `[]` campaign: [Campaign] The campaign this vault belongs to
/// 2. `[writable]` vault_token_account: [TokenAccount] The vault token account to be created
/// 3. `[]` vault_authority: [AccountInfo] PDA authority for the vault token account
/// 4. `[]` mint: [Mint] The SPL token mint for this vault
/// 5. `[signer]` admin: [AccountInfo] The admin account that manages this campaign
/// 6. `[]` system_program: [AccountInfo] System program
/// 7. `[]` token_program: [AccountInfo] SPL Token program
/// 8. `[]` associated_token_program: [AccountInfo] SPL Associated Token program
///
/// Data:
/// - campaign_id: [u64] The campaign ID
pub fn handler(
	ctx: Context<InitializeVault>,
	campaign_id: u64,
) -> Result<()> {
    let campaign = &ctx.accounts.campaign;

    // Verify admin authorization
    require!(
        campaign.admin == ctx.accounts.admin.key(),
        TokenDepositCampaignError::UnauthorizedAdmin
    );

    // Verify mint is allowed in the campaign
    require!(
        campaign.allowed_mints.contains(&ctx.accounts.mint.key()),
        TokenDepositCampaignError::InvalidMint
    );

    msg!(
        "Vault token account initialized for campaign {} and mint {}",
        campaign_id,
        ctx.accounts.mint.key()
    );

	Ok(())
}