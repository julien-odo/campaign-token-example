use {
	token_deposit_campaign::{
			entry,
			ID as PROGRAM_ID,
	},
	solana_sdk::{
		entrypoint::{ProcessInstruction, ProgramResult},
		pubkey::Pubkey,
	},
	anchor_lang::prelude::AccountInfo,
	solana_program_test::*,
};

// Type alias for the entry function pointer used to convert the entry function into a ProcessInstruction function pointer.
pub type ProgramEntry = for<'info> fn(
	program_id: &Pubkey,
	accounts: &'info [AccountInfo<'info>],
	instruction_data: &[u8],
) -> ProgramResult;

// Macro to convert the entry function into a ProcessInstruction function pointer.
#[macro_export]
macro_rules! convert_entry {
	($entry:expr) => {
		// Use unsafe block to perform memory transmutation.
		unsafe { core::mem::transmute::<ProgramEntry, ProcessInstruction>($entry) }
	};
}

pub fn get_program_test() -> ProgramTest {
	let program_test = ProgramTest::new(
		"token_deposit_campaign",
		PROGRAM_ID,
		processor!(convert_entry!(entry)),
	);
	program_test
}
	
pub mod token_deposit_campaign_ix_interface {

	use {
		solana_sdk::{
			hash::Hash,
			signature::{Keypair, Signer},
			instruction::Instruction,
			pubkey::Pubkey,
			transaction::Transaction,
		},
		token_deposit_campaign::{
			ID as PROGRAM_ID,
			accounts as token_deposit_campaign_accounts,
			instruction as token_deposit_campaign_instruction,
		},
		anchor_lang::{
			prelude::*,
			InstructionData,
		}
	};

	pub fn create_campaign_ix_setup(
		fee_payer: &Keypair,
		campaign: Pubkey,
		admin: &Keypair,
		system_program: Pubkey,
		campaign_id: u64,
		start_ts: i64,
		end_ts: i64,
		allowed_mints: Vec<Pubkey>,
		recent_blockhash: Hash,
	) -> Transaction {
		let accounts = token_deposit_campaign_accounts::CreateCampaign {
			fee_payer: fee_payer.pubkey(),
			campaign: campaign,
			admin: admin.pubkey(),
			system_program: system_program,
		};

		let data = 	token_deposit_campaign_instruction::CreateCampaign {
				campaign_id,
				start_ts,
				end_ts,
				allowed_mints,
		};		let instruction = Instruction::new_with_bytes(PROGRAM_ID, &data.data(), accounts.to_account_metas(None));
		let mut transaction = Transaction::new_with_payer(
			&[instruction], 
			Some(&fee_payer.pubkey()),
		);

		transaction.sign(&[
			&fee_payer,
			&admin,
		], recent_blockhash);

		return transaction;
	}

	pub fn open_campaign_ix_setup(
		fee_payer: &Keypair,
		campaign: Pubkey,
		admin: &Keypair,
		campaign_id: u64,
		recent_blockhash: Hash,
	) -> Transaction {
		let accounts = token_deposit_campaign_accounts::OpenCampaign {
			fee_payer: fee_payer.pubkey(),
			campaign: campaign,
			admin: admin.pubkey(),
		};

		let data = 	token_deposit_campaign_instruction::OpenCampaign {
				campaign_id,
		};		let instruction = Instruction::new_with_bytes(PROGRAM_ID, &data.data(), accounts.to_account_metas(None));
		let mut transaction = Transaction::new_with_payer(
			&[instruction], 
			Some(&fee_payer.pubkey()),
		);

		transaction.sign(&[
			&fee_payer,
			&admin,
		], recent_blockhash);

		return transaction;
	}

	pub fn deposit_tokens_ix_setup(
		fee_payer: &Keypair,
		campaign: Pubkey,
		user_deposit: Pubkey,
		user: &Keypair,
		user_token_account: Pubkey,
		vault_token_account: Pubkey,
		vault_authority: Pubkey,
		mint: Pubkey,
		system_program: Pubkey,
		token_program: Pubkey,
		admin: Pubkey,
		campaign_id: u64,
		amount: u64,
		recent_blockhash: Hash,
	) -> Transaction {
		let accounts = token_deposit_campaign_accounts::DepositTokens {
			fee_payer: fee_payer.pubkey(),
			campaign: campaign,
			user_deposit: user_deposit,
			user: user.pubkey(),
			user_token_account: user_token_account,
			vault_token_account: vault_token_account,
			vault_authority: vault_authority,
			mint: mint,
			system_program: system_program,
			token_program: token_program,
		};

		let data = 	token_deposit_campaign_instruction::DepositTokens {
				admin,
				campaign_id,
				amount,
		};		let instruction = Instruction::new_with_bytes(PROGRAM_ID, &data.data(), accounts.to_account_metas(None));
		let mut transaction = Transaction::new_with_payer(
			&[instruction], 
			Some(&fee_payer.pubkey()),
		);

		transaction.sign(&[
			&fee_payer,
			&user,
		], recent_blockhash);

		return transaction;
	}

	pub fn close_campaign_ix_setup(
		fee_payer: &Keypair,
		campaign: Pubkey,
		admin: &Keypair,
		campaign_id: u64,
		recent_blockhash: Hash,
	) -> Transaction {
		let accounts = token_deposit_campaign_accounts::CloseCampaign {
			fee_payer: fee_payer.pubkey(),
			campaign: campaign,
			admin: admin.pubkey(),
		};

		let data = 	token_deposit_campaign_instruction::CloseCampaign {
				campaign_id,
		};		let instruction = Instruction::new_with_bytes(PROGRAM_ID, &data.data(), accounts.to_account_metas(None));
		let mut transaction = Transaction::new_with_payer(
			&[instruction], 
			Some(&fee_payer.pubkey()),
		);

		transaction.sign(&[
			&fee_payer,
			&admin,
		], recent_blockhash);

		return transaction;
	}

	pub fn initialize_vault_ix_setup(
		fee_payer: &Keypair,
		campaign: Pubkey,
		vault_token_account: Pubkey,
		vault_authority: Pubkey,
		mint: Pubkey,
		admin: &Keypair,
		system_program: Pubkey,
		token_program: Pubkey,
		associated_token_program: Pubkey,
		campaign_id: u64,
		recent_blockhash: Hash,
	) -> Transaction {
		let accounts = token_deposit_campaign_accounts::InitializeVault {
			fee_payer: fee_payer.pubkey(),
			campaign: campaign,
			vault_token_account: vault_token_account,
			vault_authority: vault_authority,
			mint: mint,
			admin: admin.pubkey(),
			system_program: system_program,
			token_program: token_program,
			associated_token_program: associated_token_program,
		};

		let data = 	token_deposit_campaign_instruction::InitializeVault {
				campaign_id,
		};		let instruction = Instruction::new_with_bytes(PROGRAM_ID, &data.data(), accounts.to_account_metas(None));
		let mut transaction = Transaction::new_with_payer(
			&[instruction], 
			Some(&fee_payer.pubkey()),
		);

		transaction.sign(&[
			&fee_payer,
			&admin,
		], recent_blockhash);

		return transaction;
	}

}