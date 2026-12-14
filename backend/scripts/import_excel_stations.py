
import os
import sys
from pathlib import Path

import pandas as pd
import psycopg2
from dotenv import load_dotenv


# --------------------------------------------------
# 1. ENVIRONMENT CONFIGURATION
# --------------------------------------------------

BACKEND_DIR = Path(__file__).resolve().parent.parent

load_dotenv(BACKEND_DIR / ".env")

DATABASE_URL = os.getenv("DATABASE_URL")

BATCH_SIZE = 1000


# --------------------------------------------------
# 2. READ CSV / EXCEL FILE
# --------------------------------------------------

def read_station_file(file_path: str) -> pd.DataFrame:

    path = Path(file_path)

    if not path.exists():
        raise FileNotFoundError(
            f"Input file not found: {path}"
        )

    extension = path.suffix.lower()

    print(f"Reading file: {path.name}")

    if extension == ".csv":

        encodings = [
            "utf-8-sig",
            "utf-8",
            "cp1252",
            "latin1"
        ]

        last_error = None

        for encoding in encodings:
            try:
                df = pd.read_csv(
                    path,
                    encoding=encoding,
                    sep=None,
                    engine="python"
                )
                break

            except UnicodeDecodeError as error:
                last_error = error

        else:
            raise ValueError(
                f"Unable to decode CSV file: {last_error}"
            )

    elif extension in [".xlsx", ".xls"]:

        df = pd.read_excel(path)

    else:
        raise ValueError(
            "Unsupported file format. "
            "Use CSV, XLSX or XLS."
        )

    # Remove unnecessary spaces from column names
    df.columns = [
        str(column).strip()
        for column in df.columns
    ]

    if df.empty:
        raise ValueError("Input file contains no records.")

    print(f"File loaded successfully: {len(df)} rows")

    print("Available columns:")
    print(df.columns.tolist())

    return df


# --------------------------------------------------
# 3. COLUMN MAPPING
# --------------------------------------------------

def pick_column(
    df: pd.DataFrame,
    possible_names: list,
    default=None
):

    col_map = {
        str(column).strip().lower(): column
        for column in df.columns
    }

    for name in possible_names:

        actual_column = col_map.get(
            name.strip().lower()
        )

        if actual_column is not None:
            return df[actual_column]

    return pd.Series(
        [default] * len(df),
        index=df.index
    )


# --------------------------------------------------
# 4. TEXT CLEANING
# --------------------------------------------------

def clean_text(value, default=None):

    if pd.isna(value):
        return default

    value = str(value).strip()

    if not value or value.lower() in [
        "nan",
        "none",
        "null"
    ]:
        return default

    return value


# --------------------------------------------------
# 5. PREPARE AND VALIDATE DATA
# --------------------------------------------------

def prepare_station_data(df: pd.DataFrame):

    cleaned = pd.DataFrame({

        "station_name": pick_column(
            df,
            [
                "station_name",
                "name",
                "Station Name",
                "EV Station",
                "Title"
            ],
            "EV Charging Station"
        ),

        "owner_name": pick_column(
            df,
            [
                "owner_name",
                "operator",
                "Operator",
                "Vendor",
                "Network"
            ]
        ),

        "contact_phone": pick_column(
            df,
            [
                "contact_phone",
                "phone",
                "mobile",
                "Phone",
                "Contact"
            ]
        ),

        "address": pick_column(
            df,
            [
                "address",
                "Address",
                "Location",
                "Full Address"
            ],
            ""
        ),

        "city": pick_column(
            df,
            ["city", "City", "District"],
            ""
        ),

        "state": pick_column(
            df,
            ["state", "State"],
            ""
        ),

        "pincode": pick_column(
            df,
            [
                "pincode",
                "Pincode",
                "Zip",
                "Postal Code"
            ],
            ""
        ),

        "latitude": pd.to_numeric(
            pick_column(
                df,
                [
                    "latitude",
                    "lat",
                    "Latitude",
                    "Lat"
                ]
            ),
            errors="coerce"
        ),

        "longitude": pd.to_numeric(
            pick_column(
                df,
                [
                    "longitude",
                    "lng",
                    "lon",
                    "long",
                    "Longitude",
                    "Lng"
                ]
            ),
            errors="coerce"
        ),

        "charger_type": pick_column(
            df,
            [
                "charger_type",
                "connector",
                "Charger Type",
                "Connector Type",
                "Type"
            ],
            "CCS2 / Type 2"
        ),

        "power_kw": pd.to_numeric(
            pick_column(
                df,
                [
                    "power_kw",
                    "power",
                    "Power (kW)",
                    "Capacity"
                ],
                30.0
            ),
            errors="coerce"
        ).fillna(30.0),

        "price_per_kwh": pd.to_numeric(
            pick_column(
                df,
                [
                    "price_per_kwh",
                    "price",
                    "Tariff",
                    "Rate"
                ],
                15.0
            ),
            errors="coerce"
        ).fillna(15.0),

        "total_slots": pd.to_numeric(
            pick_column(
                df,
                [
                    "total_slots",
                    "slots",
                    "Ports",
                    "Connectors"
                ],
                4
            ),
            errors="coerce"
        ).fillna(4)

    })

    # Clean station names
    cleaned["station_name"] = (
        cleaned["station_name"]
        .apply(
            lambda value: clean_text(
                value,
                "EV Charging Station"
            )
        )
    )

    # Clean text columns
    text_columns = [
        "owner_name",
        "contact_phone",
        "address",
        "city",
        "state",
        "pincode",
        "charger_type"
    ]

    for column in text_columns:

        default = (
            ""
            if column in [
                "address",
                "city",
                "state",
                "pincode"
            ]
            else None
        )

        cleaned[column] = cleaned[column].apply(
            lambda value: clean_text(
                value,
                default
            )
        )

    # Validate GPS coordinates
    valid_gps = (
        cleaned["latitude"].between(-90, 90)
        & cleaned["longitude"].between(-180, 180)
    )

    valid_rows = cleaned[
        cleaned["latitude"].notna()
        & cleaned["longitude"].notna()
        & valid_gps
    ].copy()

    invalid_count = len(cleaned) - len(valid_rows)

    # Clean numeric values
    valid_rows["total_slots"] = (
        valid_rows["total_slots"]
        .clip(lower=0)
        .astype(int)
    )

    valid_rows["power_kw"] = (
        valid_rows["power_kw"]
        .clip(lower=0)
    )

    valid_rows["price_per_kwh"] = (
        valid_rows["price_per_kwh"]
        .clip(lower=0)
    )

    print("\nData Validation Results")
    print("-----------------------")
    print(f"Total rows: {len(cleaned)}")
    print(f"Valid GPS rows: {len(valid_rows)}")
    print(f"Skipped invalid GPS rows: {invalid_count}")

    return valid_rows


