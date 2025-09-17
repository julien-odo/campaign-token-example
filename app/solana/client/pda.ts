import {PublicKey} from "@solana/web3.js";
import BN from "bn.js";

export type CampaignSeeds = {
    admin: PublicKey, 
    campaignId: bigint, 
};

export const deriveCampaignPDA = (
    seeds: CampaignSeeds,
    programId: PublicKey
): [PublicKey, number] => {
    return PublicKey.findProgramAddressSync(
        [
            Buffer.from("campaign"),
            seeds.admin.toBuffer(),
            Buffer.from(BigUint64Array.from([seeds.campaignId]).buffer),
        ],
        programId,
    )
};

export type UserDepositSeeds = {
    campaign: PublicKey, 
    user: PublicKey, 
    mint: PublicKey, 
};

export const deriveUserDepositPDA = (
    seeds: UserDepositSeeds,
    programId: PublicKey
): [PublicKey, number] => {
    return PublicKey.findProgramAddressSync(
        [
            Buffer.from("user_deposit"),
            seeds.campaign.toBuffer(),
            seeds.user.toBuffer(),
            seeds.mint.toBuffer(),
        ],
        programId,
    )
};

export type VaultAuthoritySeeds = {
    campaign: PublicKey, 
};

export const deriveVaultAuthorityPDA = (
    seeds: VaultAuthoritySeeds,
    programId: PublicKey
): [PublicKey, number] => {
    return PublicKey.findProgramAddressSync(
        [
            Buffer.from("vault_authority"),
            seeds.campaign.toBuffer(),
        ],
        programId,
    )
};

export module CslSplTokenPDAs {
    export type AccountSeeds = {
        wallet: PublicKey, 
        tokenProgram: PublicKey, 
        mint: PublicKey, 
    };
    
    export const deriveAccountPDA = (
        seeds: AccountSeeds,
        programId: PublicKey
    ): [PublicKey, number] => {
        return PublicKey.findProgramAddressSync(
            [
                seeds.wallet.toBuffer(),
                seeds.tokenProgram.toBuffer(),
                seeds.mint.toBuffer(),
            ],
            programId,
        )
    };
    
}

export module CslSplAssocTokenPDAs {
    export module CslSplTokenPDAs {
        export type AccountSeeds = {
            wallet: PublicKey, 
            tokenProgram: PublicKey, 
            mint: PublicKey, 
        };
        
        export const deriveAccountPDA = (
            seeds: AccountSeeds,
            programId: PublicKey
        ): [PublicKey, number] => {
            return PublicKey.findProgramAddressSync(
                [
                    seeds.wallet.toBuffer(),
                    seeds.tokenProgram.toBuffer(),
                    seeds.mint.toBuffer(),
                ],
                programId,
            )
        };
        
    }
    
}

