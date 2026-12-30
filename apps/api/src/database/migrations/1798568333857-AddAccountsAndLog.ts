import { MigrationInterface, QueryRunner } from "typeorm";

export class AddAccountsAndLog1798568333857 implements MigrationInterface {
    name = 'AddAccountsAndLog1798568333857'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "accounts" ("id" uuid NOT NULL DEFAULT uuidv7(), "username" text NOT NULL, "display_name" text NOT NULL, "password_hash" text NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_477e3187cedfb5a3ac121e899c9" UNIQUE ("username"), CONSTRAINT "accounts_display_name_length" CHECK (char_length(btrim("display_name")) BETWEEN 1 AND 80), CONSTRAINT "accounts_username_format" CHECK ("username" ~ '^[a-z0-9._-]{3,30}$'), CONSTRAINT "PK_5a7a02c20412299d198e097a8fe" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "sessions" ("token_hash" text NOT NULL, "account_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "last_seen_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_abaa9e068cdd390bc5210f79884" PRIMARY KEY ("token_hash"))`);
        await queryRunner.query(`CREATE INDEX "IDX_da0cf19646ff5c6e3c0284468e" ON "sessions"  ("account_id") `);
        await queryRunner.query(`CREATE TABLE "log_entries" ("account_id" uuid NOT NULL, "id" uuid NOT NULL, "kind" text NOT NULL, "subject" text NOT NULL, "exam" text NOT NULL, "revision" text NOT NULL, "question" integer NOT NULL, "result" text NOT NULL, "answers" jsonb NOT NULL, "done_at" TIMESTAMP WITH TIME ZONE NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "log_entries_question" CHECK ("question" >= 1), CONSTRAINT "log_entries_result" CHECK ("result" IN ('dung', 'mot-phan', 'sai')), CONSTRAINT "log_entries_kind" CHECK ("kind" IN ('luyen-de')), CONSTRAINT "PK_ffa1606f907d6b15d4c2c99123c" PRIMARY KEY ("account_id", "id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_875ab1a51fbd4f71b89879f8b3" ON "log_entries"  ("account_id", "done_at", "id") `);
        await queryRunner.query(`ALTER TABLE "sessions" ADD CONSTRAINT "FK_da0cf19646ff5c6e3c0284468e5" FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "log_entries" ADD CONSTRAINT "FK_8b27d0075d29a572643df766e9e" FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "log_entries" DROP CONSTRAINT "FK_8b27d0075d29a572643df766e9e"`);
        await queryRunner.query(`ALTER TABLE "sessions" DROP CONSTRAINT "FK_da0cf19646ff5c6e3c0284468e5"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_875ab1a51fbd4f71b89879f8b3"`);
        await queryRunner.query(`DROP TABLE "log_entries"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_da0cf19646ff5c6e3c0284468e"`);
        await queryRunner.query(`DROP TABLE "sessions"`);
        await queryRunner.query(`DROP TABLE "accounts"`);
    }

}