# --------------------------------------------------
# 6. DATABASE INSERTION
# --------------------------------------------------

def insert_stations(valid_rows: pd.DataFrame):

    if valid_rows.empty:
        print("No valid GPS records available for import.")
        return 0

    if not DATABASE_URL:
        raise RuntimeError(
            "DATABASE_URL is not set in backend/.env"
        )

    sql = """
        INSERT INTO ev_stations (
            station_name,
            owner_name,
            contact_phone,
            address,
            city,
            state,
            pincode,
            latitude,
            longitude,
            charger_type,
            power_kw,
            price_per_kwh,
            total_slots,
            available_slots,
            source,
            status
        )
        VALUES (
            %s, %s, %s, %s, %s, %s, %s,
            %s, %s, %s, %s, %s, %s, %s,
            'excel_import',
            'active'
        )
    """

    conn = None
    count = 0

    try:

        print("\nConnecting to PostgreSQL...")

        conn = psycopg2.connect(DATABASE_URL)

        with conn.cursor() as cur:

            records = []

            for _, row in valid_rows.iterrows():

                records.append((
                    row["station_name"],
                    row["owner_name"],
                    row["contact_phone"],
                    row["address"],
                    row["city"],
                    row["state"],
                    row["pincode"],
                    float(row["latitude"]),
                    float(row["longitude"]),
                    row["charger_type"],
                    float(row["power_kw"]),
                    float(row["price_per_kwh"]),
                    int(row["total_slots"]),
                    int(row["total_slots"])
                ))

                if len(records) >= BATCH_SIZE:

                    cur.executemany(sql, records)

                    count += len(records)

                    print(
                        f"Inserted {count} records..."
                    )

                    records.clear()

            # Insert remaining records
            if records:

                cur.executemany(sql, records)

                count += len(records)

        conn.commit()

        print("\nDatabase import successful!")
        print(f"Total imported stations: {count}")

        return count

    except Exception:

        if conn:
            conn.rollback()

        raise

    finally:

        if conn:
            conn.close()


# --------------------------------------------------
# 7. MAIN IMPORT FUNCTION
# --------------------------------------------------

def import_excel(file_path: str):

    print("\n================================")
    print("     EV STATIONS DATA IMPORT")
    print("================================\n")

    df = read_station_file(file_path)

    valid_rows = prepare_station_data(df)

    imported_count = insert_stations(valid_rows)

    print("\n================================")
    print("           IMPORT SUMMARY")
    print("================================")

    print(f"Total source rows: {len(df)}")
    print(f"Valid GPS rows: {len(valid_rows)}")
    print(f"Imported records: {imported_count}")

    print("\nImport process completed.")


# --------------------------------------------------
# 8. SCRIPT ENTRY POINT
# --------------------------------------------------

if __name__ == "__main__":

    if len(sys.argv) < 2:

        print(
            "Usage:\n"
            "python scripts/import_excel_stations.py "
            "<path_to_file.csv/xlsx/xls>"
        )

        sys.exit(1)

    try:

        import_excel(sys.argv[1])

    except Exception as error:

        print(f"\nIMPORT FAILED: {error}")

        sys.exit(1)
