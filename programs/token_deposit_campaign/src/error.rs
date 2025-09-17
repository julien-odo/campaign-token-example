use anchor_lang::prelude::*;

#[error_code]
pub enum TokenDepositCampaignError {
	#[msg("Campaign is not in Open status")]
	CampaignNotOpen,
	#[msg("Campaign is not in Initialized status")]
	CampaignNotInitialized,
	#[msg("Campaign is already open")]
	CampaignAlreadyOpen,
	#[msg("Campaign is already closed")]
	CampaignAlreadyClosed,
	#[msg("Deposit period has not started yet")]
	DepositsNotStarted,
	#[msg("Deposit period has ended")]
	DepositsEnded,
	#[msg("This mint is not allowed for deposits in this campaign")]
	InvalidMint,
	#[msg("Deposit amount must be greater than zero")]
	InvalidAmount,
	#[msg("Only the campaign admin can perform this action")]
	UnauthorizedAdmin,
	#[msg("End timestamp must be after start timestamp")]
	InvalidTimestamps,
	#[msg("Campaign cannot be closed before end timestamp")]
	CampaignNotEnded,
}
