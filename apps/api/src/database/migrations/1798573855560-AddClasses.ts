import { MigrationInterface, QueryRunner } from "typeorm";

export class AddClasses1798573855560 implements MigrationInterface {
    name = 'AddClasses1798573855560'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "classes" ("id" uuid NOT NULL DEFAULT uuidv7(), "teacher_id" uuid NOT NULL, "name" text NOT NULL, "code" text NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_cf7491878e0fca8599438629988" UNIQUE ("code"), CONSTRAINT "classes_code_format" CHECK ("code" ~ '^[A-Z0-9]{6}$'), CONSTRAINT "classes_name_length" CHECK (char_length(btrim("name")) BETWEEN 1 AND 60), CONSTRAINT "PK_e207aa15404e9b2ce35910f9f7f" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_b34c92e413c4debb6e0f23fed4" ON "classes"  ("teacher_id") `);
        await queryRunner.query(`CREATE TABLE "class_members" ("class_id" uuid NOT NULL, "account_id" uuid NOT NULL, "joined_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_fcd1659f2dfb9ae418059d1129d" PRIMARY KEY ("class_id", "account_id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_b896c91c8475ce2440d5ce00b9" ON "class_members"  ("account_id") `);
        await queryRunner.query(`ALTER TABLE "accounts" ADD "teacher_since" TIMESTAMP WITH TIME ZONE`);
        await queryRunner.query(`ALTER TABLE "classes" ADD CONSTRAINT "FK_b34c92e413c4debb6e0f23fed46" FOREIGN KEY ("teacher_id") REFERENCES "accounts"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "class_members" ADD CONSTRAINT "FK_2ace5ca20caf6953506af45c935" FOREIGN KEY ("class_id") REFERENCES "classes"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "class_members" ADD CONSTRAINT "FK_b896c91c8475ce2440d5ce00b9a" FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "class_members" DROP CONSTRAINT "FK_b896c91c8475ce2440d5ce00b9a"`);
        await queryRunner.query(`ALTER TABLE "class_members" DROP CONSTRAINT "FK_2ace5ca20caf6953506af45c935"`);
        await queryRunner.query(`ALTER TABLE "classes" DROP CONSTRAINT "FK_b34c92e413c4debb6e0f23fed46"`);
        await queryRunner.query(`ALTER TABLE "accounts" DROP COLUMN "teacher_since"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_b896c91c8475ce2440d5ce00b9"`);
        await queryRunner.query(`DROP TABLE "class_members"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_b34c92e413c4debb6e0f23fed4"`);
        await queryRunner.query(`DROP TABLE "classes"`);
    }

}
