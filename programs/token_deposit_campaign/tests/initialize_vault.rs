pub mod common;

use std::str::FromStr;
use {
    common::{
		get_program_test,
		token_deposit_campaign_ix_interface,
	},
    solana_program_test::tokio,
    solana_sdk::{
        account::Account, pubkey::Pubkey, rent::Rent, signature::Keypair, signer::Signer, system_program,
    },
};


#[tokio::test]
async fn initialize_vault_ix_success() {
	let mut program_test = get_program_test();

	// PROGRAMS
	program_test.prefer_bpf(true);

	program_test.add_program(
		"account_compression",
		Pubkey::from_str("cmtDvXumGCrqC1Age74AVPhSRVXJMd8PJS91L8KbNCK").unwrap(),
		None,
	);

	program_test.add_program(
		"noop",
		Pubkey::from_str("noopb9bkMVfRPU8AsbpTUg8AQkHtKwMYZiFUjNRtMmV").unwrap(),
		None,
	);

	program_test.add_program(
		"spl_token",
		anchor_spl::token::ID,
		None,
	);

	program_test.add_program(
		"spl_associated_token_account",
		anchor_spl::associated_token::ID,
		None,
	);

	// DATA
	let campaign_id: u64 = Default::default();

	// KEYPAIR
	let fee_payer_keypair = Keypair::new();
	let admin_keypair = Keypair::new();
	let mint_keypair = Keypair::new();

	// PUBKEY
	let fee_payer_pubkey = fee_payer_keypair.pubkey();
	let admin_pubkey = admin_keypair.pubkey();
	let mint_pubkey = mint_keypair.pubkey();
	let token_program_pubkey = anchor_spl::token::ID;
	let system_program_pubkey = system_program::ID;
	let associated_token_program_pubkey = anchor_spl::associated_token::ID;

	// PDA
	let (campaign_pda, _campaign_pda_bump) = Pubkey::find_program_address(
		&[
			b"campaign",
			admin_pubkey.as_ref(),
			campaign_id.to_le_bytes().as_ref(),
		],
		&token_deposit_campaign::ID,
	);

	let (vault_authority_pda, _vault_authority_pda_bump) = Pubkey::find_program_address(
		&[
			b"vault_authority",
			campaign_pda.as_ref(),
		],
		&token_deposit_campaign::ID,
	);

	let vault_token_account_pubkey = anchor_spl::associated_token::get_associated_token_address(
		&vault_authority_pda,
		&mint_pubkey,
	);

	// ACCOUNT PROGRAM TEST SETUP
	program_test.add_account(
		fee_payer_pubkey,
		Account {
			lamports: 1_000_000_000_000,
			data: vec![],
			owner: system_program::ID,
			executable: false,
			rent_epoch: 0,
		},
	);

	program_test.add_account(
		admin_pubkey,
		Account {
			lamports: 0,
			data: vec![],
			owner: system_program::ID,
			executable: false,
			rent_epoch: 0,
		},
	);

	// INSTRUCTIONS
	let (mut banks_client, _, recent_blockhash) = program_test.start().await;

	let ix = token_deposit_campaign_ix_interface::initialize_vault_ix_setup(
		&fee_payer_keypair,
		campaign_pda,
		vault_token_account_pubkey,
		vault_authority_pda,
		mint_pubkey,
		&admin_keypair,
		system_program_pubkey,
		token_program_pubkey,
		associated_token_program_pubkey,
		campaign_id,
		recent_blockhash,
	);

	let result = banks_client.process_transaction(ix).await;

	// ASSERTIONS
	assert!(result.is_ok());

}