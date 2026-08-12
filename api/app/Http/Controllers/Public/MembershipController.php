<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\MembershipType;
use Illuminate\Http\JsonResponse;

class MembershipController extends Controller
{
    public function index(string $locale): JsonResponse
    {
        $items = MembershipType::where('status', 'published')
            ->with(['translations' => fn ($q) => $q->where('locale', $locale)])
            ->orderBy('sort_order')
            ->get();

        return response()->json([
            'data' => $items->map(fn ($item) => [
                'id' => $item->id,
                'name' => $item->translations->first()?->name,
                'description' => $item->translations->first()?->description,
                'eligibility' => $item->translations->first()?->eligibility,
                'how_to_join' => $item->translations->first()?->how_to_join,
                'benefits' => $item->translations->first()?->benefits,
            ]),
        ]);
    }
}
