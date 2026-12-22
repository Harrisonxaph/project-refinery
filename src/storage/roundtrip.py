import pyarrow as pa  # PyArrow works with tables whose columns have explicit types.
import pyarrow.csv as csv  # Load the reader and writer for comma-separated text.
import pyarrow.parquet as pq  # Load the reader and writer for Parquet files.
from statistics import median  # Find the middle measurement after sorting repeated times.
from time import perf_counter  # Read a precise clock in seconds.


def table(rows):  # Convert fictional delivery dictionaries into one teaching table.
    fields = {"id": pa.string(), "kg": pa.float64(), "stops": pa.int32(), "vehicle": pa.string(), "minutes": pa.float64()}  # Declare text, decimal and whole-number columns.
    schema = pa.schema(fields)  # A schema is the table's list of names and types.
    records = []  # Build new rows so the source stays unchanged.
    for i, row in enumerate(rows):  # Read each position and its delivery.
        weight = None if i % 10 == 0 else row["kg"]  # Leave every tenth weight unknown, starting with the first.
        record = dict(row, id=f"{i+1:05}", kg=weight)  # Make a copy with a five-character text ID.
        records.append(record)  # Keep the original order.
    return pa.Table.from_pylist(records, schema=schema)  # Keep the five declared fields and their types.


def write(original, kind):  # Save a table into memory in the requested format.
    target = pa.BufferOutputStream()  # Create an empty destination for the file bytes.
    if kind == "CSV":  # Text stores values without a built-in type list.
        csv.write_csv(original, target)  # Write the header and data, leaving missing weights blank.
    else:  # The second format is Parquet.
        pq.write_table(original, target, compression="snappy")  # Store typed columns with lossless compression.
    return target.getvalue()  # Return the completed file as bytes in memory.


def read(payload, kind, schema):  # Read the same bytes back into a fresh table.
    stream = pa.BufferReader(payload)  # Treat the bytes as an open file.
    if kind == "CSV":  # Tell the text reader what each column means.
        options = csv.ConvertOptions(column_types=schema)  # Keep ID as text so its zeros survive.
        return csv.read_csv(stream, convert_options=options, read_options=csv.ReadOptions(use_threads=False))  # Parse the text on one thread.
    return pq.read_table(stream, use_threads=False)  # Parquet supplies its own column types.


def measure(original, payload, kind):  # Compare file size, read time and memory after loading.
    times = []  # Start an empty list of timings.
    for _ in range(11):  # Repeat to reduce the influence of a single unusual run.
        start = perf_counter()  # Start the clock after the bytes are already available.
        result = read(payload, kind, original.schema)  # Decode one complete table.
        times.append((perf_counter() - start) * 1000)  # Convert elapsed seconds to milliseconds.
        if not original.equals(result):  # Compare column types, ordered values and missing positions.
            raise ValueError("Round trip changed the data")  # Never present a changed table as equivalent.
        memory = result.get_total_buffer_size()  # Count the bytes held by the loaded Arrow buffers.
        del result  # Release this reference before the next read.
    return dict(size=len(payload), memory=memory, ms=median(times))  # Return file bytes, buffer bytes and median read time.
