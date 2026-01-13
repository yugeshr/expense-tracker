import { NextResponse } from 'next/server';
import { notion, DATABASE_ID } from '@/lib/notion';
import { expenseSchema } from '@/lib/schema';

export async function POST(request: Request) {
    try {
        const body = await request.json();

        // Parse date string back to Date object for validation
        if (body.date) {
            body.date = new Date(body.date);
        }

        const validation = expenseSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                { error: 'Validation failed', details: validation.error.flatten() },
                { status: 400 }
            );
        }

        const data = validation.data;

        if (!DATABASE_ID) {
            return NextResponse.json(
                { error: 'Server configuration error: Missing Database ID' },
                { status: 500 }
            );
        }

        // Construct Notion Properties
        const properties: any = {
            "Name": {
                title: [
                    {
                        text: {
                            content: data.name,
                        },
                    },
                ],
            },
            "Amount": {
                number: data.amount,
            },
            "Date": {
                date: {
                    start: data.date.toISOString().split('T')[0], // YYYY-MM-DD
                },
            },
            "Type": {
                select: {
                    name: data.type,
                },
            },
            "Category": {
                select: {
                    name: data.category,
                },
            },
            "From Account": {
                select: {
                    name: data.fromAccount
                }
            }
        };

        // Optional fields
        if (data.toAccount) {
            properties["To Accounts"] = {
                select: { name: data.toAccount } // Assuming Select for simplicity, change to relation if needed
            };
        }

        // Note: 'Summary' is likely a relation. We are skipping it for now or adding as text if possible, 
        // but the screenshot implies a specific relation. 
        // For now we omit it to prevent API errors until we know how to handle the relation ID.

        const response = await notion.pages.create({
            parent: {
                database_id: DATABASE_ID,
            },
            properties: properties,
        });

        return NextResponse.json({ success: true, id: response.id });

    } catch (error: any) {
        console.error('Notion API Error:', error);
        return NextResponse.json(
            { error: 'Failed to submit expense', details: error.message },
            { status: 500 }
        );
    }
}
