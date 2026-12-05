import { NextResponse, type NextRequest } from 'next/server';
import { getAdminOrNull } from '@/lib/auth';
import { listQuotationsForExport } from '@/lib/data/inbox';

export const runtime = 'nodejs';

/**
 * Escapes a CSV cell according to RFC 4180 AND prevents spreadsheet formula injection
 * by prefixing cells beginning with =, +, -, @, tab, or carriage return with a single quote.
 */
function escapeCsvCell(raw: unknown): string {
  const str = raw === null || raw === undefined ? '' : String(raw);
  const trimmedStart = str.trimStart();
  const formulaSafe =
    trimmedStart.length > 0 && /^[=+\-@]|^[\t\r]/.test(str) ? `'${str}` : str;

  return `"${formulaSafe.replace(/"/g, '""')}"`;
}

export async function GET(request: NextRequest) {
  const admin = await getAdminOrNull();
  if (!admin) {
    return NextResponse.json(
      { error: 'Unauthorized. Admin authentication is required.' },
      { status: 401 }
    );
  }

  const status = request.nextUrl.searchParams.get('status') ?? 'all';
  const q = request.nextUrl.searchParams.get('q') ?? '';

  try {
    const quotations = await listQuotationsForExport({ status, q });

    const headers = [
      'ID',
      'Received At (ISO)',
      'Status',
      'Read',
      'Archived',
      'Full Name',
      'Email',
      'Company',
      'Phone',
      'Service',
      'Investment Range',
      'Timeline',
      'Preferred Contact',
      'Reference Link',
      'Timezone',
      'Requirements',
      'Admin Notes',
    ];

    const rows = quotations.map((item) =>
      [
        item.id,
        item.createdAt,
        item.status,
        item.isRead ? 'Yes' : 'No',
        item.isArchived ? 'Yes' : 'No',
        item.fullName,
        item.email,
        item.company,
        item.phone,
        item.service,
        item.budget,
        item.timeline,
        item.preferredContact,
        item.referenceLink,
        item.timezone,
        item.details,
        item.adminNotes,
      ]
        .map(escapeCsvCell)
        .join(',')
    );

    const csvBody = [headers.map(escapeCsvCell).join(','), ...rows].join(
      '\r\n'
    );
    const dateSlug = new Date().toISOString().slice(0, 10);

    return new NextResponse(csvBody, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="zenvisoft-quotations-${dateSlug}.csv"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch {
    return NextResponse.json(
      { error: 'Unable to export quotations right now.' },
      { status: 500 }
    );
  }
}

