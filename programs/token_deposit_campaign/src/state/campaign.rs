use anchor_lang::prelude::*;
use crate::{CAMPAIGN_STATUS_INITIALIZED, CAMPAIGN_STATUS_OPEN, CAMPAIGN_STATUS_CLOSED};

#[account]
pub struct Campaign {
	pub admin: Pubkey,
	pub campaign_id: u64,
	pub start_ts: i64,
	pub end_ts: i64,
	pub allowed_mints: Vec<Pubkey>,
	pub status: u8,
	pub total_deposits_count: u64,
	pub bump: u8,
}

impl Campaign {
    /// Check if the campaign is in Initialized status
    pub fn is_initialized(&self) -> bool {
        self.status == CAMPAIGN_STATUS_INITIALIZED
    }

    /// Check if the campaign is in Open status
    pub fn is_open(&self) -> bool {
        self.status == CAMPAIGN_STATUS_OPEN
    }

    /// Check if the campaign is in Closed status
    pub fn is_closed(&self) -> bool {
        self.status == CAMPAIGN_STATUS_CLOSED
    }

    /// Check if deposits are currently allowed based on timestamp
    pub fn is_deposit_window_active(&self, current_timestamp: i64) -> bool {
        current_timestamp >= self.start_ts && current_timestamp <= self.end_ts
    }

    /// Check if a mint is allowed for deposits
    pub fn is_mint_allowed(&self, mint: &Pubkey) -> bool {
        self.allowed_mints.contains(mint)
    }

    /// Check if the campaign can be closed (end timestamp has passed)
    pub fn can_be_closed(&self, current_timestamp: i64) -> bool {
        current_timestamp > self.end_ts
    }
}