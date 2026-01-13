import { Client } from '@notionhq/client';

if (!process.env.NOTION_TOKEN) {
  console.error("NOTION_TOKEN is missing in environment variables.");
}

if (!process.env.NOTION_DATABASE_ID) {
    console.error("NOTION_DATABASE_ID is missing in environment variables.");
}

export const notion = new Client({
  auth: process.env.NOTION_TOKEN,
});

export const DATABASE_ID = process.env.NOTION_DATABASE_ID!;
