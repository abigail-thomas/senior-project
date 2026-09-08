# City-to-Metro Data Structure

## Goal

Allow the user to search for an **individual city**, such as:

> Orlando, FL

while still being able to retrieve data from APIs that only provide information at the **metropolitan-area level**, such as BEA Regional Price Parities.

The goal is to connect the individual city to its corresponding metro area rather than treating the metro area as the city itself.

---

## Current Situation

The current Census data file being used is the **CBSA/metro-area dataset**:

```text
2023_Gaz_cbsa_national.txt
```

This gives us metropolitan statistical areas and their five-digit CBSA GEOIDs.

For example:

```text
Orlando-Kissimmee-Sanford, FL
CBSA GEOID: 36740
```

That ID happens to match BEA's `GeoFips`:

```text
BEA GeoFips: 36740
```

Therefore, the current setup works very well for BEA:

```text
CBSA Census data
        ↓
36740
        ↓
BEA GeoFips
        ↓
Orlando-Kissimmee-Sanford Metro Area
        ↓
BEA RPP data
```

The problem is that this represents the **entire metro area**, not just Orlando city.

---

# Proposed Solution

Instead of replacing the existing metro data, add a second geographic layer for individual cities.

Census provides separate **Places** data for individual incorporated places and Census-designated places. Census also provides geographic reference/delineation files that can help establish relationships between geographic entities.

The application would therefore have:

```text
Individual City
       │
       ├── Census Place ID
       │
       └── Metro/CBSA ID
                    │
                    └── BEA GeoFips
```

For example:

```text
Orlando, FL
    │
    ├── Place ID
    │       ↓
    │   Census city-level data
    │
    └── Metro ID: 36740
            ↓
        BEA GeoFips: 36740
            ↓
        Orlando-Kissimmee-Sanford Metro
```

---

# Database Concept

The current `City` model has a `city_ID` that is really functioning as a **metro/CBSA ID**.

Instead of using that as the only geographic identifier, add separate IDs.

Conceptually:

```python
class City(models.Model):
    name = models.CharField(max_length=200)
    state = models.CharField(max_length=20)

    # Census Place ID
    place_id = models.CharField(max_length=10)

    # Census CBSA / BEA GeoFips
    metro_id = models.CharField(max_length=5)

    lat = models.FloatField()
    long = models.FloatField()
```

The names could be adjusted to whatever naming convention the project uses, but the important concept is that **place ID and metro ID are separate fields**.

---

# Example

The database could conceptually contain:

| City         | Place ID                   | Metro ID           | BEA GeoFips           |
| ------------ | -------------------------- | ------------------ | --------------------- |
| Orlando, FL  | Orlando's Census Place ID  | 36740              | 36740                 |
| Tampa, FL    | Tampa's Census Place ID    | 45300              | 45300                 |
| Lakeland, FL | Lakeland's Census Place ID | corresponding CBSA | corresponding GeoFips |

The exact Place IDs would come from the Census Places dataset rather than being derived from the CBSA file.

Census publishes separate geographic files for Places and CBSAs.

---

# How the Search Would Work

The user searches:

```text
Orlando
```

The frontend finds:

```text
Orlando, FL
```

The database record contains both:

```text
place_id = [Orlando Census Place ID]
metro_id = 36740
```

Django can then use the two IDs for different purposes.

### Census

Use the **Place ID** to request city-level Census data:

```text
Orlando city
    ↓
Census Place
    ↓
Population
Median income
Median rent
Housing
Transportation
etc.
```

### BEA

Use the **Metro ID**:

```text
36740
    ↓
BEA GeoFips
    ↓
Orlando-Kissimmee-Sanford Metro
    ↓
Regional Price Parities
```

This means the application can combine city-level Census information with metro-level BEA information without pretending they represent the same geographic area.

---

# Example API Response

The Django API could eventually return something like:

```json
{
    "city": {
        "name": "Orlando",
        "state": "FL"
    },

    "census": {
        "geography": "Orlando city, Florida",
        "median_rent": 1877,
        "median_income": "...",
        "population": "..."
    },

    "bea": {
        "geography": "Orlando-Kissimmee-Sanford Metro Area",
        "geo_fips": "36740",
        "rpp": 100.89
    }
}
```

The frontend could then clearly label the different geographic levels.

For example:

```text
Orlando, Florida

Population
334,xxx

Median Rent
$1,877

Median Household Income
$xx,xxx


Regional Price Level
100.89

Based on the Orlando-Kissimmee-Sanford
Metropolitan Area
```

---

# Why This Is Better Than Matching Names

It might initially seem possible to do something like:

```python
if city.name in metro.name:
    ...
```

For example:

```text
Orlando
    ↓
Orlando-Kissimmee-Sanford
```

However, this is not reliable enough for the database relationship.

Metro areas can contain multiple cities, and metro names don't necessarily contain every city that belongs to them.

Instead, the application should use geographic identifiers and Census-provided geographic relationships where available.

Census specifically provides geographic relationship/reference files for connecting different types of geographic entities, and Census maintains delineation files for metropolitan areas and their principal cities.

---

# Overall Architecture

The final structure would look like this:

```text
                       USER SEARCH
                           │
                           ▼
                    "Orlando, FL"
                           │
                           ▼
                      CITY RECORD
                           │
                ┌──────────┴──────────┐
                │                     │
                ▼                     ▼
          CENSUS PLACE            METRO / CBSA
                │                     │
                │                     │
                ▼                     ▼
        Orlando City Data       Metro ID: 36740
                                      │
                                      ▼
                                BEA GeoFips
                                      │
                                      ▼
                              Orlando Metro RPP
```

---

# Key Idea

The important distinction is:

> **The user searches for a city, but different data sources may operate at different geographic levels.**

The application doesn't need every API to use the exact same geographic boundary.

Instead:

```text
User's City
    │
    ├── City/Place ID
    │       └── City-level Census data
    │
    └── Metro/CBSA ID
            └── BEA metro-level data
```

This allows the project to provide **individual-city information** while still taking advantage of APIs such as BEA that operate at the metropolitan level.

---

# Implementation Plan

### 1. Keep the existing CBSA data

Continue using:

```text
2023_Gaz_cbsa_national.txt
```

because its CBSA IDs currently provide the connection to BEA's `GeoFips`.

### 2. Add Census Places data

Import a Census Places dataset containing individual cities/places and their geographic IDs.

### 3. Add a Place ID to the database

Keep the existing metro ID and add a separate place ID.

Conceptually:

```text
place_id
metro_id
```

rather than treating one ID as both.

### 4. Establish the city → metro relationship

Use Census geographic reference/delineation information rather than relying solely on text matching.

### 5. Update the Census API request

Census requests for city-level information should use the **Place** geography.

### 6. Keep the BEA request unchanged

BEA requests should continue using the **metro ID / GeoFips**.

That means the existing BEA implementation does not need to be thrown away.

---

# Result

The application can ultimately support a search like:

```text
Search: Orlando
```

and understand:

```text
City:
Orlando, FL

Census:
Orlando city

Metro:
Orlando-Kissimmee-Sanford MSA

BEA:
GeoFips 36740
```

This gives the project a clean separation between **the city the user selected** and **the geographic area used by each data source**.
