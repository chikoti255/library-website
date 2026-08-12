<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Branch;
use App\Models\Organisation;
use App\Traits\HandlesTranslations;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BranchController extends Controller
{
    use HandlesTranslations;

    public function index(Request $request): JsonResponse
    {
        $org = $request->user()->organisation ?? Organisation::first();

        return response()->json([
            'data' => Branch::where('organisation_id', $org->id)
                ->with('translations')
                ->orderBy('sort_order')
                ->get()
                ->map(fn ($b) => $this->formatWithTranslations($b)),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $org = $request->user()->organisation ?? Organisation::first();

        $data = $request->validate([
            'email' => 'nullable|email',
            'phone' => 'nullable|string',
            'opening_hours' => 'nullable|array',
            'map_url' => 'nullable|url',
            'sort_order' => 'nullable|integer',
            'translations' => 'required|array',
            'translations.en.name' => 'required|string|max:255',
            'translations.sw.name' => 'required|string|max:255',
        ]);

        $item = Branch::create([
            'organisation_id' => $org->id,
            'email' => $data['email'] ?? null,
            'phone' => $data['phone'] ?? null,
            'opening_hours' => $data['opening_hours'] ?? null,
            'map_url' => $data['map_url'] ?? null,
            'sort_order' => $data['sort_order'] ?? 0,
            'status' => 'draft',
        ]);

        $this->upsertTranslations($item, $data['translations'], 'branch_id');

        return response()->json($this->formatWithTranslations($item->load('translations')), 201);
    }

    public function show(Branch $branch): JsonResponse
    {
        return response()->json($this->formatWithTranslations($branch->load('translations')));
    }

    public function update(Request $request, Branch $branch): JsonResponse
    {
        $data = $request->validate([
            'email' => 'nullable|email',
            'phone' => 'nullable|string',
            'opening_hours' => 'nullable|array',
            'map_url' => 'nullable|url',
            'sort_order' => 'nullable|integer',
            'translations' => 'sometimes|array',
        ]);

        if (isset($data['translations'])) {
            $this->upsertTranslations($branch, $data['translations'], 'branch_id');
            unset($data['translations']);
        }

        $branch->update($data);

        return response()->json($this->formatWithTranslations($branch->load('translations')));
    }

    public function destroy(Branch $branch): JsonResponse
    {
        $branch->delete();

        return response()->json(null, 204);
    }

    public function updateStatus(Request $request, Branch $branch): JsonResponse
    {
        $data = $request->validate([
            'status' => 'required|in:' . implode(',', $this->validStatuses()),
        ]);

        if ($data['status'] === 'published' && ! $this->canPublish($branch, 'branch_id')) {
            return response()->json([
                'message' => 'Cannot publish: both English and Swahili translations must be complete.',
            ], 422);
        }

        $branch->update([
            'status' => $data['status'],
            'published_at' => $data['status'] === 'published' ? now() : $branch->published_at,
        ]);

        return response()->json($branch);
    }
}
