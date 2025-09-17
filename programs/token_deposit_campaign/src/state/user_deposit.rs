use anchor_lang::prelude::*;

#[account]
pub struct UserDeposit {
	pub campaign: Pubkey,
	pub user: Pubkey,
	pub mint: Pubkey,
	pub amount: u64,
	pub deposit_count: u32,
	pub first_deposit_ts: i64,
	pub last_deposit_ts: i64,
	pub bump: u8,
}

impl UserDeposit {
    /// Check if this is the first deposit for this user/campaign/mint combination
    pub fn is_first_deposit(&self) -> bool {
        self.amount == 0
    }

    /// Initialize the user deposit record for the first deposit
    pub fn initialize_first_deposit(
        &mut self,
        campaign: Pubkey,
        user: Pubkey,
        mint: Pubkey,
        amount: u64,
        timestamp: i64,
        bump: u8,
    ) {
        self.campaign = campaign;
        self.user = user;
        self.mint = mint;
        self.amount = amount;
        self.deposit_count = 1;
        self.first_deposit_ts = timestamp;
        self.last_deposit_ts = timestamp;
        self.bump = bump;
    }

    /// Add a subsequent deposit to the existing record
    pub fn add_deposit(&mut self, amount: u64, timestamp: i64) -> Result<()> {
        self.amount = self.amount
            .checked_add(amount)
            .ok_or(crate::TokenDepositCampaignError::InvalidAmount)?;
        
        self.deposit_count = self.deposit_count
            .checked_add(1)
            .ok_or(crate::TokenDepositCampaignError::InvalidAmount)?;
        
        self.last_deposit_ts = timestamp;
        
        Ok(())
    }
}