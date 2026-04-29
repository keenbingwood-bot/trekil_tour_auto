// ============================================================
// API: Generic Data Queries
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type');

  try {
    switch (type) {
      case 'contents': {
        const result = await db.select('contents');
        const data = result.data || [];
        // Sort by created_at descending
        data.sort((a: any, b: any) => new Date(b.created_at || b.createdAt).getTime() - new Date(a.created_at || a.createdAt).getTime());
        return NextResponse.json({ success: true, data: data.slice(0, 50) });
      }

      case 'publications': {
        const result = await db.select('publications');
        const data = result.data || [];
        data.sort((a: any, b: any) => new Date(b.created_at || b.createdAt).getTime() - new Date(a.created_at || a.createdAt).getTime());
        return NextResponse.json({ success: true, data: data.slice(0, 50) });
      }

      case 'evolutions': {
        const result = await db.select('evolution_records');
        const data = result.data || [];
        data.sort((a: any, b: any) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
        return NextResponse.json({ success: true, data: data.slice(0, 50) });
      }

      case 'strategies': {
        const result = await db.select('content_strategies', { active: true });
        const data = result.data || [];
        return NextResponse.json({ success: true, data: data });
      }

      case 'accounts': {
        const result = await db.select('platform_accounts');
        return NextResponse.json({ success: true, data: result.data || [] });
      }

      default:
        return NextResponse.json({
          success: false,
          error: `Unknown data type: ${type}. Supported: contents, publications, evolutions, strategies, accounts`,
        }, { status: 400 });
    }
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      error: error.message,
    }, { status: 500 });
  }
}
