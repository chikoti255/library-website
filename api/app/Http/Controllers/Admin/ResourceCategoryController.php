<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ResourceCategory;
use App\Models\Organisation;
use App\Traits\HandlesTranslations;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ResourceCategoryController extends Controller
{
    use HandlesTranslations;

    public function index(Request $request): JsonResponse
    {
        $org = $request->user()->organisation ?? Organisation::first();

        return response()->json([
            'data' => ResourceCategory::where('organisation_id', $org->id)
                ->with('translations')
                ->orderBy('sort_order')
                ->get()
                ->map(fn ($c) => $this->formatWithTranslations($c)),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $org = $request->user()->organisation ?? Organisation::first();

        $data = $request->validate([
            'icon' => 'nullable|string',
            'sort_order' => 'nullable|integer',
            'translations' => 'required|array',
            'translations.en.name' => 'required|string|max:255',
            'translations.sw.name' => 'required|string|max:255',
        ]);

        $cat = ResourceCategory::create([
            'organisation_id' => $org->id,
            'icon' => $data['icon'] ?? null,
            'sort_order' => $data['sort_order'] ?? 0,
        ]);

        $this->upsertTranslations($cat, $data['translations'], 'resource_category_id');

        return response()->json($this->formatWithTranslations($cat->load('translations')), 201);
    }

    public function show(ResourceCategory $resourceCategory): JsonResponse
    {
        return response()->json($this->formatWithTranslations($resourceCategory->load('translations')));
    }

    public function update(Request $request, ResourceCategory $resourceCategory): JsonResponse
    {
        $data = $request->validate([
            'icon' => 'nullable|string',
            'sort_order' => 'nullable|integer',
            'translations' => 'sometimes|array',
        ]);

        if (isset($data['translations'])) {
            $this->upsertTranslations($resourceCategory, $data['translations'], 'resource_category_id');
            unset($data['translations']);
        }

        $resourceCategory->update($data);

        return response()->json($this->formatWithTranslations($resourceCategory->load('translations')));
    }

    public function destroy(ResourceCategory $resourceCategory): JsonResponse
    {
        $resourceCategory->delete();

        return response()->json(null, 204);
    }
}
