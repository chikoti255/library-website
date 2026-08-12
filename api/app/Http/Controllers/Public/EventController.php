<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\Event;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class EventController extends Controller
{
    public function index(Request $request, string $locale): JsonResponse
    {
        $items = Event::where('status', 'published')
            ->with(['translations' => fn ($q) => $q->where('locale', $locale)])
            ->orderByDesc('starts_at')
            ->get();

        return response()->json([
            'data' => $items->map(fn ($item) => [
                'id' => $item->id,
                'starts_at' => $item->starts_at,
                'ends_at' => $item->ends_at,
                'location' => $item->location,
                'registration_url' => $item->registration_url,
                'featured_image_url' => $item->featured_image_path ? asset('storage/' . $item->featured_image_path) : null,
                'title' => $item->translations->first()?->title,
                'slug' => $item->translations->first()?->slug,
                'excerpt' => $item->translations->first()?->excerpt,
                'body' => $item->translations->first()?->body,
            ]),
        ]);
    }
}
