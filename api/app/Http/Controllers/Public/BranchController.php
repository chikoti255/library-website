<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\Branch;
use Illuminate\Http\JsonResponse;

class BranchController extends Controller
{
    public function index(string $locale): JsonResponse
    {
        $items = Branch::where('status', 'published')
            ->with(['translations' => fn ($q) => $q->where('locale', $locale)])
            ->orderBy('sort_order')
            ->get();

        return response()->json([
            'data' => $items->map(fn ($item) => [
                'id' => $item->id,
                'email' => $item->email,
                'phone' => $item->phone,
                'opening_hours' => $item->opening_hours,
                'map_url' => $item->map_url,
                'featured_image_url' => $item->featured_image_path ? asset('storage/' . $item->featured_image_path) : null,
                'name' => $item->translations->first()?->name,
                'address' => $item->translations->first()?->address,
                'description' => $item->translations->first()?->description,
            ]),
        ]);
    }
}
