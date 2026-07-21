-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Jul 20, 2026 at 08:23 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `incident_kb`
--

-- --------------------------------------------------------

--
-- Table structure for table `activity_log`
--

CREATE TABLE `activity_log` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `action` varchar(191) NOT NULL,
  `report_id` int(11) DEFAULT NULL,
  `timestamp` datetime(3) NOT NULL DEFAULT current_timestamp(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `activity_log`
--

INSERT INTO `activity_log` (`id`, `user_id`, `action`, `report_id`, `timestamp`) VALUES
(1, 1, 'created_user', NULL, '2026-07-19 08:28:39.249'),
(2, 1, 'created_user', NULL, '2026-07-20 06:08:30.719'),
(3, 1, 'deactivated_user', NULL, '2026-07-20 06:10:04.187'),
(4, 1, 'activated_user', NULL, '2026-07-20 06:12:26.410'),
(5, 1, 'deactivated_user', NULL, '2026-07-20 06:14:02.081'),
(6, 1, 'deactivated_user', NULL, '2026-07-20 06:14:04.014'),
(7, 1, 'activated_user', NULL, '2026-07-20 06:14:05.030'),
(8, 1, 'activated_user', NULL, '2026-07-20 06:14:06.378'),
(9, 1, 'deactivated_user', NULL, '2026-07-20 06:14:07.308'),
(10, 1, 'activated_user', NULL, '2026-07-20 06:14:08.312'),
(11, 1, 'deactivated_user', NULL, '2026-07-20 06:14:09.373'),
(12, 1, 'activated_user', NULL, '2026-07-20 06:14:10.369'),
(13, 1, 'deactivated_user', NULL, '2026-07-20 06:14:12.666'),
(14, 1, 'activated_user', NULL, '2026-07-20 06:14:13.990'),
(15, 1, 'created_user', NULL, '2026-07-20 06:27:56.869'),
(16, 1, 'created_user', NULL, '2026-07-20 06:28:12.350'),
(17, 1, 'created_user', NULL, '2026-07-20 06:28:30.118'),
(18, 1, 'created_user', NULL, '2026-07-20 06:28:45.707'),
(19, 1, 'deactivated_user', NULL, '2026-07-20 06:31:47.254'),
(20, 1, 'deactivated_user', NULL, '2026-07-20 06:31:49.030'),
(21, 1, 'deactivated_user', NULL, '2026-07-20 06:31:50.438'),
(22, 1, 'deactivated_user', NULL, '2026-07-20 06:31:51.768'),
(23, 1, 'activated_user', NULL, '2026-07-20 06:31:54.183'),
(24, 1, 'activated_user', NULL, '2026-07-20 06:31:55.746'),
(25, 1, 'activated_user', NULL, '2026-07-20 06:32:49.407'),
(26, 1, 'activated_user', NULL, '2026-07-20 06:32:51.136'),
(27, 2, 'created_report', 1, '2026-07-20 07:21:43.696');

-- --------------------------------------------------------

--
-- Table structure for table `reports`
--

CREATE TABLE `reports` (
  `id` int(11) NOT NULL,
  `title` varchar(191) NOT NULL,
  `description` text NOT NULL,
  `category` varchar(191) NOT NULL,
  `solution` text NOT NULL,
  `file_url` varchar(255) DEFAULT NULL,
  `created_by` int(11) NOT NULL,
  `is_deleted_by_user` tinyint(1) NOT NULL DEFAULT 0,
  `is_deleted_by_admin` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `reports`
--

INSERT INTO `reports` (`id`, `title`, `description`, `category`, `solution`, `file_url`, `created_by`, `is_deleted_by_user`, `is_deleted_by_admin`, `created_at`, `updated_at`) VALUES
(1, 'dgvbvn', 'fdgfjvbvb', 'bug', 'cbvnbmnm', '/uploads/d970e8e1-2025-43a5-b95c-53b08ccc6db8.docx', 2, 0, 0, '2026-07-20 07:21:43.684', '2026-07-20 07:21:43.684');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `name` varchar(191) NOT NULL,
  `email` varchar(191) NOT NULL,
  `password` varchar(191) NOT NULL,
  `role` enum('admin','user') NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `password`, `role`, `is_active`, `created_at`) VALUES
(1, 'System Admin', 'admin@gmail.com', '$2b$10$yITU36Zk9Yy6VwBbAgplLOirvz1Cm7.TEENw3puKvlFskDX7qnAtK', 'admin', 1, '2026-07-19 08:04:14.629'),
(2, 'saif', 'msaifullahawan2004@gmail.com', '$2b$10$vRWe187ny9F2jCfU9aKTQelMInHHJIRsdmGFvBKnvTIqPPUR3.jAK', 'user', 1, '2026-07-19 08:28:39.207'),
(3, 'Abu Bakar', 'abubakar@gmail.com', '$2b$10$kUSs9DSI9Mw/JRpY/iH2wegHDByrB7LbX13J5QjJsv1ztsQ5i8Lm.', 'user', 1, '2026-07-20 06:08:30.684'),
(4, 'user1', 'user1@gmail.com', '$2b$10$qm2wSV5r85Lna/GWWI0zlei1LQAu1ex/JNDlwrvELY9qG4FPwE1o2', 'user', 1, '2026-07-20 06:27:56.855'),
(5, 'user2', 'user2@gmail.com', '$2b$10$JBlYgtafdTYE8b0eoC6Tk.EZwximPNnePaDvBfZbQphBemv5UJlbK', 'user', 1, '2026-07-20 06:28:12.344'),
(6, 'user3', 'user3@gmail.com', '$2b$10$zGhIqu7vkIYuBcXvQtaex.5tWE3s6qv5NQJUuD7wOOLvDuIeZKxyO', 'user', 1, '2026-07-20 06:28:30.104'),
(7, 'user4', 'user4@gmail.com', '$2b$10$kHbMawMzBVUTn4vblqcIW.UpyJTOeyVVUHLuJw7VRVgxEPDfUN.ke', 'user', 1, '2026-07-20 06:28:45.693');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `activity_log`
--
ALTER TABLE `activity_log`
  ADD PRIMARY KEY (`id`),
  ADD KEY `activity_log_user_id_fkey` (`user_id`),
  ADD KEY `activity_log_report_id_fkey` (`report_id`);

--
-- Indexes for table `reports`
--
ALTER TABLE `reports`
  ADD PRIMARY KEY (`id`),
  ADD KEY `reports_created_by_fkey` (`created_by`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `users_email_key` (`email`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `activity_log`
--
ALTER TABLE `activity_log`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=28;

--
-- AUTO_INCREMENT for table `reports`
--
ALTER TABLE `reports`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `activity_log`
--
ALTER TABLE `activity_log`
  ADD CONSTRAINT `activity_log_report_id_fkey` FOREIGN KEY (`report_id`) REFERENCES `reports` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `activity_log_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `reports`
--
ALTER TABLE `reports`
  ADD CONSTRAINT `reports_created_by_fkey` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
