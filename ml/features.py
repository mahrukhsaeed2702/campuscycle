"""Turn cleaned data into model inputs.

Training and the prediction API both use this file, so a live prediction is
prepared in exactly the same way as the training data.
"""

CATEGORIES = ["season", "weather_name", "hour_workingday"]
NUMBERS = ["temp", "temp_squared", "humidity", "windspeed", "year"]


def add_model_inputs(df):
    """Add the two engineered features suggested by the EDA."""
    df = df.copy()
    # The effect of the hour depends on the type of day, so join them: "8_1" is
    # 8 am on a working day and "8_0" is 8 am on a weekend or holiday.
    df["hour_workingday"] = df["hour"].astype(str) + "_" + df["workingday"].astype(str)
    # Demand levels off when it is hot. A squared term lets a line bend.
    df["temp_squared"] = df["temp"] ** 2
    return df
