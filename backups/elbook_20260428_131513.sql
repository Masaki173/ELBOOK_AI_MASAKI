-- MySQL dump 10.13  Distrib 8.4.8, for Linux (x86_64)
--
-- Host: localhost    Database: elbook
-- ------------------------------------------------------
-- Server version	8.4.8

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `elbook`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `elbook` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `elbook`;

--
-- Table structure for table `book_copies`
--

DROP TABLE IF EXISTS `book_copies`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `book_copies` (
  `copy_id` int NOT NULL AUTO_INCREMENT,
  `summary_id` int NOT NULL,
  `internal_management_no` varchar(50) NOT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'available',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`copy_id`),
  KEY `fk_copies_summary` (`summary_id`),
  CONSTRAINT `fk_copies_summary` FOREIGN KEY (`summary_id`) REFERENCES `book_summaries` (`summary_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `book_copies`
--

LOCK TABLES `book_copies` WRITE;
/*!40000 ALTER TABLE `book_copies` DISABLE KEYS */;
INSERT INTO `book_copies` VALUES (6,6,'B0006-001','available','2026-04-24 07:19:56','2026-04-24 07:19:56'),(7,7,'B0007-001','lost','2026-04-24 07:23:20','2026-04-24 08:17:47'),(8,8,'B0008-001','available','2026-04-24 07:28:00','2026-04-24 07:28:00'),(9,9,'B0009-001','available','2026-04-24 07:33:20','2026-04-24 07:33:20'),(10,10,'B0010-001','borrowed','2026-04-24 07:39:48','2026-04-27 06:06:03'),(11,10,'B0010-002','available','2026-04-24 07:40:23','2026-04-24 07:40:23'),(12,11,'B0011-001','borrowed','2026-04-24 07:40:56','2026-04-27 07:33:21'),(13,12,'B0012-001','lost','2026-04-24 07:41:40','2026-04-27 08:00:24'),(14,25,'B0025-001','lost','2026-04-24 07:51:06','2026-04-24 08:39:14');
/*!40000 ALTER TABLE `book_copies` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `book_genres`
--

DROP TABLE IF EXISTS `book_genres`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `book_genres` (
  `book_genre_id` int NOT NULL AUTO_INCREMENT,
  `summary_id` int NOT NULL,
  `genre_id` int NOT NULL,
  PRIMARY KEY (`book_genre_id`),
  UNIQUE KEY `uq_book_genres` (`summary_id`,`genre_id`),
  KEY `fk_book_genres_genre` (`genre_id`),
  CONSTRAINT `fk_book_genres_genre` FOREIGN KEY (`genre_id`) REFERENCES `genres` (`genre_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_book_genres_summary` FOREIGN KEY (`summary_id`) REFERENCES `book_summaries` (`summary_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=43 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `book_genres`
--

LOCK TABLES `book_genres` WRITE;
/*!40000 ALTER TABLE `book_genres` DISABLE KEYS */;
INSERT INTO `book_genres` VALUES (4,6,46),(5,7,46),(8,8,46),(9,8,50),(10,9,51),(12,10,46),(13,11,48),(14,12,47),(42,13,50),(41,14,54),(40,15,47),(16,16,45),(39,17,52),(38,18,53),(28,19,45),(29,19,46),(30,19,47),(31,19,48),(32,19,49),(33,19,50),(34,19,51),(35,19,52),(36,19,53),(37,19,54),(24,20,45),(25,20,46),(26,20,47),(27,20,48),(22,21,46),(23,21,47),(20,22,52),(21,22,53),(18,23,49),(19,23,54),(17,24,53),(15,25,48);
/*!40000 ALTER TABLE `book_genres` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `book_summaries`
--

DROP TABLE IF EXISTS `book_summaries`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `book_summaries` (
  `summary_id` int NOT NULL AUTO_INCREMENT,
  `isbn` varchar(20) DEFAULT NULL,
  `title` varchar(255) NOT NULL,
  `author` varchar(255) NOT NULL,
  `first_publish_date` date DEFAULT NULL,
  `cover_image_path` varchar(255) DEFAULT NULL,
  `status` varchar(50) NOT NULL DEFAULT 'available',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`summary_id`)
) ENGINE=InnoDB AUTO_INCREMENT=26 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `book_summaries`
--

LOCK TABLES `book_summaries` WRITE;
/*!40000 ALTER TABLE `book_summaries` DISABLE KEYS */;
INSERT INTO `book_summaries` VALUES (6,'9784844336389','スッキリわかるJava入門第2版','中山 清喬・国本 大悟','2014-08-07','/uploads/covers/cover-1777015196329-831370494.jpg','active','2026-04-24 07:19:56','2026-04-24 07:19:56'),(7,'9784295006329','スッキリわかるPython入門第1版','国本大悟・須藤秋良','2019-06-13','/uploads/covers/cover-1777015419538-17221781.jpg','active','2026-04-24 07:23:20','2026-04-24 07:23:39'),(8,'4822295931','Excel×Pythonの仕事術','金宏 和實','2019-11-22','/uploads/covers/cover-1777015680912-567666084.jpg','active','2026-04-24 07:28:00','2026-04-24 07:28:00'),(9,' 4-7658-1009-7','原価計算','岡本 清','2000-04-01','/uploads/covers/cover-1777016000387-772486486.jpg','active','2026-04-24 07:33:20','2026-04-24 07:33:20'),(10,'テストisbn','テスト書籍1','テスト著者','2026-04-24',NULL,'active','2026-04-24 07:39:48','2026-04-24 07:39:48'),(11,'isbn2','テスト書籍2','著者2','2026-04-24',NULL,'active','2026-04-24 07:40:56','2026-04-24 07:40:56'),(12,'テストisbn3','テスト書籍3','テスト著者3','2026-04-24',NULL,'active','2026-04-24 07:41:40','2026-04-24 07:41:40'),(13,'test-isbn-4','4','4','2024-01-01',NULL,'available','2026-04-24 07:46:41','2026-04-24 07:46:41'),(14,'test-isbn-5','5','5','2024-01-01',NULL,'available','2026-04-24 07:46:41','2026-04-24 07:46:41'),(15,'test-isbn-6','6','6','2024-01-01',NULL,'available','2026-04-24 07:46:41','2026-04-24 07:46:41'),(16,'test-isbn-7','7','7','2024-01-01',NULL,'available','2026-04-24 07:46:41','2026-04-24 07:46:41'),(17,'test-isbn-8','8','8','2024-01-01',NULL,'available','2026-04-24 07:46:41','2026-04-24 07:46:41'),(18,'test-isbn-9','9','9','2024-01-01',NULL,'available','2026-04-24 07:46:41','2026-04-24 07:46:41'),(19,'test-isbn-10','10','10','2024-01-01',NULL,'available','2026-04-24 07:46:41','2026-04-24 07:46:41'),(20,'test-isbn-11','11','11','2024-01-01',NULL,'available','2026-04-24 07:46:41','2026-04-24 07:46:41'),(21,'test-isbn-12','12','12','2024-01-01',NULL,'available','2026-04-24 07:46:41','2026-04-24 07:46:41'),(22,'test-isbn-13','13','13','2024-01-01',NULL,'available','2026-04-24 07:46:41','2026-04-24 07:46:41'),(23,'test-isbn-14','14','14','2024-01-01',NULL,'available','2026-04-24 07:46:41','2026-04-24 07:46:41'),(24,'test-isbn-15','15','15','2024-01-01',NULL,'available','2026-04-24 07:46:41','2026-04-24 07:46:41'),(25,'4534034598','図解でわかる サーバのすべて','小泉 修','2002-09-01','/uploads/covers/cover-1777017066579-901722514.jpg','active','2026-04-24 07:51:06','2026-04-24 07:51:06');
/*!40000 ALTER TABLE `book_summaries` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `genres`
--

DROP TABLE IF EXISTS `genres`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `genres` (
  `genre_id` int NOT NULL AUTO_INCREMENT,
  `genre_name` varchar(50) NOT NULL,
  `display_order` int NOT NULL,
  PRIMARY KEY (`genre_id`),
  UNIQUE KEY `genre_name` (`genre_name`)
) ENGINE=InnoDB AUTO_INCREMENT=56 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `genres`
--

LOCK TABLES `genres` WRITE;
/*!40000 ALTER TABLE `genres` DISABLE KEYS */;
INSERT INTO `genres` VALUES (45,'frontend',1),(46,'backend',2),(47,'database',3),(48,'network',4),(49,'it_exam',5),(50,'excel',6),(51,'accounting',7),(52,'business',8),(53,'self_development',9),(54,'manga',10),(55,'other',99);
/*!40000 ALTER TABLE `genres` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `loans`
--

DROP TABLE IF EXISTS `loans`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `loans` (
  `loan_id` int NOT NULL AUTO_INCREMENT,
  `copy_id` int NOT NULL,
  `user_id` int NOT NULL,
  `loan_date` date NOT NULL,
  `due_date` date NOT NULL,
  `returned_date` date DEFAULT NULL,
  `loan_status` varchar(20) NOT NULL DEFAULT 'borrowed',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`loan_id`),
  KEY `fk_loans_copy` (`copy_id`),
  KEY `fk_loans_user` (`user_id`),
  CONSTRAINT `fk_loans_copy` FOREIGN KEY (`copy_id`) REFERENCES `book_copies` (`copy_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_loans_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=19 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `loans`
--

LOCK TABLES `loans` WRITE;
/*!40000 ALTER TABLE `loans` DISABLE KEYS */;
INSERT INTO `loans` VALUES (12,7,6,'2026-04-24','2026-04-01',NULL,'lost','2026-04-24 07:53:22','2026-04-24 08:17:47'),(13,14,6,'2026-04-24','2026-04-01','2026-04-24','returned','2026-04-24 08:32:16','2026-04-24 08:35:39'),(14,14,6,'2026-04-24','2026-05-08',NULL,'lost','2026-04-24 08:38:38','2026-04-24 08:39:14'),(15,10,6,'2026-03-20','2026-04-01',NULL,'borrowed','2026-04-27 06:06:03','2026-04-27 07:19:11'),(16,12,7,'2026-04-27','2026-05-11',NULL,'borrowed','2026-04-27 07:33:21','2026-04-27 07:33:21'),(17,13,6,'2026-04-27','2026-05-13','2026-04-27','returned','2026-04-27 07:56:00','2026-04-27 07:56:28'),(18,13,6,'2026-04-27','2026-05-11',NULL,'lost','2026-04-27 07:56:44','2026-04-27 08:00:24');
/*!40000 ALTER TABLE `loans` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `loss_requests`
--

DROP TABLE IF EXISTS `loss_requests`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `loss_requests` (
  `loss_request_id` int NOT NULL AUTO_INCREMENT,
  `loan_id` int NOT NULL,
  `user_id` int NOT NULL,
  `reason` text NOT NULL,
  `request_status` varchar(20) NOT NULL DEFAULT 'pending',
  `requested_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `approved_at` datetime DEFAULT NULL,
  `approved_by` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`loss_request_id`),
  KEY `fk_loss_requests_loan` (`loan_id`),
  KEY `fk_loss_requests_user` (`user_id`),
  KEY `fk_loss_requests_admin` (`approved_by`),
  CONSTRAINT `fk_loss_requests_admin` FOREIGN KEY (`approved_by`) REFERENCES `users` (`user_id`) ON DELETE SET NULL,
  CONSTRAINT `fk_loss_requests_loan` FOREIGN KEY (`loan_id`) REFERENCES `loans` (`loan_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_loss_requests_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `loss_requests`
--

LOCK TABLES `loss_requests` WRITE;
/*!40000 ALTER TABLE `loss_requests` DISABLE KEYS */;
INSERT INTO `loss_requests` VALUES (1,12,6,'紛失理由','approved','2026-04-24 08:17:17','2026-04-24 08:17:47',NULL,'2026-04-24 08:17:17','2026-04-24 08:17:47'),(2,14,6,'紛失理由','approved','2026-04-24 08:38:52','2026-04-24 08:39:14',NULL,'2026-04-24 08:38:52','2026-04-24 08:39:14'),(3,18,6,'紛失理由','approved','2026-04-27 07:56:56','2026-04-27 08:00:24',NULL,'2026-04-27 07:56:56','2026-04-27 08:00:24');
/*!40000 ALTER TABLE `loss_requests` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `reservations`
--

DROP TABLE IF EXISTS `reservations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `reservations` (
  `reservation_id` int NOT NULL AUTO_INCREMENT,
  `summary_id` int NOT NULL,
  `user_id` int NOT NULL,
  `reservation_status` varchar(20) NOT NULL DEFAULT 'waiting',
  `requested_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `notified_at` datetime DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`reservation_id`),
  UNIQUE KEY `uq_reservation_unique_waiting` (`summary_id`,`user_id`,`reservation_status`),
  KEY `fk_reservations_user` (`user_id`),
  CONSTRAINT `fk_reservations_summary` FOREIGN KEY (`summary_id`) REFERENCES `book_summaries` (`summary_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_reservations_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `reservations`
--

LOCK TABLES `reservations` WRITE;
/*!40000 ALTER TABLE `reservations` DISABLE KEYS */;
INSERT INTO `reservations` VALUES (3,11,6,'waiting','2026-04-27 07:57:17',NULL,'2026-04-27 07:57:17','2026-04-27 07:57:17');
/*!40000 ALTER TABLE `reservations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `user_id` int NOT NULL AUTO_INCREMENT,
  `user_name` varchar(100) NOT NULL,
  `email` varchar(255) NOT NULL,
  `password_hash` varchar(255) DEFAULT NULL,
  `role` varchar(20) NOT NULL DEFAULT 'user',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `join_date` date DEFAULT NULL,
  `birth_date` date DEFAULT NULL,
  `external_experience_years` int DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '0',
  `initial_login_token` varchar(255) DEFAULT NULL,
  `initial_login_token_expires_at` datetime DEFAULT NULL,
  `reset_password_token` varchar(255) DEFAULT NULL,
  `reset_password_token_expires_at` datetime DEFAULT NULL,
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (6,'井浪壮基','mslvuk0812@gmail.com','masaki2468','user','2026-04-24 04:49:32','2026-04-24 04:50:39','2026-03-02','2000-08-12',0,1,NULL,NULL,NULL,NULL),(7,'masaki','masaki039173@outlook.com','masaki2468','admin','2026-04-27 07:32:03','2026-04-27 08:23:10','2026-04-01','2000-08-01',1,1,NULL,NULL,NULL,NULL);
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-04-28 13:15:14
