-- CreateTable
CREATE TABLE `person_profiles` (
    `id` VARCHAR(36) NOT NULL,
    `user_id` VARCHAR(36) NOT NULL,
    `display_name` VARCHAR(120) NOT NULL,
    `relationship_type` VARCHAR(40) NULL,
    `private_notes` TEXT NULL,
    `monitoring_status` VARCHAR(20) NOT NULL DEFAULT 'active',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `person_profiles_user_id_monitoring_status_idx`(`user_id`, `monitoring_status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `interactions` (
    `id` VARCHAR(36) NOT NULL,
    `user_id` VARCHAR(36) NOT NULL,
    `person_profile_id` VARCHAR(36) NOT NULL,
    `occurred_at` DATETIME(3) NOT NULL,
    `interaction_channel` VARCHAR(20) NOT NULL,
    `context` TEXT NULL,
    `initial_observation` TEXT NOT NULL,
    `detailed_narrative` TEXT NULL,
    `user_reflection` TEXT NULL,
    `user_interpretation` TEXT NULL,
    `status` VARCHAR(20) NOT NULL DEFAULT 'draft',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `interactions_user_id_person_profile_id_occurred_at_idx`(`user_id`, `person_profile_id`, `occurred_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `follow_up_questions` (
    `id` VARCHAR(36) NOT NULL,
    `interaction_id` VARCHAR(36) NOT NULL,
    `question_text` TEXT NOT NULL,
    `question_type` VARCHAR(20) NOT NULL,
    `options_json` JSON NULL,
    `display_order` INTEGER NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `follow_up_questions_interaction_id_display_order_idx`(`interaction_id`, `display_order`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `question_answers` (
    `id` VARCHAR(36) NOT NULL,
    `question_id` VARCHAR(36) NOT NULL,
    `answer_text` TEXT NOT NULL,
    `answered_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `question_answers_question_id_key`(`question_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `person_profiles` ADD CONSTRAINT `person_profiles_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `interactions` ADD CONSTRAINT `interactions_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `interactions` ADD CONSTRAINT `interactions_person_profile_id_fkey` FOREIGN KEY (`person_profile_id`) REFERENCES `person_profiles`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `follow_up_questions` ADD CONSTRAINT `follow_up_questions_interaction_id_fkey` FOREIGN KEY (`interaction_id`) REFERENCES `interactions`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `question_answers` ADD CONSTRAINT `question_answers_question_id_fkey` FOREIGN KEY (`question_id`) REFERENCES `follow_up_questions`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
