"""Generate public training fixtures and aggregate validation traces only."""
import datetime
import inspect
import json
import random
from pathlib import Path


def benchmark(rows, enabled, validation):
    import pandas as pd
    from sklearn.linear_model import LinearRegression
    from sklearn.metrics import mean_absolute_error, root_mean_squared_error, r2_score
    train = pd.DataFrame(rows)
    repeats = train.duplicated(subset=["id"], keep="first")
    output = train.loc[~repeats].copy() if enabled else train.copy()
    features = ["km", "kg", "traffic", "stops"]
    model = LinearRegression()
    model.fit(output[features], output["minutes"])
    check = pd.DataFrame(validation)
    actual = check["minutes"]
    predicted = model.predict(check[features])
    mae = mean_absolute_error(actual, predicted)
    rmse = root_mean_squared_error(actual, predicted)
    score = r2_score(actual, predicted)
    errors = (predicted - actual).round(3).tolist()
    return dict(count=len(output), MAE=mae, RMSE=rmse, R2=score, errors=errors)


def source(size, seed=42):
    rng = random.Random(seed)
    for i in range(size):
        km = round(rng.uniform(2, 50), 1)
        kg = round(rng.uniform(.2, 25), 1)
        hour = rng.randrange(6, 21)
        traffic = rng.randrange(60 if hour in (8, 9, 17, 18) else 5, 101)
        stops = rng.randrange(1, 13)
        weather = rng.choice(["Clear", "Clear", "Cloud", "Rain"])
        vehicle = rng.choice(["Van", "Truck"])
        minutes = (6 + km * (1 + traffic / 100) + .2 * kg + 3 * stops
                   + 7 * (weather == "Rain") + 3 * (vehicle == "Truck")
                   + rng.gauss(0, 4))
        yield dict(id=f"PX-{i+1001}", km=km, kg=kg, traffic=traffic,
                   weather=weather, vehicle=vehicle, hour=hour, stops=stops,
                   minutes=round(max(5, minutes), 1), route=f"R{i//4+1:03}",
                   date=str(datetime.date(2025, 1, 1) + datetime.timedelta(days=i//20)))


def split(size):
    assert size >= 200 and size % 200 == 0
    data = list(source(size))
    return data[:size*7//10], data[size*7//10:size*9//10], data[size*9//10:]


def fixture(size):
    train, validation, _ = split(size)
    copies = [r.copy() for r in train[::10]]
    rows = train + copies
    return dict(size=size, train=train, validation=len(validation),
                copies=[r["id"] for r in copies],
                traces=[benchmark(rows, state, validation) for state in (False, True)])


if __name__ == "__main__":
    payload = dict(seed=42, code=inspect.getsource(benchmark),
                   intake="import datetime\nimport random\n" + "".join(
                       inspect.getsource(fn) for fn in (source, split, fixture)),
                   sets=[fixture(n) for n in (2000, 200)])
    Path("src/data.json").write_text(json.dumps(payload, indent=1) + "\n")
