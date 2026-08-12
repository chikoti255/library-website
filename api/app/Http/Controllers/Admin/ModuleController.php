<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Module;
use App\Models\Organisation;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ModuleController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $org = $request->user()->organisation ?? Organisation::first();
        $modules = Module::where('organisation_id', $org->id)->get();

        return response()->json(['data' => $modules]);
    }

    public function update(Request $request, Module $module): JsonResponse
    {
        $data = $request->validate(['enabled' => 'required|boolean']);
        $module->update($data);

        return response()->json($module);
    }
}
