import { NextRequest, NextResponse } from 'next/server';
import { getProducts } from '@/features/products/get-products';
import { DEFAULT_PLANT_IMAGE, resolveProductImageUrl } from '@/lib/images';

export const revalidate = 60;

export async function GET(request: NextRequest) {
  try {
    const mode = request.nextUrl.searchParams.get('mode');
    const products = await getProducts();

    if (mode === 'search') {
      const compact = products.map((p) => {
        const prices = (p.product_variants || []).map((v) => v.price_paise);
        const minPricePaise = prices.length > 0 ? Math.min(...prices) : 29900;
        const primaryImg =
          p.product_images?.find((img) => img.is_primary)?.storage_path ||
          p.product_images?.[0]?.storage_path;
        const resolved = resolveProductImageUrl(primaryImg);
        // Never ship massive inline base64 strings inside search autocomplete JSON
        const thumbUrl = resolved.startsWith('data:') ? DEFAULT_PLANT_IMAGE : resolved;

        return {
          id: p.id,
          name: p.name,
          slug: p.slug,
          botanical_name: p.botanical_name || null,
          categories: p.categories || null,
          tags: p.tags || null,
          rating: p.rating ?? null,
          minPricePaise,
          thumbUrl,
        };
      });

      return NextResponse.json(
        {
          success: true,
          data: compact,
          timestamp: new Date().toISOString(),
        },
        {
          headers: {
            'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
          },
        }
      );
    }

    return NextResponse.json(
      {
        success: true,
        data: products,
        timestamp: new Date().toISOString(),
      },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
        },
      }
    );
  } catch {
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch products',
      },
      { status: 500 }
    );
  }
}
