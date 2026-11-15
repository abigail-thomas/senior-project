'''
i was gonna manually download all 50 states and import them one at a time to mapshaper
but instead this will be quicker probably

i did FL by hand so this will download every state's 2024 TIGER/Line place shapefile from the Census Bureau
and converts each one to frontend/public/geo/states/<FIPS>.geojson
(same location as the Florida file done made by hand in mapshaper)

run this:
    python -m imports.build_state_shapes

'''

import os
import subprocess
import urllib.request # used for downlaoding files from the internet
import zipfile # opens zip files

# these ar ejust the list of states' codes - FL is 12
FIPS_CODES = [
    "01", "02", "04", "05", "06", "08", "09", "10", "11", "12",
    "13", "15", "16", "17", "18", "19", "20", "21", "22", "23",
    "24", "25", "26", "27", "28", "29", "30", "31", "32", "33",
    "34", "35", "36", "37", "38", "39", "40", "41", "42", "44",
    "45", "46", "47", "48", "49", "50", "51", "53", "54", "55",
    "56",
]

BASE_URL = "https://www2.census.gov/geo/tiger/TIGER2024/PLACE/"
RAW_FOLDER = "locations/data/geo_boundaries/places" # where the files get saved
OUTPUT_FOLDER = "../frontend/public/geo/states" # where the mapping gets saved

os.makedirs(OUTPUT_FOLDER, exist_ok=True)

for code in FIPS_CODES:
    name = f"tl_2024_{code}_place"

    # forward slashes on purpose: Windows accepts them,
    # and mapshaper gets confused by backslashes
    state_folder = f"{RAW_FOLDER}/{code}"
    zip_path = f"{state_folder}/{name}.zip"
    shp_path = f"{state_folder}/{name}.shp"
    output_path = f"{OUTPUT_FOLDER}/{code}.geojson"


    if os.path.exists(output_path):
        print(f"{code}: already converted, skipping")
        continue

    os.makedirs(state_folder, exist_ok=True)

    # 1. download the zip
    if not os.path.exists(zip_path):
        print(f"{code}: downloading...")
        urllib.request.urlretrieve(BASE_URL + f"{name}.zip", zip_path)

    # 2. unzip it (.shp, .dbf, .prj, .cpg, ...)
    with zipfile.ZipFile(zip_path) as z:
        z.extractall(state_folder)

    # 3. convert with mapshaper, same settings as Florida
    print(f"{code}: converting...")
    subprocess.run(
        [
            "mapshaper", shp_path,
            "-simplify", "20%", "keep-shapes",
            "-filter-fields", "GEOID,NAME",
            "-proj", "wgs84",
            "-o", "format=geojson", "precision=0.0001", output_path,
        ],
        check=True,
        shell=(os.name == "nt"),  # Windows needs this to find the mapshaper command
    )

print("done!")