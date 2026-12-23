-- CreateTable
CREATE TABLE "analysis_reports" (
    "id" UUID NOT NULL,
    "interaction_id" UUID NOT NULL,
    "report_version" INTEGER NOT NULL,
    "model_provider" VARCHAR(60) NOT NULL,
    "model_name" VARCHAR(120) NOT NULL,
    "prompt_version" VARCHAR(40) NOT NULL,
    "report_json" JSONB NOT NULL,
    "generated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "is_current" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "analysis_reports_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "behavior_observations" (
    "id" UUID NOT NULL,
    "interaction_id" UUID NOT NULL,
    "category" VARCHAR(40) NOT NULL,
    "description" TEXT NOT NULL,
    "polarity" VARCHAR(20) NOT NULL,
    "source_type" VARCHAR(20) NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "behavior_observations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "behavior_patterns" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "person_profile_id" UUID NOT NULL,
    "category" VARCHAR(40) NOT NULL,
    "summary" TEXT NOT NULL,
    "frequency_label" VARCHAR(40) NOT NULL,
    "occurrence_count" INTEGER NOT NULL,
    "relevant_interaction_count" INTEGER NOT NULL,
    "first_observed_at" TIMESTAMPTZ(3) NOT NULL,
    "last_observed_at" TIMESTAMPTZ(3) NOT NULL,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "behavior_patterns_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pattern_occurrences" (
    "id" UUID NOT NULL,
    "behavior_pattern_id" UUID NOT NULL,
    "behavior_observation_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pattern_occurrences_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "analysis_reports_interaction_id_is_current_idx" ON "analysis_reports"("interaction_id", "is_current");

-- CreateIndex
CREATE UNIQUE INDEX "analysis_reports_interaction_id_report_version_key" ON "analysis_reports"("interaction_id", "report_version");

-- CreateIndex
CREATE INDEX "behavior_observations_interaction_id_category_idx" ON "behavior_observations"("interaction_id", "category");

-- CreateIndex
CREATE INDEX "behavior_observations_category_idx" ON "behavior_observations"("category");

-- CreateIndex
CREATE INDEX "behavior_patterns_user_id_person_profile_id_idx" ON "behavior_patterns"("user_id", "person_profile_id");

-- CreateIndex
CREATE UNIQUE INDEX "behavior_patterns_person_profile_id_category_key" ON "behavior_patterns"("person_profile_id", "category");

-- CreateIndex
CREATE INDEX "pattern_occurrences_behavior_observation_id_idx" ON "pattern_occurrences"("behavior_observation_id");

-- CreateIndex
CREATE UNIQUE INDEX "pattern_occurrences_behavior_pattern_id_behavior_observation_key" ON "pattern_occurrences"("behavior_pattern_id", "behavior_observation_id");

-- AddForeignKey
ALTER TABLE "analysis_reports" ADD CONSTRAINT "analysis_reports_interaction_id_fkey" FOREIGN KEY ("interaction_id") REFERENCES "interactions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "behavior_observations" ADD CONSTRAINT "behavior_observations_interaction_id_fkey" FOREIGN KEY ("interaction_id") REFERENCES "interactions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "behavior_patterns" ADD CONSTRAINT "behavior_patterns_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "behavior_patterns" ADD CONSTRAINT "behavior_patterns_person_profile_id_fkey" FOREIGN KEY ("person_profile_id") REFERENCES "person_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pattern_occurrences" ADD CONSTRAINT "pattern_occurrences_behavior_pattern_id_fkey" FOREIGN KEY ("behavior_pattern_id") REFERENCES "behavior_patterns"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pattern_occurrences" ADD CONSTRAINT "pattern_occurrences_behavior_observation_id_fkey" FOREIGN KEY ("behavior_observation_id") REFERENCES "behavior_observations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
