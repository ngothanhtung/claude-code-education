import { MigrationInterface, QueryRunner } from "typeorm";

export class AddLoginLimits1798569677690 implements MigrationInterface {
    name = 'AddLoginLimits1798569677690'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "login_attempts" ("name_hash" text NOT NULL, "failures" integer NOT NULL, "locked_until" TIMESTAMP WITH TIME ZONE, "last_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "login_attempts_failures" CHECK ("failures" >= 1), CONSTRAINT "PK_6b8ad0a9806b084ea2fd856bd4a" PRIMARY KEY ("name_hash"))`);
        await queryRunner.query(`CREATE INDEX "IDX_a1bd3bbd05696be6dad1a85001" ON "login_attempts"  ("last_at") `);
        await queryRunner.query(`ALTER TABLE "accounts" ADD "temp_password_until" TIMESTAMP WITH TIME ZONE`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "accounts" DROP COLUMN "temp_password_until"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_a1bd3bbd05696be6dad1a85001"`);
        await queryRunner.query(`DROP TABLE "login_attempts"`);
    }

}
