<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\StaffMember;
use Illuminate\Http\JsonResponse;

class StaffController extends Controller
{
    public function index(string $locale): JsonResponse
    {
        $items = StaffMember::where('status', 'published')
            ->with(['translations' => fn ($q) => $q->where('locale', $locale)])
            ->orderBy('sort_order')
            ->get();

        return response()->json([
            'data' => $items->map(fn ($item) => [
                'id' => $item->id,
                'email' => $item->email,
                'phone' => $item->phone,
                'photo_url' => $item->photo_path ? asset('storage/' . $item->photo_path) : null,
                'name' => $item->translations->first()?->name,
                'job_title' => $item->translations->first()?->job_title,
                'department' => $item->translations->first()?->department,
                'bio' => $item->translations->first()?->bio,
            ]),
        ]);
    }
}
