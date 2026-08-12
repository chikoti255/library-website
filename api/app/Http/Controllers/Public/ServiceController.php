<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\Service;
use Illuminate\Http\JsonResponse;

class ServiceController extends Controller
{
    public function index(string $locale): JsonResponse
    {
        $items = Service::where('status', 'published')
            ->with(['translations' => fn ($q) => $q->where('locale', $locale)])
            ->orderBy('sort_order')
            ->get();

        return response()->json([
            'data' => $items->map(fn ($item) => [
                'id' => $item->id,
                'icon' => $item->icon,
                'featured_image_url' => $item->featured_image_path ? asset('storage/' . $item->featured_image_path) : null,
                'name' => $item->translations->first()?->name,
                'summary' => $item->translations->first()?->summary,
                'body' => $item->translations->first()?->body,
            ]),
        ]);
    }
}
