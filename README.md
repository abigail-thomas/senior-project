## Cost Hunter
**CSC 4899 Senior Project**

**_Authors: Abigail Thomas, Peter Woodard, Trevor Davis_**

## MVP
A personalized cost-of-living and 
planning platform that helps users 
determine where they can most affordably 
live based on their income, spending habits, 
lifestyle preferences, and financial goals.

## Key Features
1. Personalized Affordability Analysis
2. Price Trends
3. Budgeting & Goal Forecasting
4. Location Comparisons & Exploration
5. City Affordability Score
6. Affordability Heat Map

## Tech Stack 
### Frontend
- React
- Vite
- Tailwind and Lucide Icons
- Preline UI open-source Components
- Utilized 'react-loading-indicators' for loading component
- Leaflet + react-leaflet for affordability heat map
- OpenStreetMap tiles for map background

### Backend
- Django
- Authentication
- TIGER Shapes through mapshaper for Map Building

### Database
- SQLite

## Data Sources
- **U.S. Census Bureau, American Community Survey 5-Year Estimates (2020–2024)** - median gross rent, median household income, median monthly housing costs, median home value, rent as a percent of income, and total population. The 5-year release is used instead of the 1-year release because 1-year estimates are only published for areas with 65,000+ population, which excludes the majority of U.S. places. The 5-year release covers every place.
- **U.S. Bureau of Economic Analysis, Regional Price Parities (`MARPP`, 2024)** - price level index by metro area, where 100 = U.S. national average. Published for metropolitan statistical areas only.
- **U.S. Census Bureau, Gazetteer Files (2024)** - place and CBSA identifiers, names, and coordinates.
- **Economic Policy Institute, Family Budget Calculator (2026 edition, 2025 dollars)** - annual county-level budgets for housing, food, transportation, healthcare, childcare, other necessities, and taxes, across ten household types (one or two adults with zero to four children). EPI publishes no city-level data, so each place is joined to its county.
- **Missouri Census Data Center, Geocorr** - place-to-CBSA and place-to-county crosswalks with population allocation factors, used to link each place to its metro area and county.
- **U.S. Census Bureau, TIGER/Line Shapefiles (2024)** - city and metro area boundaries, simplified with mapshaper and drawn on the affordability heat maps.
- **OpenStreetMap** - background map tiles.

### Credits
This product uses the Census Bureau Data API but is not endorsed or certified by the Census Bureau.

Map data © OpenStreetMap contributors, available under the Open Database License. Tiles come from the OpenStreetMap tile server, which is suitable for development and demos but not high-traffic production use.

Open-source libraries and assets: Leaflet (BSD-2-Clause), Lucide icons (ISC), Preline UI (MIT), Gabarito font (SIL Open Font License), react-loading-indicators.

## Geographic scope
U.S. states and the District of Columbia. 
Puerto Rico and the Island Areas are excluded, 
though the ACS does cover Puerto Rico 
if the scope is extended later.

## Post-MVP Ideas
Future features may include: 
1. "Vacation/Travel" mode for trip planning
2. Adding friends for group goals and affordability with roommate
3. Gamification such as streaks and awards

## Requirements
- Python 3.12 or newer (Django 6.1)
- Node.js 20 or newer (Vite 8)

## Public Deployment Changes
This project was updated from a local-only development setup to a public-facing deployment configuration. The main production changes include:

- Allowed hosts were expanded to include the public deployment domain and local development addresses in the Django settings.
- CSRF trusted origins were added so requests from the live app domain are accepted by Django.
- CORS settings were updated to allow the frontend to communicate with the backend when hosted on a public domain.
- Static files were configured to be collected into the backend static directory for deployment hosting.
- The app is now expected to run with a production web server setup (such as Nginx + Gunicorn) rather than only the default local Django and Vite development servers.

These changes are intended to support hosting the project publicly while keeping local development access working as well.

## How to Run

### 1. Clone this repo

### 2. Add your API keys to backend/.env
Both APIs are free and require a key. Request them     
here:
- BEA: https://apps.bea.gov/API/signup/
- Census: https://api.census.gov/data/key_signup.html
  Create a file at `backend/.env` containing:
  ```                                                    
  BEA_API_KEY=your_bea_key                               
  CENSUS_API_KEY=your_census_key                         
  ```   

### 3. Install the required dependencies

  Navigate to the frontend directory:
```bash
  cd frontend
  npm install
```

### 4. Create the virtual environment

  Navigate to the backend directory:
```bash
cd ../backend
python -m venv venv
```

### 5. Activate virtual environment
**macOS / Linux:**
  ```bash
    source venv/bin/activate
  ```
**Windows:**
  ```bash
    source venv/Scripts/activate
  ```

### 6. Install backend packages
```pip install -r requirements.txt```

### 7. Set up the database
```bash
python manage.py migrate
```

### 8. Import the location data
Run these from the `backend` directory, in this order.
They read data files by relative path, so the working  
directory matters.

  ```bash                                                
python -m imports.import_places
python -m imports.import_metros
python -m imports.import_census_costs
python -m imports.map_places_to_metros
python -m imports.map_places_to_counties
python -m imports.import_metro_costs
python -m imports.import_county_costs 
python -m imports.build_state_shapes
  ```

### 9. Build the stored budgets for the map
After the Census and EPI data are imported, precompute every city's budget
for all ten household types:

```bash
python manage.py build_place_budgets --dry-run   # optional: preview the row counts without saving
python manage.py build_place_budgets
```

### 10. Run the project
**Start the Backend:**
  ```
    python manage.py runserver
  ```
**Start the Frontend:**
```bash
   cd ../frontend
   npm run dev
   ```
