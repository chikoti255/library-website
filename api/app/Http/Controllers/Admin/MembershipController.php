<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\MembershipType;
use App\Models\Organisation;
use App\Traits\HandlesTranslations;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MembershipController extends Controller
{
    use HandlesTranslations;

    public function index(Request $request): JsonResponse
    {
        $org = $request->user()->organisation ?? Organisation::first();

        return response()->json([
            'data' => MembershipType::where('organisation_id', $org->id)
                ->with('translations')
                ->orderBy('sort_order')
                ->get()
                ->map(fn ($m) => $this->formatWithTranslations($m)),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $org = $request->user()->organisation ?? Organisation::first();

        $data = $request->validate([
            'sort_order' => 'nullable|integer',
            'translations' => 'required|array',
            'translations.en.name' => 'required|string|max:255',
            'translations.sw.name' => 'required|string|max:255',
        ]);

        $item = MembershipType::create([
            'organisation_id' => $org->id,
            'sort_order' => $data['sort_order'] ?? 0,
            'status' => 'draft',
        ]);

        $this->upsertTranslations($item, $data['translations'], 'membership_type_id');

        return response()->json($this->formatWithTranslations($item->load('translations')), 201);
    }

    public function show(MembershipType $membership): JsonResponse
    {
        return response()->json($this->formatWithTranslations($membership->load('translations')));
    }

    public function update(Request $request, MembershipType $membership): JsonResponse
    {
        $data = $request->validate([
            'sort_order' => 'nullable|integer',
            'translations' => 'sometimes|array',
        ]);

        if (isset($data['translations'])) {
            $this->upsertTranslations($membership, $data['translations'], 'membership_type_id');
            unset($data['translations']);
        }

        $membership->update($data);

        return response()->json($this->formatWithTranslations($membership->load('translations')));
    }

    public function destroy(MembershipType $membership): JsonResponse
    {
        $membership->delete();

        return response()->json(null, 204);
    }

    public function updateStatus(Request $request, MembershipType $membership): JsonResponse
    {
        $data = $request->validate([
            'status' => 'required|in:' . implode(',', $this->validStatuses()),
        ]);

        if ($data['status'] === 'published' && ! $this->canPublish($membership, 'membership_type_id')) {
            return response()->json([
                'message' => 'Cannot publish: both English and Swahili translations must be complete.',
            ], 422);
        }

        $membership->update([
            'status' => $data['status'],
            'published_at' => $data['status'] === 'published' ? now() : $membership->published_at,
        ]);

        return response()->json($membership);
    }
}
