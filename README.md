## Cost of Living
**CSC 4899 Senior Project**

**_Authors: Abigail Thomas, Peter Woodard, Trevor Davis_**
## MVP
A personalized cost-of-living and planning platform that helps users determine where they can most affordably live based on their income, spending habits, lifestyle preferences, and financial goals.

## Key Features
1. Personalized Affordability Analysis
2. Price Trends
3. Budgeting & Goal Forecasting
4. Location Comparisons & Exploration
5. City Affordability Score

## Tech Stack 
### Frontend
- React
- Vite
- Tailwind
- Utilized 'react-loading-indicators' for loading component

### Backend
- Django
- Authentication
- GeoPandas

### Database
- SQLite

### Data Sources
- **BEA Regional Price Parities** (`Regional` / `MARPP`) — price level index by metro area, where 100 = U.S. national average
- **U.S. Census ACS 1-Year Estimates** — median gross rent, median household income, median monthly housing costs, median home value, and rent as a percent of income
- **Census Gazetteer files** — place and CBSA identifiers
- **Census TIGER/Line shapefiles** — geographic boundaries used to link places to metro areas
- **MapLibre GL JS


## Post-MVP Ideas
Future features may include: 
1. "Vacation/Travel" mode for trip planning
2. Adding friends for group goals and affordability with roommate
3. Gamification such as streaks and awards
4. Interactive affordability heat map

## Requirements
- Python 3.12 or newer (Django 6.1)
- Node.js 20 or newer (Vite 8)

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
**macOS / Linus:**
  ```bash
    source venv/bin/activate
  ```
**Windows:**
  ```bash
    source venv/Scripts/activate
  ```
### 6. Install backend packages
```pip install -r requirements.txt```

### 7. Import the location data
Run these from the `backend` directory, in this order.
They read data files by relative path, so the working  
directory matters.
  ```bash                                                
python -m imports.import_metros
python -m imports.import_places                        
python -m imports.map_places_to_metros           
           
  ```

### 8. Run the project
**Start the Backend:**
  ```
    python manage.py runserver
  ```
**Start the Frontend:**
```bash
   cd ../frontend
   npm run dev
   ```
