<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Service;
use App\Models\Organisation;
use App\Traits\HandlesTranslations;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ServiceController extends Controller
{
    use HandlesTranslations;

    public function index(Request $request): JsonResponse
    {
        $org = $request->user()->organisation ?? Organisation::first();

        return response()->json([
            'data' => Service::where('organisation_id', $org->id)
                ->with('translations')
                ->orderBy('sort_order')
                ->get()
                ->map(fn ($s) => $this->formatWithTranslations($s)),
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

        $item = Service::create([
            'organisation_id' => $org->id,
            'icon' => $data['icon'] ?? null,
            'sort_order' => $data['sort_order'] ?? 0,
            'status' => 'draft',
        ]);

        $this->upsertTranslations($item, $data['translations'], 'service_id');

        return response()->json($this->formatWithTranslations($item->load('translations')), 201);
    }

    public function show(Service $service): JsonResponse
    {
        return response()->json($this->formatWithTranslations($service->load('translations')));
    }

    public function update(Request $request, Service $service): JsonResponse
    {
        $data = $request->validate([
            'icon' => 'nullable|string',
            'sort_order' => 'nullable|integer',
            'translations' => 'sometimes|array',
        ]);

        if (isset($data['translations'])) {
            $this->upsertTranslations($service, $data['translations'], 'service_id');
            unset($data['translations']);
        }

        $service->update($data);

        return response()->json($this->formatWithTranslations($service->load('translations')));
    }

    public function destroy(Service $service): JsonResponse
    {
        $service->delete();

        return response()->json(null, 204);
    }

    public function updateStatus(Request $request, Service $service): JsonResponse
    {
        $data = $request->validate([
            'status' => 'required|in:' . implode(',', $this->validStatuses()),
        ]);

        if ($data['status'] === 'published' && ! $this->canPublish($service, 'service_id')) {
            return response()->json([
                'message' => 'Cannot publish: both English and Swahili translations must be complete.',
            ], 422);
        }

        $service->update([
            'status' => $data['status'],
            'published_at' => $data['status'] === 'published' ? now() : $service->published_at,
        ]);

        return response()->json($service);
    }
}
