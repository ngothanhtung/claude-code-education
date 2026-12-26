import { MigrationInterface, QueryRunner } from "typeorm";

export class AddLabProgress1798306341859 implements MigrationInterface {
    name = 'AddLabProgress1798306341859'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "lab_progress" ("learner_id" uuid NOT NULL, "experiment_id" text NOT NULL, "version" text NOT NULL, "bench" jsonb, "steps" jsonb, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_62478f566bacb994f280a1b0990" PRIMARY KEY ("learner_id", "experiment_id"))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "lab_progress"`);
    }

}
