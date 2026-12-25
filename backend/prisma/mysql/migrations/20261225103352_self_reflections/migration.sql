-- CreateTable
CREATE TABLE `self_reflections` (
    `id` VARCHAR(36) NOT NULL,
    `user_id` VARCHAR(36) NOT NULL,
    `occurred_at` DATETIME(3) NOT NULL,
    `mood` VARCHAR(20) NULL,
    `energy` VARCHAR(20) NULL,
    `context` TEXT NULL,
    `what_happened` TEXT NOT NULL,
    `how_i_felt` TEXT NULL,
    `detailed_narrative` TEXT NULL,
    `interpretation` TEXT NULL,
    `status` VARCHAR(20) NOT NULL DEFAULT 'draft',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `self_reflections_user_id_occurred_at_idx`(`user_id`, `occurred_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `self_reflection_questions` (
    `id` VARCHAR(36) NOT NULL,
    `self_reflection_id` VARCHAR(36) NOT NULL,
    `question_text` TEXT NOT NULL,
    `question_type` VARCHAR(20) NOT NULL,
    `options_json` JSON NULL,
    `display_order` INTEGER NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `self_reflection_questions_self_reflection_id_display_order_idx`(`self_reflection_id`, `display_order`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `self_reflection_answers` (
    `id` VARCHAR(36) NOT NULL,
    `question_id` VARCHAR(36) NOT NULL,
    `answer_text` TEXT NOT NULL,
    `answered_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `self_reflection_answers_question_id_key`(`question_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `self_reflection_reports` (
    `id` VARCHAR(36) NOT NULL,
    `self_reflection_id` VARCHAR(36) NOT NULL,
    `report_version` INTEGER NOT NULL,
    `model_provider` VARCHAR(60) NOT NULL,
    `model_name` VARCHAR(120) NOT NULL,
    `prompt_version` VARCHAR(40) NOT NULL,
    `report_json` JSON NOT NULL,
    `generated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `is_current` BOOLEAN NOT NULL DEFAULT true,

    INDEX `self_reflection_reports_self_reflection_id_is_current_idx`(`self_reflection_id`, `is_current`),
    UNIQUE INDEX `self_reflection_reports_self_reflection_id_report_version_key`(`self_reflection_id`, `report_version`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `self_reflections` ADD CONSTRAINT `self_reflections_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `self_reflection_questions` ADD CONSTRAINT `self_reflection_questions_self_reflection_id_fkey` FOREIGN KEY (`self_reflection_id`) REFERENCES `self_reflections`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `self_reflection_answers` ADD CONSTRAINT `self_reflection_answers_question_id_fkey` FOREIGN KEY (`question_id`) REFERENCES `self_reflection_questions`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `self_reflection_reports` ADD CONSTRAINT `self_reflection_reports_self_reflection_id_fkey` FOREIGN KEY (`self_reflection_id`) REFERENCES `self_reflections`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

