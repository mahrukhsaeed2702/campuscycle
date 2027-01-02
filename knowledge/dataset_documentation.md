---
title: Bike Sharing dataset documentation
source: Fanaee-T (2013), UCI Machine Learning Repository, CC BY 4.0
url: https://doi.org/10.24432/C5W894
---

## What the data is

The dataset records how many bikes were rented each hour in the Capital Bikeshare system of Washington, DC during 2011 and 2012, together with weather and calendar information. Hadi Fanaee-T published it in 2013. The Kaggle competition Bike Sharing Demand uses the same source.

## Target columns

`count` is the total number of rentals in the hour. It equals `casual` (riders without a membership) plus `registered` (members). For this reason casual and registered must not be used to predict count.

## Calendar columns

`season` is 1 for January to March, 2 for April to June, 3 for July to September and 4 for October to December. `holiday` marks public holidays, taken from the official Washington, DC schedule. `workingday` is 1 when the day is neither a weekend nor a holiday.

## Weather columns

`weather` has four levels: 1 clear or partly cloudy, 2 mist or cloud, 3 light rain or light snow, 4 heavy rain, ice, thunderstorm or fog. `temp` is the air temperature and `atemp` the "feels like" temperature, both in Celsius in the Kaggle files. `humidity` is relative humidity in percent.

## Licence

The original data has a Creative Commons Attribution 4.0 licence. Anyone may share and adapt it if they give credit.
