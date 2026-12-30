-- Zomato restaurant analysis
-- Aditya Vaidya
-- run 01_setup.sql before this

USE zomato;


-- 1. overall numbers
SELECT
    COUNT(*) AS restaurants,
    COUNT(DISTINCT country) AS countries,
    COUNT(DISTINCT city) AS cities,
    SUM(votes) AS votes,
    ROUND(AVG(online_delivery) * 100, 1) AS online_delivery_pct,
    ROUND(AVG(table_booking) * 100, 1) AS table_booking_pct
FROM v_restaurants;


-- 2. who has a rating of 1.0
SELECT
    CASE WHEN rating = 1 THEN 'Rating is 1.0' ELSE 'Rating above 1.0' END AS rating_group,
    COUNT(*) AS restaurants,
    MIN(votes) AS min_votes,
    MAX(votes) AS max_votes
FROM v_restaurants
GROUP BY rating_group;


-- 3. average rating with and without the unrated restaurants
SELECT
    ROUND(AVG(rating), 2) AS avg_all_rows,
    ROUND(AVG(real_rating), 2) AS avg_rated_only,
    SUM(real_rating IS NULL) AS not_rated,
    ROUND(AVG(real_rating IS NULL) * 100, 1) AS not_rated_pct
FROM v_restaurants;


-- 4. restaurants by country
SELECT
    country,
    COUNT(*) AS restaurants,
    ROUND(COUNT(*) * 100 / SUM(COUNT(*)) OVER (), 1) AS share_pct,
    ROUND(AVG(real_rating), 2) AS avg_rating
FROM v_restaurants
GROUP BY country
ORDER BY restaurants DESC, country;


-- 5. top 5 cities in India
SELECT
    city,
    COUNT(*) AS restaurants,
    ROUND(AVG(real_rating), 2) AS avg_rating,
    ROUND(AVG(real_rating IS NULL) * 100, 1) AS not_rated_pct,
    ROUND(AVG(online_delivery) * 100, 1) AS online_delivery_pct
FROM v_restaurants
WHERE country = 'India'
GROUP BY city
ORDER BY restaurants DESC
LIMIT 5;


-- 6. openings by year with running total
SELECT
    YEAR(opened_on) AS opening_year,
    COUNT(*) AS restaurants,
    SUM(COUNT(*)) OVER (ORDER BY YEAR(opened_on)) AS running_total
FROM v_restaurants
GROUP BY YEAR(opened_on)
ORDER BY opening_year;


-- 7. restaurants by rating band
SELECT
    CASE
        WHEN real_rating IS NULL THEN 'Not rated'
        WHEN real_rating < 2.5 THEN 'Below 2.5'
        WHEN real_rating < 3 THEN '2.5 to 2.9'
        WHEN real_rating < 3.5 THEN '3.0 to 3.4'
        WHEN real_rating < 4 THEN '3.5 to 3.9'
        ELSE '4.0 and above'
    END AS rating_band,
    COUNT(*) AS restaurants,
    ROUND(COUNT(*) * 100 / SUM(COUNT(*)) OVER (), 1) AS share_pct
FROM v_restaurants
GROUP BY rating_band
ORDER BY MIN(real_rating);


-- 8. rating by number of votes
SELECT
    CASE
        WHEN votes <= 10 THEN '1. 4 to 10'
        WHEN votes <= 50 THEN '2. 11 to 50'
        WHEN votes <= 200 THEN '3. 51 to 200'
        WHEN votes <= 500 THEN '4. 201 to 500'
        WHEN votes <= 1000 THEN '5. 501 to 1000'
        ELSE '6. over 1000'
    END AS vote_group,
    COUNT(*) AS restaurants,
    ROUND(AVG(real_rating), 2) AS avg_rating,
    ROUND(AVG(real_rating >= 4) * 100, 1) AS rated_4_plus_pct
FROM v_restaurants
WHERE real_rating IS NOT NULL
GROUP BY vote_group
ORDER BY vote_group;


-- 9. price range in India
SELECT
    price_range,
    COUNT(*) AS restaurants,
    ROUND(AVG(cost_for_two)) AS avg_cost_for_two,
    ROUND(AVG(real_rating), 2) AS avg_rating,
    ROUND(AVG(real_rating >= 4) * 100, 1) AS rated_4_plus_pct,
    ROUND(AVG(online_delivery) * 100, 1) AS online_delivery_pct,
    ROUND(AVG(table_booking) * 100, 1) AS table_booking_pct
FROM v_restaurants
WHERE country = 'India'
GROUP BY price_range
ORDER BY price_range;


-- 10. table booking vs rating in India
SELECT
    IF(table_booking, 'Takes bookings', 'No bookings') AS booking,
    COUNT(*) AS rated_restaurants,
    ROUND(AVG(real_rating), 2) AS avg_rating
FROM v_restaurants
WHERE country = 'India' AND real_rating IS NOT NULL
GROUP BY booking;


-- 11. same thing inside each price range (range 1 has only one place with booking)
SELECT
    price_range,
    ROUND(AVG(CASE WHEN table_booking THEN real_rating END), 2) AS with_booking,
    ROUND(AVG(CASE WHEN NOT table_booking THEN real_rating END), 2) AS without_booking,
    SUM(table_booking) AS places_with_booking,
    SUM(NOT table_booking) AS places_without
FROM v_restaurants
WHERE country = 'India' AND real_rating IS NOT NULL AND price_range > 1
GROUP BY price_range
ORDER BY price_range;


-- 12. top 10 cuisines in India
SELECT
    cuisine,
    COUNT(*) AS restaurants,
    ROUND(AVG(real_rating), 2) AS avg_rating,
    ROUND(AVG(cost_for_two)) AS avg_cost_for_two
FROM v_cuisines
WHERE country = 'India'
GROUP BY cuisine
ORDER BY restaurants DESC
LIMIT 10;


-- 13. best and worst rated cuisines in India (min 100 rated restaurants)
WITH c AS (
    SELECT
        cuisine,
        COUNT(real_rating) AS rated_restaurants,
        AVG(real_rating) AS avg_rating,
        ROW_NUMBER() OVER (ORDER BY AVG(real_rating) DESC) AS best,
        ROW_NUMBER() OVER (ORDER BY AVG(real_rating)) AS worst
    FROM v_cuisines
    WHERE country = 'India'
    GROUP BY cuisine
    HAVING COUNT(real_rating) >= 100
)
SELECT cuisine, rated_restaurants, ROUND(avg_rating, 2) AS avg_rating
FROM c
WHERE best <= 5 OR worst <= 5
ORDER BY avg_rating DESC;


-- 14. best rated restaurant in each big city (min 500 votes)
WITH r AS (
    SELECT
        city, name, real_rating, votes,
        ROW_NUMBER() OVER (PARTITION BY city ORDER BY real_rating DESC, votes DESC) AS rn
    FROM v_restaurants
    WHERE votes >= 500
      AND city IN ('New Delhi', 'Gurgaon', 'Noida', 'Mumbai', 'Bangalore', 'Pune', 'Hyderabad', 'Kolkata', 'Chennai')
)
SELECT city, name, real_rating AS rating, votes
FROM r
WHERE rn = 1
ORDER BY rating DESC, votes DESC;
