<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\NewsItem;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NewsController extends Controller
{
    public function index(Request $request, string $locale): JsonResponse
    {
        $query = NewsItem::where('status', 'published')
            ->with(['translations' => fn ($q) => $q->where('locale', $locale)])
            ->orderByDesc('published_at');

        if ($request->search) {
            $search = $request->search;
            $query->whereHas('translations', fn ($q) => $q
                ->where('locale', $locale)
                ->where(fn ($q) => $q->where('title', 'like', "%{$search}%")
                    ->orWhere('excerpt', 'like', "%{$search}%"))
            );
        }

        $items = $query->paginate(12);

        return response()->json([
            'data' => $items->map(fn ($item) => $this->formatItem($item, $locale)),
            'meta' => [
                'current_page' => $items->currentPage(),
                'last_page' => $items->lastPage(),
                'total' => $items->total(),
            ],
        ]);
    }

    public function show(string $locale, string $slug): JsonResponse
    {
        $translation = \App\Models\NewsItemTranslation::where('locale', $locale)
            ->where('slug', $slug)
            ->with('newsItem')
            ->firstOrFail();

        $item = $translation->newsItem;

        if ($item->status !== 'published') {
            abort(404);
        }

        return response()->json([
            'id' => $item->id,
            'featured_image_url' => $item->featured_image_path ? asset('storage/' . $item->featured_image_path) : null,
            'published_at' => $item->published_at,
            'title' => $translation->title,
            'slug' => $translation->slug,
            'excerpt' => $translation->excerpt,
            'body' => $translation->body,
            'meta_title' => $translation->meta_title,
            'meta_description' => $translation->meta_description,
        ]);
    }

    private function formatItem(NewsItem $item, string $locale): array
    {
        $t = $item->translations->first();

        return [
            'id' => $item->id,
            'featured_image_url' => $item->featured_image_path ? asset('storage/' . $item->featured_image_path) : null,
            'published_at' => $item->published_at,
            'title' => $t?->title,
            'slug' => $t?->slug,
            'excerpt' => $t?->excerpt,
            'meta_title' => $t?->meta_title,
        ];
    }
}
