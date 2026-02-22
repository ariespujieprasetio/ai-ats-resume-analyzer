import { extractText } from "unpdf";

export async function parsePdf(fileBuffer: Buffer) {
  const uint8Array = new Uint8Array(fileBuffer);

  const { text } = await extractText(uint8Array);

  return text;
}