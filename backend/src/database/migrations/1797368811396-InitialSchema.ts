import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialSchema1797368811396 implements MigrationInterface {
    name = 'InitialSchema1797368811396'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "price_history" ("id" SERIAL NOT NULL, "coin_id" integer NOT NULL, "price" numeric(20,8) NOT NULL, "recorded_at" TIMESTAMP WITH TIME ZONE NOT NULL, CONSTRAINT "UQ_6ad0be82bed7547bde230022504" UNIQUE ("coin_id", "recorded_at"), CONSTRAINT "PK_e41e25472373d4b574b153229e9" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "coins" ("id" SERIAL NOT NULL, "coingecko_id" character varying NOT NULL, "name" character varying NOT NULL, "symbol" character varying(20) NOT NULL, "image_url" character varying, "current_price" numeric(20,8) NOT NULL, "market_cap" numeric(24,2), "market_cap_rank" integer, "price_change_24h" numeric(10,4), "last_synced_at" TIMESTAMP WITH TIME ZONE NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_20a2de05e407799858f62e26b67" UNIQUE ("coingecko_id"), CONSTRAINT "PK_af01e5dcef2c05e6385611205c6" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."alerts_condition_enum" AS ENUM('above', 'below')`);
        await queryRunner.query(`CREATE TYPE "public"."alerts_status_enum" AS ENUM('active', 'triggered')`);
        await queryRunner.query(`CREATE TABLE "alerts" ("id" SERIAL NOT NULL, "coin_id" integer NOT NULL, "condition" "public"."alerts_condition_enum" NOT NULL, "target_price" numeric(20,8) NOT NULL, "note" character varying(255), "status" "public"."alerts_status_enum" NOT NULL DEFAULT 'active', "triggered_at" TIMESTAMP WITH TIME ZONE, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_60f895662df096bfcdfab7f4b96" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "price_history" ADD CONSTRAINT "FK_51b39c4876f89ce7311edded65d" FOREIGN KEY ("coin_id") REFERENCES "coins"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "alerts" ADD CONSTRAINT "FK_0cdab8adc2b06e20b2e52054e7e" FOREIGN KEY ("coin_id") REFERENCES "coins"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "alerts" DROP CONSTRAINT "FK_0cdab8adc2b06e20b2e52054e7e"`);
        await queryRunner.query(`ALTER TABLE "price_history" DROP CONSTRAINT "FK_51b39c4876f89ce7311edded65d"`);
        await queryRunner.query(`DROP TABLE "alerts"`);
        await queryRunner.query(`DROP TYPE "public"."alerts_status_enum"`);
        await queryRunner.query(`DROP TYPE "public"."alerts_condition_enum"`);
        await queryRunner.query(`DROP TABLE "coins"`);
        await queryRunner.query(`DROP TABLE "price_history"`);
    }

}
