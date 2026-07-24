import sharp from "sharp";

export type FrameAssessment = {
  visible: boolean;
  mean: number;
  standardDeviation: number;
  range: number;
  brightRatio: number;
  reason: string;
};

export function assessRgbFrame(data: ArrayLike<number>, channels: number): FrameAssessment {
  if (channels < 3 || data.length === 0 || data.length % channels !== 0) {
    throw new Error("RGB frame data must contain complete pixels with at least 3 channels");
  }

  const luminances: number[] = [];
  let min = 255;
  let max = 0;
  let bright = 0;

  for (let offset = 0; offset < data.length; offset += channels) {
    const value =
      0.2126 * data[offset]! +
      0.7152 * data[offset + 1]! +
      0.0722 * data[offset + 2]!;
    luminances.push(value);
    min = Math.min(min, value);
    max = Math.max(max, value);
    if (value >= 45) bright += 1;
  }

  const mean = luminances.reduce((sum, value) => sum + value, 0) / luminances.length;
  const variance =
    luminances.reduce((sum, value) => sum + (value - mean) ** 2, 0) /
    luminances.length;
  const standardDeviation = Math.sqrt(variance);
  const range = max - min;
  const brightRatio = bright / luminances.length;
  const visible = standardDeviation >= 8 && range >= 28 && brightRatio >= 0.01;

  return {
    visible,
    mean,
    standardDeviation,
    range,
    brightRatio,
    reason: visible ? "visible application detail" : "frame is black or near-uniform",
  };
}

export async function assessPngFrame(png: Buffer): Promise<FrameAssessment> {
  const { data, info } = await sharp(png)
    .resize(64, 64, { fit: "fill" })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return assessRgbFrame(data, info.channels);
}

export function assertVisibleFrame(assessment: FrameAssessment, label: string): void {
  if (!assessment.visible) {
    throw new Error(
      `${label} failed visible-frame validation: ${assessment.reason}; ` +
        `stddev=${assessment.standardDeviation.toFixed(2)} ` +
        `range=${assessment.range.toFixed(2)} ` +
        `brightRatio=${assessment.brightRatio.toFixed(4)}`,
    );
  }
}
