use crate::*;
use anchor_lang::prelude::*;

use anchor_spl::{
    token::{Mint, Token, TokenAccount, Transfer},
};

	#[derive(Accounts)]
	#[instruction(
		admin: Pubkey,
		campaign_id: u64,
		amount: u64,
	)]
	pub struct DepositTokens<'info> {
		#[account(
			mut,
		)]
		pub fee_payer: Signer<'info>,

		#[account(
			mut,
			seeds = [
				b"campaign",
				admin.as_ref(),
				campaign_id.to_le_bytes().as_ref(),
			],
			bump,
		)]
		pub campaign: Account<'info, Campaign>,

		#[account(
			init_if_needed,
			space=133,
			payer=fee_payer,
			seeds = [
				b"user_deposit",
				campaign.key().as_ref(),
				user.key().as_ref(),
				mint.key().as_ref(),
			],
			bump,
		)]
		pub user_deposit: Account<'info, UserDeposit>,

		pub user: Signer<'info>,

		#[account(
			mut,
			token::mint = mint,
			token::authority = user,
		)]
		pub user_token_account: Account<'info, TokenAccount>,

		#[account(
			mut,
			token::mint = mint,
			token::authority = vault_authority,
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

		pub system_program: Program<'info, System>,
		pub token_program: Program<'info, Token>,
	}

/// Allows users to deposit allowed tokens during the open window
///
/// Accounts:
/// 0. `[writable, signer]` fee_payer: [AccountInfo] 
/// 1. `[writable]` campaign: [Campaign] The campaign to deposit into
/// 2. `[writable]` user_deposit: [UserDeposit] Tracks this user's deposits for this campaign and mint
/// 3. `[signer]` user: [AccountInfo] The user making the deposit
/// 4. `[writable]` user_token_account: [TokenAccount] User's token account for the mint being deposited
/// 5. `[writable]` vault_token_account: [TokenAccount] Program's vault token account for this campaign and mint
/// 6. `[]` vault_authority: [AccountInfo] PDA authority for the vault token account
/// 7. `[]` mint: [Mint] The SPL token mint being deposited
/// 8. `[]` system_program: [AccountInfo] Auto-generated, for account initialization
/// 9. `[]` token_program: [AccountInfo] SPL Token program
///
/// Data:
/// - admin: [Pubkey] Admin pubkey for campaign PDA derivation
/// - campaign_id: [u64] Campaign ID for PDA derivation
/// - amount: [u64] Amount of tokens to deposit
pub fn handler(
	ctx: Context<DepositTokens>,
	_admin: Pubkey,
	campaign_id: u64,
	amount: u64,
) -> Result<()> {
    let campaign = &mut ctx.accounts.campaign;
    let user_deposit = &mut ctx.accounts.user_deposit;
    let clock = Clock::get()?;
    let current_timestamp = clock.unix_timestamp;

    // Validate amount is greater than zero
    require!(
        amount > 0,
        TokenDepositCampaignError::InvalidAmount
    );

    // Verify campaign is in Open status
    require!(
        campaign.is_open(),
        TokenDepositCampaignError::CampaignNotOpen
    );

    // Verify deposit window is active
    require!(
        campaign.is_deposit_window_active(current_timestamp),
        if current_timestamp < campaign.start_ts {
            TokenDepositCampaignError::DepositsNotStarted
        } else {
            TokenDepositCampaignError::DepositsEnded
        }
    );

    // Verify mint is allowed
    require!(
        campaign.is_mint_allowed(&ctx.accounts.mint.key()),
        TokenDepositCampaignError::InvalidMint
    );

    // Transfer tokens from user to vault
    let transfer_ctx = CpiContext::new(
        ctx.accounts.token_program.to_account_info(),
        Transfer {
            from: ctx.accounts.user_token_account.to_account_info(),
            to: ctx.accounts.vault_token_account.to_account_info(),
            authority: ctx.accounts.user.to_account_info(),
        },
    );

    anchor_spl::token::transfer(transfer_ctx, amount)?;

    // Update user deposit record
    if user_deposit.is_first_deposit() {
        // First deposit for this user/campaign/mint combination
        user_deposit.initialize_first_deposit(
            campaign.key(),
            ctx.accounts.user.key(),
            ctx.accounts.mint.key(),
            amount,
            current_timestamp,
            ctx.bumps.user_deposit,
        );
    } else {
        // Subsequent deposit
        user_deposit.add_deposit(amount, current_timestamp)?;
    }

    // Update campaign total deposits count
    campaign.total_deposits_count = campaign.total_deposits_count
        .checked_add(1)
        .ok_or(TokenDepositCampaignError::InvalidAmount)?;

    msg!(
        "User {} deposited {} tokens of mint {} to campaign {}",
        ctx.accounts.user.key(),
        amount,
        ctx.accounts.mint.key(),
        campaign_id
    );

	Ok(())
}