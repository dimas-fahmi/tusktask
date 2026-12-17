import { getEnv } from "../app/env";
import { formatUTC } from "./date";

export type UTC_Component = {
  date: number;

  /**
   * Zero Based.
   */
  month: number;
  year: number;
};

export type MediaPathComponent = {
  createdAt: Date;
  utc_component: UTC_Component;
  path: string;
};

export type MediaType = "image";

export function constructMediaPathComponent(
  type: MediaType,
  date?: Date,
): MediaPathComponent {
  const time = date ?? new Date();

  const _date = time.getUTCDate();
  const _month = time.getUTCMonth();
  const _year = time.getUTCFullYear();

  const formatted = formatUTC(time);

  const path =
    `${getEnv("NEXT_PUBLIC_APP_NAME")}/${type}/${formatted.string}`.toLowerCase();

  return {
    path,
    createdAt: time,
    utc_component: {
      date: _date,
      month: _month,
      year: _year,
    },
  };
}

export function getMediaUrlFromPathComponent(
  type: MediaType,
  utcComponent: UTC_Component,
  id: string,
): string {
  const date = new Date();

  date.setUTCDate(utcComponent.date);
  date.setUTCMonth(utcComponent.month);
  date.setUTCFullYear(utcComponent.year);

  const formattedDate = formatUTC(date);

  let fileName: string;

  switch (type) {
    case "image":
      fileName = `${id}.webp`;
  }

  const path = `${getEnv("NEXT_PUBLIC_APP_NAME")}/${type}/${formattedDate.string}/${fileName}`;

  const host = `https://${getEnv("NEXT_PUBLIC_VERCEL_BLOB_ID")}.public.blob.vercel-storage.com`;

  return `${host}/${path}`.toLowerCase();
}
