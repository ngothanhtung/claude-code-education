import { MigrationInterface, QueryRunner } from "typeorm";

export class AddGoogleAccounts1798572940800 implements MigrationInterface {
    name = 'AddGoogleAccounts1798572940800'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "accounts" ADD "google_id" text`);
        await queryRunner.query(`ALTER TABLE "accounts" ADD CONSTRAINT "UQ_40cc98e2fa7c969876b1f270caa" UNIQUE ("google_id")`);
        await queryRunner.query(`ALTER TABLE "accounts" ALTER COLUMN "username" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "accounts" ALTER COLUMN "password_hash" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "accounts" ADD CONSTRAINT "accounts_sign_in" CHECK (CASE WHEN "google_id" IS NULL
  THEN num_nulls("username", "password_hash") = 0
  ELSE num_nonnulls("username", "password_hash", "temp_password_until") = 0 END)`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "accounts" DROP CONSTRAINT "accounts_sign_in"`);
        await queryRunner.query(`ALTER TABLE "accounts" ALTER COLUMN "password_hash" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "accounts" ALTER COLUMN "username" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "accounts" DROP CONSTRAINT "UQ_40cc98e2fa7c969876b1f270caa"`);
        await queryRunner.query(`ALTER TABLE "accounts" DROP COLUMN "google_id"`);
    }

}
