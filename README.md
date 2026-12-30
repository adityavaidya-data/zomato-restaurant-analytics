# Zomato Restaurant Analysis

**More than one in five Zomato ratings aren't ratings at all.** This project looks at 9,551 restaurants in 15 countries to find out what a rating really tells you, and what goes with a good one.

### [Interactive story](https://adityavaidya-data.github.io/zomato-restaurant-analytics/) · [Tableau dashboard](https://public.tableau.com/views/Zomato_dashboard1/Zomatodashboard) · [Report (PDF)](report/Zomato_Restaurant_Report.pdf) · [Excel dashboard](excel/Zomato_dashboard.xlsx) · [SQL](sql)

[![Restaurants around Delhi, with the unrated ones in red](images/01_delhi_map.jpg)](https://adityavaidya-data.github.io/zomato-restaurant-analytics/)

## What the data says

| Finding | Number |
|---|---|
| Restaurants showing 1.0 with 0 to 3 votes | **2,148** (22.5%) |
| Average rating, counting them | **2.89** |
| Average rating, without them | **3.44** |
| Average with 4 to 10 votes | **2.98** |
| Average with more than 1,000 votes | **4.20** |
| Rated 4.0 or more, India, price level 1 | **3.8%** |
| Rated 4.0 or more, India, price level 3 | **31.4%** |
| Restaurants in India | **90.6%** |

## What Zomato could do

1. **Show new restaurants as "New", not 1.0.** They have hardly any votes, so they should not look like the worst place in town.
2. **Ask for the first four votes.** In Noida 36% of restaurants have no rating yet, in Gurgaon 20%.
3. **Bring low-price places online.** In India only 16% of them deliver, against 45% at the next price level.

## The charts

| | |
|---|---|
| ![All ratings from 1.0 to 4.9](images/03_wall_of_ones.jpg) | ![Votes against rating](images/04_votes.jpg) |
| ![Ratings by price level](images/05_price_levels.jpg) | ![Ratings with and without table booking](images/06_bookings.jpg) |
| ![Restaurants by country](images/02_world.jpg) | ![Main cuisines](images/07_cuisines.jpg) |

**The booking chart is worth a second look.** Overall, places that take bookings rate higher (3.55 against 3.31). Within price levels 3 and 4 it is the other way round. Dearer places take more bookings, and that is what lifts the overall number.

## The dashboards

**Tableau** ([open it live](https://public.tableau.com/views/Zomato_dashboard1/Zomatodashboard)): click any bar to filter everything else.

[![Tableau dashboard](images/dashboard_tableau.png)](https://public.tableau.com/views/Zomato_dashboard1/Zomatodashboard)

**Power BI** ([download](powerbi/Zomato_dashboard.pbit)): the data is inside the file and loads when you open it.

![Power BI ratings page](images/dashboard_powerbi_ratings.png)
![Power BI food and places page](images/dashboard_powerbi_food.png)

**Excel** ([download](excel/Zomato_dashboard.xlsx)): pick a country or price level. Every number is a formula on the restaurant list.

![Excel dashboard](images/dashboard_excel.png)

## What's in this repository

| Folder | What it holds |
|---|---|
| [`sql`](sql) | Setup and 14 questions in MySQL |
| [`report`](report) | Every question with its query, result and meaning |
| [`powerbi`](powerbi) | Two-page Power BI dashboard, saved as a template with the data inside |
| [`excel`](excel) | Dashboard with country and price dropdowns, with the restaurant data |
| [`docs`](docs) | The interactive story (plain HTML, CSS, JavaScript and WebGL) |
| [`images`](images) | Charts used on this page |

## About the data

- A public Zomato dataset with 9,551 restaurants and openings from 2010 to 2018. Ratings and prices are a snapshot from that time.
- **Not rated** means a rating of exactly 1.0. The data has no label for it, but every one of these restaurants has 0 to 3 votes, and no restaurant with 4 or more votes has a 1.0.
- Price and booking comparisons use India only, because costs in other countries are in other currencies.
- A restaurant that lists three cuisines is counted under each of them.
- The land on the world map comes from [Natural Earth](https://www.naturalearthdata.com/).

---

**Aditya Vaidya**, data analyst in Pune · [Portfolio](https://adityavaidya-data.github.io/) · [LinkedIn](https://www.linkedin.com/in/aaditya1305)
