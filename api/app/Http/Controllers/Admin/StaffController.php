<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\StaffMember;
use App\Models\Organisation;
use App\Traits\HandlesTranslations;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class StaffController extends Controller
{
    use HandlesTranslations;

    public function index(Request $request): JsonResponse
    {
        $org = $request->user()->organisation ?? Organisation::first();

        return response()->json([
            'data' => StaffMember::where('organisation_id', $org->id)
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
            'email' => 'nullable|email',
            'phone' => 'nullable|string',
            'sort_order' => 'nullable|integer',
            'translations' => 'required|array',
            'translations.en.name' => 'required|string|max:255',
            'translations.sw.name' => 'required|string|max:255',
        ]);

        $item = StaffMember::create([
            'organisation_id' => $org->id,
            'email' => $data['email'] ?? null,
            'phone' => $data['phone'] ?? null,
            'sort_order' => $data['sort_order'] ?? 0,
            'status' => 'draft',
        ]);

        $this->upsertTranslations($item, $data['translations'], 'staff_member_id');

        return response()->json($this->formatWithTranslations($item->load('translations')), 201);
    }

    public function show(StaffMember $staff): JsonResponse
    {
        return response()->json($this->formatWithTranslations($staff->load('translations')));
    }

    public function update(Request $request, StaffMember $staff): JsonResponse
    {
        $data = $request->validate([
            'email' => 'nullable|email',
            'phone' => 'nullable|string',
            'sort_order' => 'nullable|integer',
            'translations' => 'sometimes|array',
        ]);

        if (isset($data['translations'])) {
            $this->upsertTranslations($staff, $data['translations'], 'staff_member_id');
            unset($data['translations']);
        }

        $staff->update($data);

        return response()->json($this->formatWithTranslations($staff->load('translations')));
    }

    public function destroy(StaffMember $staff): JsonResponse
    {
        $staff->delete();

        return response()->json(null, 204);
    }

    public function updateStatus(Request $request, StaffMember $staff): JsonResponse
    {
        $data = $request->validate([
            'status' => 'required|in:' . implode(',', $this->validStatuses()),
        ]);

        if ($data['status'] === 'published' && ! $this->canPublish($staff, 'staff_member_id')) {
            return response()->json([
                'message' => 'Cannot publish: both English and Swahili translations must be complete.',
            ], 422);
        }

        $staff->update([
            'status' => $data['status'],
            'published_at' => $data['status'] === 'published' ? now() : $staff->published_at,
        ]);

        return response()->json($staff);
    }
}
