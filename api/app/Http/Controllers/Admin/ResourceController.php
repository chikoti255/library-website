<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Resource;
use App\Models\ResourceCategory;
use App\Models\Organisation;
use App\Traits\HandlesTranslations;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ResourceController extends Controller
{
    use HandlesTranslations;

    public function index(Request $request): JsonResponse
    {
        $org = $request->user()->organisation ?? Organisation::first();

        $items = Resource::where('organisation_id', $org->id)
            ->with(['translations', 'category.translations'])
            ->orderBy('sort_order')
            ->paginate(20);

        return response()->json($items);
    }

    public function store(Request $request): JsonResponse
    {
        $org = $request->user()->organisation ?? Organisation::first();

        $data = $request->validate([
            'resource_type' => 'required|string',
            'url' => 'nullable|url',
            'resource_category_id' => 'nullable|exists:resource_categories,id',
            'sort_order' => 'nullable|integer',
            'translations' => 'required|array',
            'translations.en.name' => 'required|string|max:255',
            'translations.sw.name' => 'required|string|max:255',
        ]);

        $item = Resource::create([
            'organisation_id' => $org->id,
            'resource_type' => $data['resource_type'],
            'url' => $data['url'] ?? null,
            'resource_category_id' => $data['resource_category_id'] ?? null,
            'sort_order' => $data['sort_order'] ?? 0,
            'status' => 'draft',
        ]);

        $this->upsertTranslations($item, $data['translations'], 'resource_id');

        return response()->json($this->formatWithTranslations($item->load('translations')), 201);
    }

    public function show(Resource $resource): JsonResponse
    {
        return response()->json($this->formatWithTranslations($resource->load('translations')));
    }

    public function update(Request $request, Resource $resource): JsonResponse
    {
        $data = $request->validate([
            'resource_type' => 'sometimes|string',
            'url' => 'nullable|url',
            'resource_category_id' => 'nullable|exists:resource_categories,id',
            'sort_order' => 'nullable|integer',
            'translations' => 'sometimes|array',
        ]);

        if (isset($data['translations'])) {
            $this->upsertTranslations($resource, $data['translations'], 'resource_id');
            unset($data['translations']);
        }

        $resource->update($data);

        return response()->json($this->formatWithTranslations($resource->load('translations')));
    }

    public function destroy(Resource $resource): JsonResponse
    {
        $resource->delete();

        return response()->json(null, 204);
    }

    public function updateStatus(Request $request, Resource $resource): JsonResponse
    {
        $data = $request->validate([
            'status' => 'required|in:' . implode(',', $this->validStatuses()),
        ]);

        if ($data['status'] === 'published' && ! $this->canPublish($resource, 'resource_id')) {
            return response()->json([
                'message' => 'Cannot publish: both English and Swahili translations must be complete.',
            ], 422);
        }

        $resource->update([
            'status' => $data['status'],
            'published_at' => $data['status'] === 'published' ? now() : $resource->published_at,
        ]);

        return response()->json($resource);
    }
}
