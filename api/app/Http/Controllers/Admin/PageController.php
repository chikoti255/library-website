<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Page;
use App\Models\Organisation;
use App\Traits\HandlesTranslations;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PageController extends Controller
{
    use HandlesTranslations;

    public function index(Request $request): JsonResponse
    {
        $org = $request->user()->organisation ?? Organisation::first();

        return response()->json([
            'data' => Page::where('organisation_id', $org->id)
                ->with('translations')
                ->orderBy('sort_order')
                ->get()
                ->map(fn ($p) => $this->formatWithTranslations($p)),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $org = $request->user()->organisation ?? Organisation::first();

        $data = $request->validate([
            'page_key' => 'required|string|unique:pages,page_key',
            'sort_order' => 'nullable|integer',
            'translations' => 'required|array',
            'translations.en.title' => 'required|string|max:255',
            'translations.en.slug' => 'required|string|max:255',
            'translations.sw.title' => 'required|string|max:255',
            'translations.sw.slug' => 'required|string|max:255',
        ]);

        $page = Page::create([
            'organisation_id' => $org->id,
            'page_key' => $data['page_key'],
            'sort_order' => $data['sort_order'] ?? 0,
            'status' => 'draft',
        ]);

        $this->upsertTranslations($page, $data['translations'], 'page_id');

        return response()->json($this->formatWithTranslations($page->load('translations')), 201);
    }

    public function show(Page $page): JsonResponse
    {
        return response()->json($this->formatWithTranslations($page->load('translations')));
    }

    public function update(Request $request, Page $page): JsonResponse
    {
        $data = $request->validate([
            'sort_order' => 'nullable|integer',
            'translations' => 'sometimes|array',
        ]);

        if (isset($data['translations'])) {
            $this->upsertTranslations($page, $data['translations'], 'page_id');
            unset($data['translations']);
        }

        $page->update($data);

        return response()->json($this->formatWithTranslations($page->load('translations')));
    }

    public function destroy(Page $page): JsonResponse
    {
        $page->delete();

        return response()->json(null, 204);
    }

    public function updateStatus(Request $request, Page $page): JsonResponse
    {
        $data = $request->validate([
            'status' => 'required|in:' . implode(',', $this->validStatuses()),
        ]);

        if ($data['status'] === 'published' && ! $this->canPublish($page, 'page_id')) {
            return response()->json([
                'message' => 'Cannot publish: both English and Swahili translations must be complete.',
            ], 422);
        }

        $page->update([
            'status' => $data['status'],
            'published_at' => $data['status'] === 'published' ? now() : $page->published_at,
        ]);

        return response()->json($page);
    }
}
