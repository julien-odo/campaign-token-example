use crate::*;
use anchor_lang::prelude::*;

use anchor_spl::{
    token::{Mint, Token, TokenAccount},
};

	#[derive(Accounts)]
	#[instruction(
		campaign_id: u64,
	)]
	pub struct CloseCampaign<'info> {
		#[account(
			mut,
		)]
		pub fee_payer: Signer<'info>,

		#[account(
			mut,
			seeds = [
				b"campaign",
				admin.key().as_ref(),
				campaign_id.to_le_bytes().as_ref(),
			],
			bump,
		)]
		pub campaign: Account<'info, Campaign>,

		pub admin: Signer<'info>,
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
pub fn handler(
	ctx: Context<CloseCampaign>,
	campaign_id: u64,
) -> Result<()> {
    let campaign = &mut ctx.accounts.campaign;
    let clock = Clock::get()?;
    let current_timestamp = clock.unix_timestamp;

    // Verify admin authorization
    require!(
        campaign.admin == ctx.accounts.admin.key(),
        TokenDepositCampaignError::UnauthorizedAdmin
    );

    // Verify campaign is not already closed
    require!(
        campaign.status != CAMPAIGN_STATUS_CLOSED,
        TokenDepositCampaignError::CampaignAlreadyClosed
    );

    // Verify end timestamp has passed
    require!(
        current_timestamp > campaign.end_ts,
        TokenDepositCampaignError::CampaignNotEnded
    );

    // Update campaign status to Closed
    campaign.status = CAMPAIGN_STATUS_CLOSED;

    msg!(
        "Campaign {} closed by admin {} with {} total deposits",
        campaign_id,
        ctx.accounts.admin.key(),
        campaign.total_deposits_count
    );
	
	Ok(())
}