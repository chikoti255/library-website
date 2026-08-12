<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Organisation;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class OrganisationController extends Controller
{
    public function show(Request $request): JsonResponse
    {
        $org = $request->user()->organisation ?? Organisation::first();
        abort_if(! $org, 404);

        return response()->json($org);
    }

    public function update(Request $request): JsonResponse
    {
        $org = $request->user()->organisation ?? Organisation::first();
        abort_if(! $org, 404);

        $data = $request->validate([
            'name' => 'sometimes|string|max:255',
            'tagline' => 'nullable|string|max:500',
            'theme' => 'nullable|array',
            'contacts' => 'nullable|array',
            'opening_hours' => 'nullable|array',
            'social_links' => 'nullable|array',
            'settings' => 'nullable|array',
        ]);

        $org->update($data);

        return response()->json($org);
    }
}
