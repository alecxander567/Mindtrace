-- CreateTable
CREATE TABLE "self_reflections" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "occurred_at" TIMESTAMPTZ(3) NOT NULL,
    "mood" VARCHAR(20),
    "energy" VARCHAR(20),
    "context" TEXT,
    "what_happened" TEXT NOT NULL,
    "how_i_felt" TEXT,
    "detailed_narrative" TEXT,
    "interpretation" TEXT,
    "status" VARCHAR(20) NOT NULL DEFAULT 'draft',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "self_reflections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "self_reflection_questions" (
    "id" UUID NOT NULL,
    "self_reflection_id" UUID NOT NULL,
    "question_text" TEXT NOT NULL,
    "question_type" VARCHAR(20) NOT NULL,
    "options_json" JSONB,
    "display_order" INTEGER NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "self_reflection_questions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "self_reflection_answers" (
    "id" UUID NOT NULL,
    "question_id" UUID NOT NULL,
    "answer_text" TEXT NOT NULL,
    "answered_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "self_reflection_answers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "self_reflection_reports" (
    "id" UUID NOT NULL,
    "self_reflection_id" UUID NOT NULL,
    "report_version" INTEGER NOT NULL,
    "model_provider" VARCHAR(60) NOT NULL,
    "model_name" VARCHAR(120) NOT NULL,
    "prompt_version" VARCHAR(40) NOT NULL,
    "report_json" JSONB NOT NULL,
    "generated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "is_current" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "self_reflection_reports_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "self_reflections_user_id_occurred_at_idx" ON "self_reflections"("user_id", "occurred_at");

-- CreateIndex
CREATE INDEX "self_reflection_questions_self_reflection_id_display_order_idx" ON "self_reflection_questions"("self_reflection_id", "display_order");

-- CreateIndex
CREATE UNIQUE INDEX "self_reflection_answers_question_id_key" ON "self_reflection_answers"("question_id");

-- CreateIndex
CREATE INDEX "self_reflection_reports_self_reflection_id_is_current_idx" ON "self_reflection_reports"("self_reflection_id", "is_current");

-- CreateIndex
CREATE UNIQUE INDEX "self_reflection_reports_self_reflection_id_report_version_key" ON "self_reflection_reports"("self_reflection_id", "report_version");

-- AddForeignKey
ALTER TABLE "self_reflections" ADD CONSTRAINT "self_reflections_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "self_reflection_questions" ADD CONSTRAINT "self_reflection_questions_self_reflection_id_fkey" FOREIGN KEY ("self_reflection_id") REFERENCES "self_reflections"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "self_reflection_answers" ADD CONSTRAINT "self_reflection_answers_question_id_fkey" FOREIGN KEY ("question_id") REFERENCES "self_reflection_questions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "self_reflection_reports" ADD CONSTRAINT "self_reflection_reports_self_reflection_id_fkey" FOREIGN KEY ("self_reflection_id") REFERENCES "self_reflections"("id") ON DELETE CASCADE ON UPDATE CASCADE;

