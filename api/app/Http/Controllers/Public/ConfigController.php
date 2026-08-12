<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\Organisation;
use App\Models\Module;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ConfigController extends Controller
{
    public function show(Request $request, string $locale): JsonResponse
    {
        $org = Organisation::first();

        if (! $org) {
            return response()->json(['error' => 'Organisation not configured.'], 404);
        }

        $modules = Module::where('organisation_id', $org->id)
            ->get()
            ->mapWithKeys(fn ($m) => [$m->module_key => $m->enabled]);

        return response()->json([
            'organisation' => [
                'id' => $org->id,
                'name' => $org->name,
                'slug' => $org->slug,
                'tagline' => $org->tagline,
                'logo_url' => $org->logo_path ? asset('storage/' . $org->logo_path) : null,
                'contacts' => $org->contacts,
                'opening_hours' => $org->opening_hours,
                'social_links' => $org->social_links,
                'theme' => $org->theme,
                'settings' => $org->settings,
            ],
            'modules' => $modules,
        ]);
    }
}
