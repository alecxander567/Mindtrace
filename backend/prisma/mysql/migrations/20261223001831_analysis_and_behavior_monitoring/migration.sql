-- CreateTable
CREATE TABLE `analysis_reports` (
    `id` VARCHAR(36) NOT NULL,
    `interaction_id` VARCHAR(36) NOT NULL,
    `report_version` INTEGER NOT NULL,
    `model_provider` VARCHAR(60) NOT NULL,
    `model_name` VARCHAR(120) NOT NULL,
    `prompt_version` VARCHAR(40) NOT NULL,
    `report_json` JSON NOT NULL,
    `generated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `is_current` BOOLEAN NOT NULL DEFAULT true,

    INDEX `analysis_reports_interaction_id_is_current_idx`(`interaction_id`, `is_current`),
    UNIQUE INDEX `analysis_reports_interaction_id_report_version_key`(`interaction_id`, `report_version`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `behavior_observations` (
    `id` VARCHAR(36) NOT NULL,
    `interaction_id` VARCHAR(36) NOT NULL,
    `category` VARCHAR(40) NOT NULL,
    `description` TEXT NOT NULL,
    `polarity` VARCHAR(20) NOT NULL,
    `source_type` VARCHAR(20) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `behavior_observations_interaction_id_category_idx`(`interaction_id`, `category`),
    INDEX `behavior_observations_category_idx`(`category`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `behavior_patterns` (
    `id` VARCHAR(36) NOT NULL,
    `user_id` VARCHAR(36) NOT NULL,
    `person_profile_id` VARCHAR(36) NOT NULL,
    `category` VARCHAR(40) NOT NULL,
    `summary` TEXT NOT NULL,
    `frequency_label` VARCHAR(40) NOT NULL,
    `occurrence_count` INTEGER NOT NULL,
    `relevant_interaction_count` INTEGER NOT NULL,
    `first_observed_at` DATETIME(3) NOT NULL,
    `last_observed_at` DATETIME(3) NOT NULL,
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `behavior_patterns_user_id_person_profile_id_idx`(`user_id`, `person_profile_id`),
    UNIQUE INDEX `behavior_patterns_person_profile_id_category_key`(`person_profile_id`, `category`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `pattern_occurrences` (
    `id` VARCHAR(36) NOT NULL,
    `behavior_pattern_id` VARCHAR(36) NOT NULL,
    `behavior_observation_id` VARCHAR(36) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `pattern_occurrences_behavior_observation_id_idx`(`behavior_observation_id`),
    UNIQUE INDEX `pattern_occurrences_behavior_pattern_id_behavior_observation_key`(`behavior_pattern_id`, `behavior_observation_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `analysis_reports` ADD CONSTRAINT `analysis_reports_interaction_id_fkey` FOREIGN KEY (`interaction_id`) REFERENCES `interactions`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `behavior_observations` ADD CONSTRAINT `behavior_observations_interaction_id_fkey` FOREIGN KEY (`interaction_id`) REFERENCES `interactions`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `behavior_patterns` ADD CONSTRAINT `behavior_patterns_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `behavior_patterns` ADD CONSTRAINT `behavior_patterns_person_profile_id_fkey` FOREIGN KEY (`person_profile_id`) REFERENCES `person_profiles`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `pattern_occurrences` ADD CONSTRAINT `pattern_occurrences_behavior_pattern_id_fkey` FOREIGN KEY (`behavior_pattern_id`) REFERENCES `behavior_patterns`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `pattern_occurrences` ADD CONSTRAINT `pattern_occurrences_behavior_observation_id_fkey` FOREIGN KEY (`behavior_observation_id`) REFERENCES `behavior_observations`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
