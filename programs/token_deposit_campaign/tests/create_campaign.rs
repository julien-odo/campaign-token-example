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
async fn create_campaign_ix_success() {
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

	// DATA
	let campaign_id: u64 = Default::default();
	let start_ts: i64 = Default::default();
	let end_ts: i64 = Default::default();
	let allowed_mints: Vec<Pubkey> = vec![Pubkey::default()];

	// KEYPAIR
	let fee_payer_keypair = Keypair::new();
	let admin_keypair = Keypair::new();

	// PUBKEY
	let fee_payer_pubkey = fee_payer_keypair.pubkey();
	let admin_pubkey = admin_keypair.pubkey();

	// EXECUTABLE PUBKEY
	let system_program_pubkey = system_program::ID;

	// PDA
	let (campaign_pda, _campaign_pda_bump) = Pubkey::find_program_address(
		&[
			b"campaign",
			admin_pubkey.as_ref(),
			campaign_id.to_le_bytes().as_ref(),
		],
		&token_deposit_campaign::ID,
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

	let ix = token_deposit_campaign_ix_interface::create_campaign_ix_setup(
		&fee_payer_keypair,
		campaign_pda,
		&admin_keypair,
		system_program_pubkey,
		campaign_id,
		start_ts,
		end_ts,
		allowed_mints,
		recent_blockhash,
	);

	let result = banks_client.process_transaction(ix).await;

	// ASSERTIONS
	assert!(result.is_ok());

}