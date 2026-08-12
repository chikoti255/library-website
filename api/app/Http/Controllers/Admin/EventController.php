<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\Organisation;
use App\Traits\HandlesTranslations;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class EventController extends Controller
{
    use HandlesTranslations;

    public function index(Request $request): JsonResponse
    {
        $org = $request->user()->organisation ?? Organisation::first();

        return response()->json([
            'data' => Event::where('organisation_id', $org->id)
                ->with('translations')
                ->orderByDesc('starts_at')
                ->get()
                ->map(fn ($e) => $this->formatWithTranslations($e)),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $org = $request->user()->organisation ?? Organisation::first();

        $data = $request->validate([
            'starts_at' => 'nullable|date',
            'ends_at' => 'nullable|date',
            'location' => 'nullable|string',
            'registration_url' => 'nullable|url',
            'translations' => 'required|array',
            'translations.en.title' => 'required|string|max:255',
            'translations.en.slug' => 'required|string|max:255',
            'translations.sw.title' => 'required|string|max:255',
            'translations.sw.slug' => 'required|string|max:255',
        ]);

        $item = Event::create([
            'organisation_id' => $org->id,
            'starts_at' => $data['starts_at'] ?? null,
            'ends_at' => $data['ends_at'] ?? null,
            'location' => $data['location'] ?? null,
            'registration_url' => $data['registration_url'] ?? null,
            'status' => 'draft',
        ]);

        $this->upsertTranslations($item, $data['translations'], 'event_id');

        return response()->json($this->formatWithTranslations($item->load('translations')), 201);
    }

    public function show(Event $event): JsonResponse
    {
        return response()->json($this->formatWithTranslations($event->load('translations')));
    }

    public function update(Request $request, Event $event): JsonResponse
    {
        $data = $request->validate([
            'starts_at' => 'nullable|date',
            'ends_at' => 'nullable|date',
            'location' => 'nullable|string',
            'registration_url' => 'nullable|url',
            'translations' => 'sometimes|array',
        ]);

        if (isset($data['translations'])) {
            $this->upsertTranslations($event, $data['translations'], 'event_id');
            unset($data['translations']);
        }

        $event->update($data);

        return response()->json($this->formatWithTranslations($event->load('translations')));
    }

    public function destroy(Event $event): JsonResponse
    {
        $event->delete();

        return response()->json(null, 204);
    }

    public function updateStatus(Request $request, Event $event): JsonResponse
    {
        $data = $request->validate([
            'status' => 'required|in:' . implode(',', $this->validStatuses()),
        ]);

        if ($data['status'] === 'published' && ! $this->canPublish($event, 'event_id')) {
            return response()->json([
                'message' => 'Cannot publish: both English and Swahili translations must be complete.',
            ], 422);
        }

        $event->update([
            'status' => $data['status'],
            'published_at' => $data['status'] === 'published' ? now() : $event->published_at,
        ]);

        return response()->json($event);
    }
}
