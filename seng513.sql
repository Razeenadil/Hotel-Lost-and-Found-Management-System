-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Apr 12, 2025 at 11:29 PM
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
-- Database: `seng513`
--

-- --------------------------------------------------------

--
-- Table structure for table `hotels`
--

CREATE TABLE `hotels` (
  `id` int(3) NOT NULL,
  `hotelname` varchar(110) NOT NULL,
  `address` varchar(100) NOT NULL,
  `phone` varchar(70) NOT NULL,
  `website` varchar(70) NOT NULL,
  `description` varchar(200) NOT NULL,
  `image` varchar(255) NOT NULL,
  `managerEmail` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `hotels`
--

INSERT INTO `hotels` (`id`, `hotelname`, `address`, `phone`, `website`, `description`, `image`, `managerEmail`) VALUES
(1, 'The Velvet Orchid Hotel', '221 Bloom Street, San Francisco, CA 94102', '+1 (415) 555-8234', 'https://www.velvetorchidhotel.com/', 'A luxury boutique hotel in the heart of San Francisco, offering modern rooms, rooftop dining, and panoramic views of the city skyline.', 'hotelImages/TheVelvetOrchidHotel.jpeg', NULL),
(3, 'Sapphire Coast Resort', '87 Seaview Drive, Miami Beach, FL 33139', '+1 (305) 555-4492\r\n\r\n', 'https://www.sapphirecoastresort.com/', 'Nestled along the sparkling shores of Miami Beach, this upscale resort features private beach access, world-class spa services, and a vibrant poolside bar.\r\n\r\n', 'hotelImages/SapphireCoastResort.jpeg', NULL),
(4, 'The Willow Grand', '14 King’s Lane, Austin, TX 78701', '+1 (512) 555-2741', 'https://www.thewillowgrand.com/', 'A contemporary downtown hotel blending Southern charm with modern amenities. Perfect for business travelers and weekend getaways alike.', 'hotelImages/TheWillowGrand.jpeg', NULL),
(5, 'Seaside Escape Resort', '123 Oceanview Lane, Miami, FL', '+1 305-555-0177', 'www.seasideescape.com', 'A beachfront resort offering luxury rooms, ocean views, and a full-service spa.', 'hotelImages/SeasideEscapeResort.jpeg', NULL),
(6, 'Mountain Lodge Retreat', '789 Alpine Trail, Aspen, CO', '+1 970-555-0188', 'www.mountainlodge.com', 'A cozy lodge nestled in the Rocky Mountains, perfect for skiing and hiking enthusiasts.', 'hotelImages/MountainLodgeRetreat.jpeg', NULL),
(7, 'Urban Bliss Hotel', '456 Downtown Ave, New York, NY', '+1 212-555-0199', 'www.urbanblisshotel.com', 'A modern hotel in the heart of the city, featuring rooftop dining, fitness center, and business amenities.', 'hotelImages/UrbanBlissHotel.jpeg', 'manager@gmail.com'),
(8, 'Lakeside Inn & Suites', '101 Lakeview Road, Minneapolis, MN', '+1 612-555-0211', 'www.lakesideinn.com', 'A charming lakeside inn with scenic views, complimentary breakfast, and spacious suites.', 'hotelImages/LakesideInn&Suites.jpeg', NULL),
(9, 'Desert Oasis Resort', '202 Sand Dunes Blvd, Phoenix, AZ', '+1 602-555-0222', 'www.desertoasisresort.com', 'A desert paradise with luxurious poolside cabanas, fine dining, and world-class golf.', 'hotelImages/DesertOasisResort.jpeg', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `item`
--

CREATE TABLE `item` (
  `itemID` int(255) NOT NULL,
  `name` varchar(100) NOT NULL,
  `description` varchar(250) NOT NULL,
  `userEmail` varchar(35) DEFAULT NULL,
  `hotel` varchar(75) NOT NULL,
  `image` varchar(100) NOT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'unclaimed'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `item`
--

INSERT INTO `item` (`itemID`, `name`, `description`, `userEmail`, `hotel`, `image`, `status`) VALUES
(10, 'Turquoise Backpack', 'A medium-sized turquoise backpack with silver zippers and elastic mesh side pockets, likely containing personal items or travel essentials.', 'test@gmail', 'Urban Bliss Hotel', 'hotelImages/backpack.jpeg', 'claimed'),
(11, 'White Tablet', 'A sleek white tablet with a blank black screen, possibly left behind at the hotel lounge or charging station.', 'test@gmail', 'Urban Bliss Hotel', 'hotelImages/tablet.jpeg', 'claimed'),
(13, 'Black Leather Wristwatch', 'A stylish wristwatch with a black leather strap and white dial, possibly forgotten in a guest room or fitness area.', 'test@gmail', 'Urban Bliss Hotel', 'hotelImages/watch.jpeg', 'unclaimed'),
(14, 'AA Battery', 'A single Panasonic EVOLTA AA battery, potentially dropped near a TV remote, luggage, or electronic device.', 'test@gmail', 'Urban Bliss Hotel', 'hotelImages/battery.jpeg', 'claimed'),
(15, 'Black Umbrella', 'A compact black umbrella with a curved wooden handle, possibly left behind in the hotel lobby or restaurant.\r\n\r\n', 'test@gmail', 'Urban Bliss Hotel', 'hotelImages/umbrella.jpeg', 'unclaimed'),
(16, 'Tortoise-Shell Eyeglasses', 'A pair of stylish tortoise-shell patterned eyeglasses, likely forgotten in the dining area or guest room.', NULL, 'Urban Bliss Hotel', 'hotelImages/eyeglasses.jpeg', 'unclaimed'),
(17, 'Black Knit Beanie', 'A cozy black beanie with subtle silver threading, likely left behind in a guestroom or spa changing area.', 'test@gmail', 'Urban Bliss Hotel', 'hotelImages/beanie.jpeg', 'unclaimed');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `username` varchar(50) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `type` varchar(10) NOT NULL,
  `authentication` varchar(255) DEFAULT NULL,
  `auth_timestamp` timestamp NULL DEFAULT NULL,
  `location` varchar(150) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`username`, `email`, `password`, `type`, `authentication`, `auth_timestamp`, `location`) VALUES
('adil', 'adil@gmail.com', '$2b$10$1Z/tFHmUnBTni4E2fZM0gOIZ4yQxvwwnRB2go1gE1JJCIR3hSdsF.', 'user', NULL, NULL, NULL),
('admin', 'admin@gmail.com', '$2b$10$fFsDuoLS0OjaV.VOPKfdmuxxcNIOzxr.KGxraev5ht0czidJPDZ9i', 'admin', '$2b$10$G2nPCJRh7KoVe4KA7eUs/uQ5RR8RdGSE4tZ3w6D31/6Y1y8a0RU5q', '2025-04-12 21:02:59', NULL),
('jonny', 'jonny@gmail.com', '$2b$10$.ZZ1LLatSP3SyrsG9/gWaeN5FbLRGiAKAVTG9FRhtMh1foTHsrzai', 'user', NULL, NULL, NULL),
('manager11', 'manager11@gmail', '$2b$10$NIojCPLJZF6aaCMOjb659eFJyYoSwJHC19wzl4dwSZzyWcv02Jw1u', 'manager', NULL, NULL, 'Desert Oasis Resort'),
('manager22', 'manager22@gmail', '$2b$10$bLnWnVC5kdsCy/j5Ro/YDey6XCizMsEiiQwrJfNzJH/qPvEjyDhiC', 'manager', NULL, NULL, 'Desert Oasis Resort'),
('manager33', 'manager33@gmail', '$2b$10$JY5LbmOB8exC2Y6M9W4s0.daripKbJ5C/NdpLTBn1rlJk5HMxbCPi', 'manager', NULL, NULL, 'Desert Oasis Resort'),
('Razeen Adil', 'raz.adil.een@gmail.com', '$2b$10$4dkhK..e.QVEkIApNCgFBeHietbsCjy6UUJXr63wAeVFbUcmloiPO', 'user', NULL, NULL, NULL),
('test', 'test@gmail', '$2b$10$cNdsvpC4nXwFS85h4yYSh.nJ1y27F6lFGmTH1ogZ00379vAQOtxTC', 'user', '$2b$10$4rWzPsWfmPOUJJdjX5bx6.ScNg9gfA5ITn58rt7Vt2dsQ2uXH2Evq', '2025-04-12 18:44:58', NULL),
('manager', 'manager@gmail.com', '$2b$10$O7W/j4qP.C5ofLhbvT63Qu/MJewe.GVlhVtIdZ/NVkBrrK1gKsPT6', 'manager', '$2b$10$v5HkW6z3yrlnd3p2rDY5rePUyYBWug.sINCTj9nI0PctjnDPowvPa', '2025-04-13 23:21:37','Urban Bliss Hotel');
--
-- Indexes for dumped tables
--

--
-- Indexes for table `hotels`
--
ALTER TABLE `hotels`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `item`
--
ALTER TABLE `item`
  ADD PRIMARY KEY (`itemID`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`email`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `hotels`
--
ALTER TABLE `hotels`
  MODIFY `id` int(3) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT for table `item`
--
ALTER TABLE `item`
  MODIFY `itemID` int(255) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=18;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
