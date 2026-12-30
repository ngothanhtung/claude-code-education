import { MigrationInterface, QueryRunner } from "typeorm";

export class AddTrialEntries1798571816839 implements MigrationInterface {
    name = 'AddTrialEntries1798571816839'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "log_entries" DROP CONSTRAINT "log_entries_kind"`);
        await queryRunner.query(`ALTER TABLE "log_entries" ADD "started_at" TIMESTAMP WITH TIME ZONE`);
        await queryRunner.query(`ALTER TABLE "log_entries" ADD "score" numeric(5,2)`);
        await queryRunner.query(`ALTER TABLE "log_entries" ADD "max_score" numeric(5,2)`);
        await queryRunner.query(`ALTER TABLE "log_entries" ADD "essays" integer`);
        await queryRunner.query(`ALTER TABLE "log_entries" ADD "questions" jsonb`);
        await queryRunner.query(`ALTER TABLE "log_entries" ALTER COLUMN "question" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "log_entries" ALTER COLUMN "result" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "log_entries" ALTER COLUMN "answers" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "log_entries" ADD CONSTRAINT "log_entries_essays" CHECK ("essays" >= 0)`);
        await queryRunner.query(`ALTER TABLE "log_entries" ADD CONSTRAINT "log_entries_time" CHECK ("started_at" <= "done_at")`);
        await queryRunner.query(`ALTER TABLE "log_entries" ADD CONSTRAINT "log_entries_score" CHECK ("score" >= 0 AND "score" <= "max_score")`);
        await queryRunner.query(`ALTER TABLE "log_entries" ADD CONSTRAINT "log_entries_shape" CHECK (CASE "kind"
  WHEN 'luyen-de' THEN num_nulls("question", "result", "answers") = 0 AND num_nonnulls("started_at", "score", "max_score", "essays", "questions") = 0
  WHEN 'thi-thu' THEN num_nulls("started_at", "score", "max_score", "essays", "questions") = 0 AND num_nonnulls("question", "result", "answers") = 0
  ELSE false END)`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "log_entries" DROP CONSTRAINT "log_entries_shape"`);
        await queryRunner.query(`ALTER TABLE "log_entries" DROP CONSTRAINT "log_entries_score"`);
        await queryRunner.query(`ALTER TABLE "log_entries" DROP CONSTRAINT "log_entries_time"`);
        await queryRunner.query(`ALTER TABLE "log_entries" DROP CONSTRAINT "log_entries_essays"`);
        await queryRunner.query(`ALTER TABLE "log_entries" ALTER COLUMN "answers" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "log_entries" ALTER COLUMN "result" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "log_entries" ALTER COLUMN "question" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "log_entries" DROP COLUMN "questions"`);
        await queryRunner.query(`ALTER TABLE "log_entries" DROP COLUMN "essays"`);
        await queryRunner.query(`ALTER TABLE "log_entries" DROP COLUMN "max_score"`);
        await queryRunner.query(`ALTER TABLE "log_entries" DROP COLUMN "score"`);
        await queryRunner.query(`ALTER TABLE "log_entries" DROP COLUMN "started_at"`);
        await queryRunner.query(`ALTER TABLE "log_entries" ADD CONSTRAINT "log_entries_kind" CHECK ((kind = 'luyen-de'::text))`);
    }

}
