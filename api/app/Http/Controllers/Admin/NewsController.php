<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\NewsItem;
use App\Models\Organisation;
use App\Traits\HandlesTranslations;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NewsController extends Controller
{
    use HandlesTranslations;

    public function index(Request $request): JsonResponse
    {
        $org = $request->user()->organisation ?? Organisation::first();

        $items = NewsItem::where('organisation_id', $org->id)
            ->with('translations')
            ->orderByDesc('created_at')
            ->paginate(20);

        return response()->json($items);
    }

    public function store(Request $request): JsonResponse
    {
        $org = $request->user()->organisation ?? Organisation::first();

        $data = $request->validate([
            'translations' => 'required|array',
            'translations.en' => 'required|array',
            'translations.en.title' => 'required|string|max:255',
            'translations.en.slug' => 'required|string|max:255',
            'translations.sw' => 'required|array',
            'translations.sw.title' => 'required|string|max:255',
            'translations.sw.slug' => 'required|string|max:255',
        ]);

        $item = NewsItem::create([
            'organisation_id' => $org->id,
            'status' => 'draft',
        ]);

        $this->upsertTranslations($item, $data['translations'], 'news_item_id');

        return response()->json($this->formatWithTranslations($item->load('translations')), 201);
    }

    public function show(Request $request, NewsItem $news): JsonResponse
    {
        return response()->json($this->formatWithTranslations($news->load('translations')));
    }

    public function update(Request $request, NewsItem $news): JsonResponse
    {
        $data = $request->validate([
            'featured_image_path' => 'nullable|string',
            'translations' => 'sometimes|array',
        ]);

        if (isset($data['translations'])) {
            $this->upsertTranslations($news, $data['translations'], 'news_item_id');
            unset($data['translations']);
        }

        if ($data) {
            $news->update($data);
        }

        return response()->json($this->formatWithTranslations($news->load('translations')));
    }

    public function destroy(NewsItem $news): JsonResponse
    {
        $news->delete();

        return response()->json(null, 204);
    }

    public function updateStatus(Request $request, NewsItem $news): JsonResponse
    {
        $data = $request->validate([
            'status' => 'required|in:' . implode(',', $this->validStatuses()),
        ]);

        if ($data['status'] === 'published' && ! $this->canPublish($news, 'news_item_id')) {
            return response()->json([
                'message' => 'Cannot publish: both English and Swahili translations must be complete.',
            ], 422);
        }

        $news->update([
            'status' => $data['status'],
            'published_at' => $data['status'] === 'published' ? now() : $news->published_at,
        ]);

        return response()->json($news);
    }
}
