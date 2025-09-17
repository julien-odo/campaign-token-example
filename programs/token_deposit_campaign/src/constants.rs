use anchor_lang::prelude::*;

#[constant]
pub const SEED: &str = "anchor";
pub const CAMPAIGN_STATUS_INITIALIZED: u8 = 0;
pub const CAMPAIGN_STATUS_OPEN: u8 = 1;
pub const CAMPAIGN_STATUS_CLOSED: u8 = 2;
