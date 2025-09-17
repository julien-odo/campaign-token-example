use crate::*;
use anchor_lang::prelude::*;

use anchor_spl::{
    associated_token::AssociatedToken,
    token::{Mint, Token, TokenAccount},
};

	#[derive(Accounts)]
	#[instruction(
		campaign_id: u64,
		start_ts: i64,
		end_ts: i64,
		allowed_mints: Vec<Pubkey>,
	)]
	pub struct CreateCampaign<'info> {
		#[account(
			mut,
		)]
		pub fee_payer: Signer<'info>,

		#[account(
			init,
			space=718,
			payer=fee_payer,
			seeds = [
				b"campaign",
				admin.key().as_ref(),
				campaign_id.to_le_bytes().as_ref(),
			],
			bump,
		)]
		pub campaign: Account<'info, Campaign>,

		pub admin: Signer<'info>,

		pub system_program: Program<'info, System>,
	}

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
pub fn handler(
	ctx: Context<CreateCampaign>,
	campaign_id: u64,
	start_ts: i64,
	end_ts: i64,
	allowed_mints: Vec<Pubkey>,
) -> Result<()> {
    // Validate timestamps
    require!(
        end_ts > start_ts,
        TokenDepositCampaignError::InvalidTimestamps
    );

    // Validate allowed_mints is not empty and within capacity
    require!(
        !allowed_mints.is_empty() && allowed_mints.len() <= 20,
        TokenDepositCampaignError::InvalidMint
    );

    let campaign = &mut ctx.accounts.campaign;
    let bump = ctx.bumps.campaign;

    // Initialize campaign account
    campaign.admin = ctx.accounts.admin.key();
    campaign.campaign_id = campaign_id;
    campaign.start_ts = start_ts;
    campaign.end_ts = end_ts;
    campaign.allowed_mints = allowed_mints;
    campaign.status = CAMPAIGN_STATUS_INITIALIZED;
    campaign.total_deposits_count = 0;
    campaign.bump = bump;

    msg!(
        "Campaign {} created by admin {} with {} allowed mints",
        campaign_id,
        ctx.accounts.admin.key(),
        campaign.allowed_mints.len()
    );
	
	Ok(())
}