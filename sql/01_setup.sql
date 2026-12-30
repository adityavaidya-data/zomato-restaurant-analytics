-- Zomato restaurant analysis: setup
-- Aditya Vaidya
-- MySQL 8
-- create the tables, import the zomato csv into restaurants, then run the rest

CREATE DATABASE IF NOT EXISTS zomato;
USE zomato;

CREATE TABLE IF NOT EXISTS restaurants (
    RestaurantID BIGINT PRIMARY KEY,
    RestaurantName VARCHAR(255),
    CountryCode INT,
    City VARCHAR(100),
    Address VARCHAR(500),
    Locality VARCHAR(255),
    LocalityVerbose VARCHAR(255),
    Longitude DECIMAL(12,8),
    Latitude DECIMAL(12,8),
    Cuisines VARCHAR(255),
    Currency VARCHAR(50),
    Has_Table_booking VARCHAR(3),
    Has_Online_delivery VARCHAR(3),
    Is_delivering_now VARCHAR(3),
    Switch_to_order_menu VARCHAR(3),
    Price_range INT,
    Votes INT,
    Average_Cost_for_two INT,
    Rating DECIMAL(2,1),
    Datekey_Opening DATE
) DEFAULT CHARSET = utf8mb4;

CREATE TABLE IF NOT EXISTS country (
    CountryCode INT PRIMARY KEY,
    CountryName VARCHAR(50)
);

INSERT INTO country VALUES
(1, 'India'), (14, 'Australia'), (30, 'Brazil'), (37, 'Canada'), (94, 'Indonesia'),
(148, 'New Zealand'), (162, 'Philippines'), (166, 'Qatar'), (184, 'Singapore'),
(189, 'South Africa'), (191, 'Sri Lanka'), (208, 'Turkey'), (214, 'UAE'),
(215, 'United Kingdom'), (216, 'United States');

-- rating 1.0 only appears when a restaurant has 0 to 3 votes, so it means "not rated yet"
-- real_rating is NULL for those rows, and AVG() skips NULL
CREATE OR REPLACE VIEW v_restaurants AS
SELECT
    r.RestaurantID AS id,
    r.RestaurantName AS name,
    c.CountryName AS country,
    r.City AS city,
    r.Cuisines AS cuisines,
    r.Price_range AS price_range,
    r.Average_Cost_for_two AS cost_for_two,
    r.Votes AS votes,
    r.Rating AS rating,
    CASE WHEN r.Rating > 1 THEN r.Rating END AS real_rating,
    r.Has_Table_booking = 'Yes' AS table_booking,
    r.Has_Online_delivery = 'Yes' AS online_delivery,
    r.Datekey_Opening AS opened_on
FROM restaurants r
JOIN country c ON r.CountryCode = c.CountryCode;

-- cuisines are stored like "North Indian, Chinese", this gives one row per cuisine
-- DISTINCT because a few restaurants list the same cuisine twice
CREATE OR REPLACE VIEW v_cuisines AS
SELECT DISTINCT
    v.id,
    v.country,
    v.real_rating,
    v.cost_for_two,
    TRIM(SUBSTRING_INDEX(SUBSTRING_INDEX(v.cuisines, ',', n.n), ',', -1)) AS cuisine
FROM v_restaurants v
JOIN (
    SELECT 1 AS n UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4
    UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8
) n ON n.n <= LENGTH(v.cuisines) - LENGTH(REPLACE(v.cuisines, ',', '')) + 1;
