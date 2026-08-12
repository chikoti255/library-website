<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\Resource;
use App\Models\ResourceCategory;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ResourceController extends Controller
{
    public function index(Request $request, string $locale): JsonResponse
    {
        $query = Resource::where('status', 'published')
            ->with(['translations' => fn ($q) => $q->where('locale', $locale)])
            ->orderBy('sort_order');

        if ($request->category) {
            $query->where('resource_category_id', $request->category);
        }

        if ($request->search) {
            $search = $request->search;
            $query->whereHas('translations', fn ($q) => $q
                ->where('locale', $locale)
                ->where('name', 'like', "%{$search}%")
            );
        }

        $items = $query->get();

        return response()->json([
            'data' => $items->map(fn ($item) => [
                'id' => $item->id,
                'resource_type' => $item->resource_type,
                'url' => $item->url,
                'thumbnail_url' => $item->thumbnail_path ? asset('storage/' . $item->thumbnail_path) : null,
                'category_id' => $item->resource_category_id,
                'name' => $item->translations->first()?->name,
                'description' => $item->translations->first()?->description,
            ]),
        ]);
    }

    public function categories(string $locale): JsonResponse
    {
        $categories = ResourceCategory::with(['translations' => fn ($q) => $q->where('locale', $locale)])
            ->orderBy('sort_order')
            ->get();

        return response()->json([
            'data' => $categories->map(fn ($cat) => [
                'id' => $cat->id,
                'icon' => $cat->icon,
                'name' => $cat->translations->first()?->name,
                'description' => $cat->translations->first()?->description,
            ]),
        ]);
    }
}
