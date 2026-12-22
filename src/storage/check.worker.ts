import { compare } from "./compare";
async function bytes(url: string) {
  const response = await fetch(url);
  if (!response.ok) throw Error("File unavailable");
  return response.arrayBuffer();
}
self.onmessage = async ({ data }) => {
  try {
    const [csv, parquet] = await Promise.all([
      bytes(data.csv),
      bytes(data.parquet),
    ]);
    self.postMessage(await compare(csv, parquet, data.guess, data.rows));
  } catch {
    self.postMessage({ error: true });
  }
};
