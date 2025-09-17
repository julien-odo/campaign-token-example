use crate::*;
use anchor_lang::prelude::*;

use anchor_spl::{
    associated_token::AssociatedToken,
    token::{Mint, Token, TokenAccount},
};

	#[derive(Accounts)]
	#[instruction(
		campaign_id: u64,
	)]
	pub struct OpenCampaign<'info> {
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

/// Opens a campaign for deposits (changes status from Initialized to Open)
///
/// Accounts:
/// 0. `[writable, signer]` fee_payer: [AccountInfo] 
/// 1. `[writable]` campaign: [Campaign] The campaign account to open
/// 2. `[signer]` admin: [AccountInfo] The admin account that manages this campaign
///
/// Data:
/// - campaign_id: [u64] The campaign ID
pub fn handler(
	ctx: Context<OpenCampaign>,
	campaign_id: u64,
) -> Result<()> {
    let campaign = &mut ctx.accounts.campaign;

    // Verify admin authorization
    require!(
        campaign.admin == ctx.accounts.admin.key(),
        TokenDepositCampaignError::UnauthorizedAdmin
    );

    // Verify campaign is in Initialized status
    require!(
        campaign.is_initialized(),
        TokenDepositCampaignError::CampaignNotInitialized
    );

    // Update campaign status to Open
    campaign.status = CAMPAIGN_STATUS_OPEN;

    msg!(
        "Campaign {} opened by admin {}",
        campaign_id,
        ctx.accounts.admin.key()
    );
	
	Ok(())
}